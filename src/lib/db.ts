/**
 * Turso/libSQL data layer.
 * Server-side only — never import this from client components.
 *
 * Double-booking prevention is enforced by the database itself:
 * a partial UNIQUE index on (banquet_id, event_date) where
 * status = 'CONFIRMED' guarantees one confirmed booking per
 * banquet + date, no matter how many requests race.
 *
 * Backed by a remote Turso database (TURSO_DATABASE_URL /
 * TURSO_AUTH_TOKEN). This is durable across Vercel cold starts and
 * redeployes — see .verebuf/vercel-notes.md.
 */

import { cache } from "react";
import { revalidateTag, unstable_cache } from "next/cache";
import { createClient, type Client, type InValue } from "@libsql/client";
import { SITE } from "./site";
import { IMAGES } from "./images";
import type {
  Banquet,
  BookingRequest,
  BookingRequestWithBanquet,
  BookingStatus,
  Review,
  ReviewStatus,
  StoreSettings,
} from "./types";
import { todayStr } from "./dates";

// One client per process. The promise is memoised (not just the client) so that
// concurrent first requests share a single migrate+seed run instead of racing.
let ready: Promise<Client> | null = null;

function getClient(): Promise<Client> {
  if (!ready) {
    ready = initClient().catch((e) => {
      // Don't cache a failed initialisation — the next request may succeed
      // (e.g. a transient network error reaching Turso).
      ready = null;
      throw e;
    });
  }
  return ready;
}

async function initClient(): Promise<Client> {
  const url = process.env.TURSO_DATABASE_URL;
  const token = process.env.TURSO_AUTH_TOKEN;

  if (!url || !token) {
    throw new Error(
      "Missing Turso configuration: set TURSO_DATABASE_URL and TURSO_AUTH_TOKEN."
    );
  }

  const client = createClient({ url, authToken: token });

  // Every cold serverless instance pays for whatever runs here before the
  // first page can render. Checking a recorded schema version costs a single
  // round trip, while migrate + seed cost about eight (each ALTER and backfill
  // is its own round trip to Turso) — that was ~1.5s on every cold start.
  if (await schemaIsCurrent(client)) return client;

  await migrate(client);
  await seed(client);
  // Recorded only after both succeed, so a failure half way through is retried
  // on the next instance instead of being skipped forever.
  await client.execute({
    sql: `INSERT INTO schema_meta (id, version) VALUES (1, ?)
          ON CONFLICT(id) DO UPDATE SET version = excluded.version`,
    args: [SCHEMA_VERSION],
  });
  return client;
}

/**
 * Bump this whenever a migration or backfill below changes, so databases that
 * were already migrated run it once more. Keeping it ahead of a change is what
 * makes skipping migrate safe.
 */
const SCHEMA_VERSION = 2;

async function schemaIsCurrent(c: Client): Promise<boolean> {
  try {
    const result = await c.execute("SELECT version FROM schema_meta WHERE id = 1");
    const row = result.rows[0] as unknown as { version?: number } | undefined;
    return row?.version === SCHEMA_VERSION;
  } catch {
    // No schema_meta table yet — this database predates the shortcut.
    return false;
  }
}

