/**
 * Lightweight request safeguards for API routes.
 * 1. Database-backed fixed-window rate limiting for the public endpoints.
 * 2. Same-origin check for state-changing admin endpoints.
 *
 * The limiter used to be an in-process Map. On serverless that meant every
 * warm instance kept its own counter and every cold start reset it, so the
 * limit was close to meaningless in production. It now lives in Turso, which
 * this app already uses for its data.
 */

import { createHash } from "node:crypto";
import { pruneRateLimits, recordRateLimitHit } from "./db";

const WINDOW_MS = 60 * 60 * 1000;

/** Roughly one request in fifty also clears out expired counters. */
const PRUNE_CHANCE = 0.02;

/**
 * The stored key is a salted hash, so the rate_limit table never holds raw
 * client IPs. Rotating SESSION_SECRET simply starts a fresh set of counters.
 */
function hashKey(raw: string): string {
  return createHash("sha256")
    .update(`${process.env.SESSION_SECRET ?? "palm-paradise"}:${raw}`)
    .digest("hex");
}

/**
 * True when `key` has exceeded `max` hits in the current hour.
 *
 * Fails open: if the database cannot be reached the request is allowed
 * through. A false 429 would silently drop a genuine customer enquiry, which
 * is worse for this site than briefly losing an anti-abuse throttle.
 */
export async function rateLimited(key: string, max: number): Promise<boolean> {
  try {
    const hits = await recordRateLimitHit(hashKey(key), WINDOW_MS);
    if (Math.random() < PRUNE_CHANCE) {
      await pruneRateLimits(WINDOW_MS).catch((e: unknown) => {
        console.warn("[rate-limit] pruning expired counters failed:", (e as Error).message);
      });
    }
    return hits > max;
  } catch (e) {
    console.warn("[rate-limit] database unavailable, allowing request:", (e as Error).message);
    return false;
  }
}

export function clientIp(request: Request): string {
  const fwd = request.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0].trim();
  return request.headers.get("x-real-ip") ?? "unknown";
}

/**
 * Rejects state-changing requests whose Origin/Referer doesn't match
 * the site host, when the header is present. SameSite=Lax cookies
 * already stop cross-site writes; this is defense in depth.
 */
export function isSameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin") ?? request.headers.get("referer");
  if (!origin) return true;
  try {
    const host = request.headers.get("host");
    const url = new URL(origin);
    return url.host === host;
  } catch {
    return false;
  }
}
