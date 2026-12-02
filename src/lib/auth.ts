/**
 * Admin authentication. Server-only module.
 *
 * - Credentials come from environment variables (ADMIN_USERNAME /
 *   ADMIN_PASSWORD) — never from client code.
 * - Passwords are compared via scrypt-derived digests with a
 *   per-process random salt, using a timing-safe comparison.
 * - Sessions are HMAC-signed cookies (httpOnly, SameSite=Lax,
 *   Secure in production) with an expiry timestamp.
 */

import crypto from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getAdminCredential } from "./db";

const COOKIE_NAME = "pp_admin_session";
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 days

function getAdminCreds(): { username: string; password: string } {
  const username = process.env.ADMIN_USERNAME ?? "";
  const password = process.env.ADMIN_PASSWORD ?? "";
  return { username, password };
}

const scryptCache = new Map<string, Buffer>();

function digest(value: string): Buffer {
  const cached = scryptCache.get(value);
  if (cached) return cached;
  const key = crypto.scryptSync(value, "palm-and-paradise-salt", 32);
  scryptCache.set(value, key);
  return key;
}

/** A salted scrypt digest of a password, stored in the database. */
export function hashPassword(password: string): { hash: string; salt: string } {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return { hash, salt };
}

function matchesHash(password: string, hash: string, salt: string): boolean {
  let expected: Buffer;
  try {
    expected = Buffer.from(hash, "hex");
  } catch {
    return false;
  }
  if (expected.length === 0) return false;
  const candidate = crypto.scryptSync(password, salt, expected.length);
  return candidate.length === expected.length && crypto.timingSafeEqual(candidate, expected);
}

function matchesEnvPassword(password: string): boolean {
  const { password: p } = getAdminCreds();
  if (!p) return false;
  const a = digest(password);
  const b = digest(p);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

/**
 * Checks an admin sign-in. The password saved in Admin → Store Settings wins;
 * until one is saved the ADMIN_USERNAME / ADMIN_PASSWORD environment variables
 * are used, so a fresh deployment can sign in on day one.
 */
export async function verifyCredentials(username: string, password: string): Promise<boolean> {
  const stored = await getAdminCredential().catch(() => null);
  if (stored) {
    return stored.username === username && matchesHash(password, stored.password_hash, stored.password_salt);
  }
  const { username: u } = getAdminCreds();
  if (!u) return false;
  return u === username && matchesEnvPassword(password);
}

/** True when `password` is the current admin password (DB or environment). */
export async function passwordMatchesCurrent(password: string): Promise<boolean> {
  const stored = await getAdminCredential().catch(() => null);
  if (stored) return matchesHash(password, stored.password_hash, stored.password_salt);
  return matchesEnvPassword(password);
}

/** The username the admin signs in with today. */
export async function currentAdminUsername(): Promise<string> {
  const stored = await getAdminCredential().catch(() => null);
  if (stored) return stored.username;
  return getAdminCreds().username;
}

function getSecret(): Buffer {
  const secret = process.env.SESSION_SECRET ?? "insecure-dev-secret";
  return crypto.createHash("sha256").update(secret).digest();
}

export function createSession(): string {
  const payload = Buffer.from(
    JSON.stringify({ u: "admin", exp: Date.now() + SESSION_TTL_MS })
  ).toString("base64url");
  const sig = crypto.createHmac("sha256", getSecret()).update(payload).digest("base64url");
  return `${payload}.${sig}`;
}

export function verifySession(token: string | undefined | null): boolean {
  if (!token) return false;
  const [payload, sig] = token.split(".");
  if (!payload || !sig) return false;
  const expected = crypto.createHmac("sha256", getSecret()).update(payload).digest("base64url");
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return false;
  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString()) as { exp: number };
    return typeof data.exp === "number" && data.exp > Date.now();
  } catch {
    return false;
  }
}

export async function getSessionToken(): Promise<string | null> {
  const store = await cookies();
  return store.get(COOKIE_NAME)?.value ?? null;
}

export function sessionCookieOptions(): {
  name: string;
  value: string;
  httpOnly: boolean;
  sameSite: "lax";
  secure: boolean;
  path: string;
  maxAge: number;
} {
  return {
    name: COOKIE_NAME,
    value: createSession(),
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_TTL_MS / 1000,
  };
}

export const SESSION_COOKIE_NAME = COOKIE_NAME;

/** Guard for admin pages: redirects to /admin/login when signed out. */
export async function requireAdminPage() {
  const token = await getSessionToken();
  if (!verifySession(token)) redirect("/admin/login");
}

/** Guard for admin API routes: returns 401 response when signed out. */
export async function requireAdminApi(): Promise<Response | null> {
  const token = await getSessionToken();
  if (!verifySession(token)) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  return null;
}