async function migrate(c: Client) {
  const schema = `
    CREATE TABLE IF NOT EXISTS hotel (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      name TEXT NOT NULL,
      tagline TEXT NOT NULL,
      description TEXT NOT NULL,
      address TEXT NOT NULL,
      phone TEXT NOT NULL,
      email TEXT NOT NULL,
      map_url TEXT NOT NULL DEFAULT '',
      whatsapp TEXT NOT NULL DEFAULT '',
      hours TEXT NOT NULL DEFAULT '',
      social_links TEXT NOT NULL DEFAULT '{}'
    );

    -- Admin sign-in, editable in Admin → Store Settings. When this table is
    -- empty the ADMIN_USERNAME / ADMIN_PASSWORD environment variables are used
    -- instead, so a fresh deployment can still sign in.
    CREATE TABLE IF NOT EXISTS admin_credential (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      username TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      password_salt TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS banquet (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      description TEXT NOT NULL,
      capacity TEXT NOT NULL,
      seating TEXT NOT NULL DEFAULT '[]',
      facilities TEXT NOT NULL DEFAULT '[]',
      suitable_events TEXT NOT NULL DEFAULT '[]',
      images TEXT NOT NULL DEFAULT '[]',
      active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS booking_request (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      banquet_id INTEGER NOT NULL REFERENCES banquet(id),
      customer_name TEXT NOT NULL,
      phone TEXT NOT NULL,
      email TEXT,
      event_type TEXT NOT NULL,
      event_date TEXT NOT NULL,
      guest_count INTEGER NOT NULL,
      message TEXT,
      status TEXT NOT NULL DEFAULT 'PENDING'
        CHECK (status IN ('PENDING','CONFIRMED','REJECTED','CANCELLED')),
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    -- THE double-booking guard: one CONFIRMED booking per banquet+date.
    CREATE UNIQUE INDEX IF NOT EXISTS idx_booking_confirmed_unique
      ON booking_request(banquet_id, event_date) WHERE status = 'CONFIRMED';

    CREATE INDEX IF NOT EXISTS idx_booking_status ON booking_request(status);
    CREATE INDEX IF NOT EXISTS idx_booking_date ON booking_request(event_date);

    CREATE TABLE IF NOT EXISTS review (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      customer_name TEXT NOT NULL,
      rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
      event_type TEXT,
      comment TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'PENDING'
        CHECK (status IN ('PENDING','APPROVED','REJECTED')),
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_review_status ON review(status);

    -- Fixed-window rate limiting for the public booking/review endpoints.
    -- This lives in the database rather than in process memory so the limit
    -- is shared by every serverless instance and survives cold starts.
    CREATE TABLE IF NOT EXISTS rate_limit (
      key TEXT PRIMARY KEY,
      window_start INTEGER NOT NULL,
      count INTEGER NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_rate_limit_window ON rate_limit(window_start);

    -- Records the schema version that has been applied, so a cold start can
    -- skip the migration round trips on every instance after the first.
    CREATE TABLE IF NOT EXISTS schema_meta (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      version INTEGER NOT NULL
    );
  `;

  // The schema goes over the wire as a single script — one network round trip
  // instead of one per statement. Every statement is IF NOT EXISTS, so on
  // every boot after the first this is a no-op. (This matters on serverless:
  // this migrate runs before the first admin page of a cold instance renders.)
  await c.executeMultiple(schema);

  // Lightweight column migration for databases created before `source`
  // existed. SQLite has no "ADD COLUMN IF NOT EXISTS", so the
  // duplicate-column error is the signal that it is already applied.
  try {
    await c.execute(
      "ALTER TABLE booking_request ADD COLUMN source TEXT NOT NULL DEFAULT 'ONLINE'"
    );
  } catch (e) {
    const message = String((e as { message?: string }).message ?? "");
    if (!/duplicate column name/i.test(message)) throw e;
  }

  // Columns added to `hotel` after the first databases were created; they hold
  // the store details edited in Admin → Store Settings.
  const addedColumns: string[] = [];
  for (const [column, ddl] of [
    ["whatsapp", "whatsapp TEXT NOT NULL DEFAULT ''"],
    ["hours", "hours TEXT NOT NULL DEFAULT ''"],
  ] as const) {
    try {
      await c.execute(`ALTER TABLE hotel ADD COLUMN ${ddl}`);
      addedColumns.push(column);
    } catch (e) {
      const message = String((e as { message?: string }).message ?? "");
      if (!/duplicate column name/i.test(message)) {
        throw new Error(`Could not add hotel.${column}: ${message}`);
      }
    }
  }
  // A row created before these columns existed holds nothing in them. Fill the
  // defaults in once, on the boot that adds the columns, so the site keeps
  // showing them. After that a blank value is the owner's choice (it hides the
  // WhatsApp button) and must not be overwritten.
  if (addedColumns.length > 0) {
    await c.execute({
      sql: `UPDATE hotel SET
              whatsapp = CASE WHEN whatsapp = '' THEN ? ELSE whatsapp END,
              hours = CASE WHEN hours = '' THEN ? ELSE hours END
            WHERE id = 1`,
      args: [SITE.contact.whatsapp, SITE.contact.hours],
    });
  }

  // --- One-banquet housekeeping (the venue now operates a single hall) ---
  // 1) Retire the second hall. Its bookings keep their rows (the foreign key
  //    stays intact); active = 0 hides it everywhere halls are listed — public
  //    site, booking form, calendar and admin. Idempotent: once retired, the
  //    WHERE clause no longer matches and this is a no-op on every later boot.
  await c.execute({
    sql: `UPDATE banquet SET active = 0, updated_at = ? WHERE slug = 'paradise-garden' AND active = 1`,
    args: [new Date().toISOString()],
  });
  // 2) The remaining hall shows the client's description placeholder until the
  //    final copy arrives. Replaced only while it still holds the original
  //    stock text, so a description saved in the admin always survives.
  await c.execute({
    sql: `UPDATE banquet SET description = ?, updated_at = ? WHERE slug = 'palm-ballroom' AND description = ?`,
    args: [
      BANQUET_DESCRIPTION_PLACEHOLDER,
      new Date().toISOString(),
      OLD_PALM_BALLROOM_DESCRIPTION,
    ],
  });
  // 3) The store description written by the first seed still mentioned two
  //    halls. Swapped only while the row still holds that exact stock copy, so
  //    a description saved in Admin → Store Settings always survives.
  await c.execute({
    sql: `UPDATE hotel SET description = ? WHERE id = 1 AND description = ?`,
    args: [SITE.description, OLD_STORE_DESCRIPTION],
  });
}

/**
 * PLACEHOLDER — the client will supply the final description of the
 * remaining banquet hall. Until then this text is shown (and seeded) so the
 * site is launch-ready apart from the copy itself. Replace it here, or edit
 * the hall in Admin → Banquet Halls, when the real description arrives.
 */
export const BANQUET_DESCRIPTION_PLACEHOLDER =
  "PLACEHOLDER — final description of The Palm Ballroom to be supplied by Palm Paradise. Edit it in Admin → Banquet Halls once received.";

/** The stock description written by the original seed, used below to swap in
 *  the placeholder only while the hall still carries the old copy — a
 *  description saved through the admin is never overwritten. */
const OLD_PALM_BALLROOM_DESCRIPTION =
  "The Palm Ballroom is our grand indoor celebration space - a light-filled, air-conditioned hall where weddings, receptions and corporate gatherings unfold with elegance.";

/** The stock store description from the first seed, which described two
 *  banquet halls. Used only to recognise (and replace) that exact text. */
const OLD_STORE_DESCRIPTION =
  "Palm Paradise is a hotel and banquet venue offering elegant spaces for weddings, receptions and private celebrations — with two banquet halls designed for unforgettable occasions.";

async function seed(c: Client) {
  const counts = (await c.execute(
    "SELECT (SELECT COUNT(*) FROM hotel) AS hotel_n, (SELECT COUNT(*) FROM banquet) AS banquet_n"
  )).rows[0] as unknown as { hotel_n: number; banquet_n: number };
  if (counts.hotel_n === 0) {
    await c.execute(
      `INSERT INTO hotel (id, name, tagline, description, address, phone, email, map_url, whatsapp, hours, social_links)
       VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        SITE.name,
        SITE.tagline,
        SITE.description,
        SITE.contact.address,
        SITE.contact.phone,
        SITE.contact.email,
        SITE.contact.mapEmbedUrl,
        SITE.contact.whatsapp,
        SITE.contact.hours,
        JSON.stringify(SITE.social),
      ]
    );
  }

  if (counts.banquet_n > 0) return;

  const now = new Date().toISOString();
  await c.execute(
    `INSERT INTO banquet (slug, name, description, capacity, seating, facilities, suitable_events, images, active, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?)`,
    [
      "palm-ballroom",
      "The Palm Ballroom",
      BANQUET_DESCRIPTION_PLACEHOLDER,
      "On request",
      JSON.stringify(["Banquet-style seating", "Theatre-style seating", "Layouts tailored to your event"]),
      JSON.stringify([
        "Air-conditioned hall",
        "Catering on request",
        "Decor & styling on request",
        "Stage & sound on request",
        "Parking on request",
        "Dedicated events team",
      ]),
      JSON.stringify(["Weddings", "Receptions", "Engagements", "Corporate Events", "Private Celebrations"]),
      JSON.stringify([
        IMAGES.banquets.reception2,
        IMAGES.banquets.reception1,
        IMAGES.banquets.hall1,
        IMAGES.banquets.chandelier,
        IMAGES.banquets.table1,
        IMAGES.banquets.setting1,
      ]),
      now,
      now,
    ]
  );
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/**
 * True when an error is the UNIQUE-index rejection of the double-booking guard.
 *
 * better-sqlite3 (the previous driver) reported the precise
 * "SQLITE_CONSTRAINT_UNIQUE" code, but Turso/libSQL reports the general
 * "SQLITE_CONSTRAINT" code and puts the detail in the message. Both the code
 * and the message are therefore required: a FOREIGN KEY or CHECK constraint
 * failure also reports SQLITE_CONSTRAINT, and must not be treated as a
 * double-booking conflict.
 */
function isUniqueViolation(e: unknown): boolean {
  const err = e as {
    code?: string;
    extendedCode?: string;
    message?: string;
    cause?: { code?: string; message?: string };
  };
  const code = err.extendedCode ?? err.code ?? err.cause?.code ?? "";
  const message = err.message ?? err.cause?.message ?? "";
  return code.includes("SQLITE_CONSTRAINT") && /UNIQUE constraint failed/i.test(message);
}

async function queryOne<T>(c: Client, sql: string, params: InValue[] = []): Promise<T | null> {
  const result = await c.execute(sql, params);
  if (result.rows.length === 0) return null;
  return result.rows[0] as unknown as T;
}

async function queryAll<T>(c: Client, sql: string, params: InValue[] = []): Promise<T[]> {
  const result = await c.execute(sql, params);
  return result.rows as unknown as T[];
}

// ---------------------------------------------------------------------------
// Banquets
// ---------------------------------------------------------------------------

const BANQUET_COLS = `id, slug, name, description, capacity, seating, facilities, suitable_events, images, active, created_at, updated_at`;

function rowToBanquet(row: Record<string, unknown>): Banquet {
  return {
    id: row.id as number,
    slug: row.slug as string,
    name: row.name as string,
    description: row.description as string,
    capacity: row.capacity as string,
    seating: JSON.parse(row.seating as string),
    facilities: JSON.parse(row.facilities as string),
    suitable_events: JSON.parse(row.suitable_events as string),
    images: JSON.parse(row.images as string),
    active: row.active as number,
    created_at: row.created_at as string,
    updated_at: row.updated_at as string,
  };
}

export async function listActiveBanquets(): Promise<Banquet[]> {
  const c = await getClient();
  const rows = await queryAll<Record<string, unknown>>(c, `SELECT ${BANQUET_COLS} FROM banquet WHERE active = 1 ORDER BY id`);
  return rows.map(rowToBanquet);
}

export async function getBanquetBySlug(slug: string): Promise<Banquet | null> {
  const c = await getClient();
  const row = await queryOne<Record<string, unknown>>(c, `SELECT ${BANQUET_COLS} FROM banquet WHERE slug = ? AND active = 1`, [slug]);
  return row ? rowToBanquet(row) : null;
}

export async function getBanquetById(id: number): Promise<Banquet | null> {
  const c = await getClient();
  const row = await queryOne<Record<string, unknown>>(c, `SELECT ${BANQUET_COLS} FROM banquet WHERE id = ?`, [id]);
  return row ? rowToBanquet(row) : null;
}

export async function updateBanquet(
  id: number,
  patch: {
    name?: string;
    description?: string;
    capacity?: string;
    seating?: string[];
    facilities?: string[];
    suitable_events?: string[];
    images?: string[];
    active?: boolean;
  }
): Promise<Banquet | null> {
  const existing = await getBanquetById(id);
  if (!existing) return null;
  const next: Banquet = {
    ...existing,
    name: patch.name ?? existing.name,
    description: patch.description ?? existing.description,
    capacity: patch.capacity ?? existing.capacity,
    seating: patch.seating ?? existing.seating,
    facilities: patch.facilities ?? existing.facilities,
    suitable_events: patch.suitable_events ?? existing.suitable_events,
    images: patch.images ?? existing.images,
    active: patch.active === undefined ? existing.active : patch.active ? 1 : 0,
    updated_at: new Date().toISOString(),
  };
  const c = await getClient();
  await c.execute(
    `UPDATE banquet SET slug = ?, name = ?, description = ?, capacity = ?, seating = ?, facilities = ?, suitable_events = ?, images = ?, active = ?, updated_at = ? WHERE id = ?`,
    [
      next.slug,
      next.name,
      next.description,
      next.capacity,
      JSON.stringify(next.seating),
      JSON.stringify(next.facilities),
      JSON.stringify(next.suitable_events),
      JSON.stringify(next.images),
      next.active,
      next.updated_at,
      id,
    ]
  );
  return next;
}

/** True when a CONFIRMED booking exists for this banquet + date. */
export async function isBanquetDateBooked(banquetId: number, eventDate: string): Promise<boolean> {
  const c = await getClient();
  const row = await queryOne<{ n: number }>(
    c,
    `SELECT COUNT(*) AS n FROM booking_request
     WHERE banquet_id = ? AND event_date = ? AND status = 'CONFIRMED'`,
    [banquetId, eventDate]
  );
  return (row?.n ?? 0) > 0;
}

// ---------------------------------------------------------------------------
// Booking requests
// ---------------------------------------------------------------------------

/**
 * Public booking creation. Throws { code: 'UNAVAILABLE' } when the
 * banquet+date already has a CONFIRMED booking (final server-side
 * check — frontend checks are never trusted).
 */
export async function createBookingRequest(input: {
  banquet_id: number;
  customer_name: string;
  phone: string;
  email: string | null;
  event_type: string;
  event_date: string;
  guest_count: number;
  message: string | null;
}): Promise<BookingRequest> {
  const c = await getClient();
  if (await isBanquetDateBooked(input.banquet_id, input.event_date)) {
    const err = new Error("Banquet is already booked for this date") as Error & { code: string };
    err.code = "UNAVAILABLE";
    throw err;
  }
  const now = new Date().toISOString();
  const result = await c.execute(
    `INSERT INTO booking_request
      (banquet_id, customer_name, phone, email, event_type, event_date, guest_count, message, status, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'PENDING', ?, ?)`,
    [
      input.banquet_id,
      input.customer_name,
      input.phone,
      input.email,
      input.event_type,
      input.event_date,
      input.guest_count,
      input.message,
      now,
      now,
    ]
  );
  const lastId = Number(result.lastInsertRowid);
  const loaded = await getBookingRequest(lastId);
  if (!loaded) throw new Error("Turso returned no row after INSERT into booking_request");
  return loaded;
}

const BOOKING_COLS = `br.id, br.banquet_id, br.customer_name, br.phone, br.email, br.event_type,
  br.event_date, br.guest_count, br.message, br.status, br.source, br.created_at, br.updated_at,
  b.name AS banquet_name, b.slug AS banquet_slug`;

function rowToBooking(row: Record<string, unknown>): BookingRequestWithBanquet {
  return {
    id: row.id as number,
    banquet_id: row.banquet_id as number,
    customer_name: row.customer_name as string,
    phone: row.phone as string,
    email: (row.email as string | null) ?? null,
    event_type: row.event_type as string,
    event_date: row.event_date as string,
    guest_count: row.guest_count as number,
    message: (row.message as string | null) ?? null,
    status: row.status as BookingStatus,
    source: (row.source as string) === "OFFLINE" ? "OFFLINE" : "ONLINE",
    created_at: row.created_at as string,
    updated_at: row.updated_at as string,
    banquet_name: row.banquet_name as string,
    banquet_slug: row.banquet_slug as string,
  };
}

export async function getBookingRequest(id: number): Promise<BookingRequestWithBanquet | null> {
  const c = await getClient();
  const row = await queryOne<Record<string, unknown>>(
    c,
    `SELECT ${BOOKING_COLS} FROM booking_request br JOIN banquet b ON b.id = br.banquet_id WHERE br.id = ?`,
    [id]
  );
  return row ? rowToBooking(row) : null;
}

export interface BookingFilters {
  banquet_id?: number | null;
  status?: BookingStatus | null;
  event_type?: string | null;
  event_date?: string | null;
  search?: string | null;
  limit?: number;
}

export async function listBookingRequests(filters: BookingFilters = {}): Promise<BookingRequestWithBanquet[]> {
  const c = await getClient();
  const where: string[] = [];
  const params: InValue[] = [];
  if (filters.banquet_id) {
    where.push("br.banquet_id = ?");
    params.push(filters.banquet_id);
  }
  if (filters.status) {
    where.push("br.status = ?");
    params.push(filters.status);
  }
  if (filters.event_type) {
    where.push("br.event_type = ?");
    params.push(filters.event_type);
  }
  if (filters.event_date) {
    where.push("br.event_date = ?");
    params.push(filters.event_date);
  }
  if (filters.search) {
    where.push("(br.customer_name LIKE ? OR br.phone LIKE ?)");
    const like = `%${filters.search}%`;
    params.push(like, like);
  }
  const sql = `SELECT ${BOOKING_COLS} FROM booking_request br JOIN banquet b ON b.id = br.banquet_id
    ${where.length ? "WHERE " + where.join(" AND ") : ""}
    ORDER BY br.created_at DESC LIMIT ?`;
  params.push(filters.limit ?? 500);
  const rows = await queryAll<Record<string, unknown>>(c, sql, params);
  return rows.map(rowToBooking);
}

/**
 * Admin-created booking that locks a banquet+date immediately (walk-in
 * or phone order taken offline). Inserted directly as CONFIRMED with
 * source OFFLINE — the partial unique index rejects a duplicate
 * banquet+date, so a lock can never double-book.
 */
export interface OfflineBookingInput {
  banquet_id: number;
  event_date: string;
  event_type: string;
  customer_name?: string;
  guest_count?: number;
  notes?: string;
}

export interface OfflineBookingResult {
  ok: boolean;
  reason?: "conflict" | "invalid_banquet";
  booking?: BookingRequestWithBanquet;
}

export async function createOfflineBooking(input: OfflineBookingInput): Promise<OfflineBookingResult> {
  const banquet = await getBanquetById(input.banquet_id);
  if (!banquet || !banquet.active) return { ok: false, reason: "invalid_banquet" };
  const c = await getClient();
  const now = new Date().toISOString();
  try {
    const result = await c.execute(
      `INSERT INTO booking_request
        (banquet_id, customer_name, phone, email, event_type, event_date, guest_count, message, status, source, created_at, updated_at)
       VALUES (?, ?, '', NULL, ?, ?, ?, ?, 'CONFIRMED', 'OFFLINE', ?, ?)`,
      [
        input.banquet_id,
        input.customer_name || "Offline booking",
        input.event_type,
        input.event_date,
        input.guest_count ?? 0,
        input.notes ?? null,
        now,
        now,
      ]
    );
    const lastId = Number(result.lastInsertRowid);
    const loaded = await getBookingRequest(lastId);
    if (!loaded) throw new Error("Turso returned no row after offline INSERT into booking_request");
    return { ok: true, booking: loaded };
  } catch (e) {
    if (isUniqueViolation(e)) {
      return { ok: false, reason: "conflict" };
    }
    throw e;
  }
}

export interface StatusResult {
  ok: boolean;
  reason?: "not_found" | "conflict" | "invalid_transition" | "already_done";
  booking?: BookingRequestWithBanquet;
}

/**
 * Transition a booking's status. Confirmation is atomic:
 * the partial unique index rejects a second CONFIRMED row for the
 * same banquet+date even if two admins confirm simultaneously.
 */
export async function setBookingStatus(id: number, status: BookingStatus): Promise<StatusResult> {
  const c = await getClient();
  const tx = await c.transaction("write");
  let closed = false;
  try {
    const current = await tx.execute({
      sql: `SELECT ${BOOKING_COLS} FROM booking_request br JOIN banquet b ON b.id = br.banquet_id WHERE br.id = ?`,
      args: [id],
    });
    const existing = current.rows.length
      ? rowToBooking(current.rows[0] as unknown as Record<string, unknown>)
      : null;

    if (!existing) {
      await tx.rollback();
      closed = true;
      return { ok: false, reason: "not_found" };
    }
    if (existing.status === status) {
      await tx.rollback();
      closed = true;
      return { ok: false, reason: "already_done" };
    }
    if (existing.status === "CANCELLED" || existing.status === "REJECTED") {
      await tx.rollback();
      closed = true;
      return { ok: false, reason: "invalid_transition" };
    }

    const now = new Date().toISOString();
    // Only a PENDING row may be confirmed, and the partial unique index
    // rejects a second CONFIRMED row for the same banquet+date.
    const updated =
      status === "CONFIRMED"
        ? await tx.execute({
            sql: `UPDATE booking_request SET status = 'CONFIRMED', updated_at = ? WHERE id = ? AND status = 'PENDING'`,
            args: [now, id],
          })
        : await tx.execute({
            sql: `UPDATE booking_request SET status = ?, updated_at = ? WHERE id = ?`,
            args: [status, now, id],
          });

    if (updated.rowsAffected === 0) {
      await tx.rollback();
      closed = true;
      return { ok: false, reason: status === "CONFIRMED" ? "conflict" : "not_found" };
    }

    await tx.commit();
    closed = true;
  } catch (e) {
    if (!closed) {
      try {
        await tx.rollback();
      } catch {
        // The transaction is already closed; the original error is the useful one.
      }
    }
    if (isUniqueViolation(e)) {
      return { ok: false, reason: "conflict" };
    }
    throw e;
  }

  const booking = await getBookingRequest(id);
  return booking ? { ok: true, booking } : { ok: false, reason: "not_found" };
}

export interface DashboardStats {
  pending: number;
  confirmed: number;
  upcoming: number;
  total: number;
  pending_reviews: number;
}

export async function dashboardStats(): Promise<DashboardStats> {
  const c = await getClient();
  const today = todayStr();
  // All five counts in one statement: each execute() is a separate HTTP
  // round trip to Turso, so five small queries made the dashboard the
  // slowest page in the admin — and this runs on every render.
  const row = await queryOne<{ pending: number; confirmed: number; upcoming: number; total: number; pending_reviews: number }>(
    c,
    `SELECT
      (SELECT COUNT(*) FROM booking_request WHERE status = 'PENDING') AS pending,
      (SELECT COUNT(*) FROM booking_request WHERE status = 'CONFIRMED') AS confirmed,
      (SELECT COUNT(*) FROM booking_request WHERE status = 'CONFIRMED' AND event_date >= ?) AS upcoming,
      (SELECT COUNT(*) FROM booking_request) AS total,
      (SELECT COUNT(*) FROM review WHERE status = 'PENDING') AS pending_reviews`,
    [today]
  );
  return {
    pending: row?.pending ?? 0,
    confirmed: row?.confirmed ?? 0,
    upcoming: row?.upcoming ?? 0,
    total: row?.total ?? 0,
    pending_reviews: row?.pending_reviews ?? 0,
  };
}

// ---------------------------------------------------------------
// Reviews
// ---------------------------------------------------------------

const REVIEW_COLS = `id, customer_name, rating, event_type, comment, status, created_at, updated_at`;

function rowToReview(row: Record<string, unknown>): Review {
  return {
    id: row.id as number,
    customer_name: row.customer_name as string,
    rating: row.rating as number,
    event_type: (row.event_type as string | null) ?? null,
    comment: row.comment as string,
    status: row.status as ReviewStatus,
    created_at: row.created_at as string,
    updated_at: row.updated_at as string,
  };
}

/** Public submissions always start as PENDING — an admin must approve before they appear. */
export async function createReview(input: {
  customer_name: string;
  rating: number;
  event_type: string | null;
  comment: string;
}): Promise<Review> {
  const c = await getClient();
  const now = new Date().toISOString();
  const result = await c.execute(
    `INSERT INTO review (customer_name, rating, event_type, comment, status, created_at, updated_at)
     VALUES (?, ?, ?, ?, 'PENDING', ?, ?)`,
    [input.customer_name, input.rating, input.event_type, input.comment, now, now]
  );
  const lastId = Number(result.lastInsertRowid);
  const loaded = await getReview(lastId);
  if (!loaded) throw new Error("Turso returned no row after INSERT into review");
  return loaded;
}

export async function getReview(id: number): Promise<Review | null> {
  const c = await getClient();
  const row = await queryOne<Record<string, unknown>>(c, `SELECT ${REVIEW_COLS} FROM review WHERE id = ?`, [id]);
  return row ? rowToReview(row) : null;
}

/** Approved reviews shown on the public site, newest first. */
export async function listApprovedReviews(limit = 12): Promise<Review[]> {
  const c = await getClient();
  const rows = await queryAll<Record<string, unknown>>(
    c,
    `SELECT ${REVIEW_COLS} FROM review WHERE status = 'APPROVED' ORDER BY created_at DESC LIMIT ?`,
    [limit]
  );
  return rows.map(rowToReview);
}

export interface ReviewFilters {
  status?: ReviewStatus | null;
  search?: string | null;
  limit?: number;
}

export async function listReviews(filters: ReviewFilters = {}): Promise<Review[]> {
  const c = await getClient();
  const where: string[] = [];
  const params: InValue[] = [];
  if (filters.status) {
    where.push("status = ?");
    params.push(filters.status);
  }
  if (filters.search) {
    where.push("(customer_name LIKE ? OR comment LIKE ?)");
    const like = `%${filters.search}%`;
    params.push(like, like);
  }
  const sql = `SELECT ${REVIEW_COLS} FROM review
    ${where.length ? "WHERE " + where.join(" AND ") : ""}
    ORDER BY created_at DESC LIMIT ?`;
  params.push(filters.limit ?? 500);
  const rows = await queryAll<Record<string, unknown>>(c, sql, params);
  return rows.map(rowToReview);
}

/** Approve/reject moderation. No terminal states — a review can be re-moderated. */
export async function setReviewStatus(id: number, status: ReviewStatus): Promise<Review | null> {
  const existing = await getReview(id);
  if (!existing || existing.status === status) return null;
  const c = await getClient();
  await c.execute(
    `UPDATE review SET status = ?, updated_at = ? WHERE id = ?`,
    [status, new Date().toISOString(), id]
  );
  return getReview(id);
}

export async function deleteReview(id: number): Promise<boolean> {
  const c = await getClient();
  const result = await c.execute(`DELETE FROM review WHERE id = ?`, [id]);
  return result.rowsAffected > 0;
}

// ---------------------------------------------------------------
// Rate limiting
// ---------------------------------------------------------------

/**
 * Records one hit for `key` in a fixed window and returns the number of hits
 * in the current window, including this one.
 *
 * The counter lives in the database rather than in process memory, so the
 * limit is shared by every serverless instance and survives cold starts and
 * redeploys. The upsert is a single atomic statement, so concurrent requests
 * for the same key cannot lose an increment.
 */
export async function recordRateLimitHit(key: string, windowMs: number): Promise<number> {
  const c = await getClient();
  const now = Date.now();
  const cutoff = now - windowMs;
  const result = await c.execute({
    sql: `INSERT INTO rate_limit (key, window_start, count) VALUES (?, ?, 1)
          ON CONFLICT(key) DO UPDATE SET
            count = CASE WHEN rate_limit.window_start <= ? THEN 1 ELSE rate_limit.count + 1 END,
            window_start = CASE WHEN rate_limit.window_start <= ? THEN excluded.window_start ELSE rate_limit.window_start END
          RETURNING count`,
    args: [key, now, cutoff, cutoff],
  });
  const row = result.rows[0] as unknown as { count: number } | undefined;
  return row?.count ?? 1;
}

/**
 * Drops counters whose window has expired, so the table cannot grow without
 * bound. Called opportunistically by the limiter; a failure here must never
 * affect the request being served.
 */
export async function pruneRateLimits(windowMs: number): Promise<void> {
  const c = await getClient();
  await c.execute("DELETE FROM rate_limit WHERE window_start <= ?", [Date.now() - windowMs]);
}

// ---------------------------------------------------------------
// Bookings calendar helpers
// ---------------------------------------------------------------

export async function upcomingConfirmed(limit = 8): Promise<BookingRequestWithBanquet[]> {
  const c = await getClient();
  // Filter, order and limit in SQL rather than pulling up to 500 confirmed
  // rows over the network and doing it in JavaScript — the dashboard only
  // ever needs the next `limit` dates.
  const rows = await queryAll<Record<string, unknown>>(
    c,
    `SELECT ${BOOKING_COLS} FROM booking_request br JOIN banquet b ON b.id = br.banquet_id
     WHERE br.status = 'CONFIRMED' AND br.event_date >= ?
     ORDER BY br.event_date ASC LIMIT ?`,
    [todayStr(), limit]
  );
  return rows.map(rowToBooking);
}

export async function confirmedDates(): Promise<{ banquet_id: number; event_date: string }[]> {
  const c = await getClient();
  const rows = await queryAll<{ banquet_id: number; event_date: string }>(
    c,
    `SELECT banquet_id, event_date FROM booking_request WHERE status = 'CONFIRMED'`
  );
  return rows;
}

// ---------------------------------------------------------------
// Store settings (Admin → Store Settings)
// ---------------------------------------------------------------

/** Defaults come from src/lib/site.ts, so a brand-new database — and a database
 *  that cannot be reached — still shows the real business details. */
function defaultStoreSettings(): StoreSettings {
  return {
    name: SITE.name,
    tagline: SITE.tagline,
    description: SITE.description,
    address: SITE.contact.address,
    phone: SITE.contact.phone,
    email: SITE.contact.email,
    whatsapp: SITE.contact.whatsapp,
    hours: SITE.contact.hours,
    mapUrl: SITE.contact.mapEmbedUrl,
    social: {
      instagram: SITE.social.instagram,
      facebook: SITE.social.facebook,
      youtube: SITE.social.youtube,
      twitter: SITE.social.twitter,
    },
  };
}

function parseSocial(raw: unknown): StoreSettings["social"] {
  const social: StoreSettings["social"] = { instagram: "", facebook: "", youtube: "", twitter: "" };
  try {
    const parsed = JSON.parse(String(raw ?? "{}")) as Record<string, unknown>;
    for (const key of Object.keys(social) as (keyof typeof social)[]) {
      if (typeof parsed[key] === "string") social[key] = parsed[key] as string;
    }
  } catch {
    // A malformed value just means no social links are shown.
  }
  return social;
}

/**
 * The store details shown on the public site. Read through this rather than
 * importing SITE.contact directly, so an edit in the admin is what visitors see.
 */
async function loadStoreSettings(): Promise<StoreSettings> {
  const fallback = defaultStoreSettings();
  try {
    const c = await getClient();
    const row = await queryOne<Record<string, unknown>>(
      c,
      `SELECT name, tagline, description, address, phone, email, map_url, whatsapp, hours, social_links
       FROM hotel WHERE id = 1`
    );
    if (!row) return fallback;
    // The store cannot function without these, so a blank value falls back to
    // the site default rather than rendering an empty heading or contact line.
    const text = (key: string, value: string) =>
      typeof row[key] === "string" && String(row[key]).trim() ? String(row[key]) : value;
    // Everything below is optional: blank means the owner cleared it, which
    // hides the WhatsApp button, the map or a social link.
    const optional = (key: string) => (typeof row[key] === "string" ? String(row[key]) : "");
    return {
      name: text("name", fallback.name),
      tagline: text("tagline", fallback.tagline),
      description: text("description", fallback.description),
      address: text("address", fallback.address),
      phone: text("phone", fallback.phone),
      email: text("email", fallback.email),
      whatsapp: optional("whatsapp"),
      hours: optional("hours"),
      mapUrl: optional("map_url"),
      social: parseSocial(row.social_links),
    };
  } catch (e) {
    console.warn("[settings] falling back to defaults:", (e as Error).message);
    return fallback;
  }
}

/** Cache tag cleared whenever Store Settings are saved. */
const STORE_SETTINGS_TAG = "store-settings";

/**
 * The store details change rarely but are read by every admin page (the shell
 * needs the name) and by every public page. `unstable_cache` keeps them out of
 * the per-render database round trips across requests, and the tag is cleared
 * on save so an edit still appears immediately. React's `cache` on top of it
 * dedupes the read inside a single render.
 */
export const getStoreSettings = cache(
  unstable_cache(loadStoreSettings, ["store-settings"], {
    tags: [STORE_SETTINGS_TAG],
    revalidate: 300,
  })
);

export async function updateStoreSettings(next: StoreSettings): Promise<StoreSettings> {
  const c = await getClient();
  await c.execute({
    sql: `INSERT INTO hotel (id, name, tagline, description, address, phone, email, map_url, whatsapp, hours, social_links)
          VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
          ON CONFLICT(id) DO UPDATE SET
            name = excluded.name,
            tagline = excluded.tagline,
            description = excluded.description,
            address = excluded.address,
            phone = excluded.phone,
            email = excluded.email,
            map_url = excluded.map_url,
            whatsapp = excluded.whatsapp,
            hours = excluded.hours,
            social_links = excluded.social_links`,
    args: [
      next.name,
      next.tagline,
      next.description,
      next.address,
      next.phone,
      next.email,
      next.mapUrl,
      next.whatsapp,
      next.hours,
      JSON.stringify(next.social),
    ],
  });
  revalidateTag(STORE_SETTINGS_TAG);
  return next;
}

/** The admin sign-in saved in Store Settings, or null when the deployment still
 *  uses the ADMIN_USERNAME / ADMIN_PASSWORD environment variables. */
export async function getAdminCredential(): Promise<{
  username: string;
  password_hash: string;
  password_salt: string;
} | null> {
  const c = await getClient();
  const row = await queryOne<{ username: string; password_hash: string; password_salt: string }>(
    c,
    `SELECT username, password_hash, password_salt FROM admin_credential WHERE id = 1`
  );
  return row ?? null;
}

export async function saveAdminCredential(
  username: string,
  passwordHash: string,
  passwordSalt: string
): Promise<void> {
  const c = await getClient();
  await c.execute({
    sql: `INSERT INTO admin_credential (id, username, password_hash, password_salt, updated_at)
          VALUES (1, ?, ?, ?, ?)
          ON CONFLICT(id) DO UPDATE SET
            username = excluded.username,
            password_hash = excluded.password_hash,
            password_salt = excluded.password_salt,
            updated_at = excluded.updated_at`,
    args: [username, passwordHash, passwordSalt, new Date().toISOString()],
  });
}

