import { requireAdminApi } from "@/lib/auth";
import { createOfflineBooking, listBookingRequests, type BookingFilters } from "@/lib/db";
import { isSameOrigin } from "@/lib/http";
import { offlineBookingSchema, formatZodError } from "@/lib/validation";
import { DATE_CONFIRMATION_CONFLICT_MESSAGE } from "@/lib/site";

export async function GET(request: Request) {
  const unauthorized = await requireAdminApi();
  if (unauthorized) return unauthorized;

  const { searchParams } = new URL(request.url);
  const filters: BookingFilters = {};

  const banquetId = Number(searchParams.get("banquet_id"));
  if (Number.isInteger(banquetId) && banquetId > 0) filters.banquet_id = banquetId;

  const status = searchParams.get("status");
  if (status === "PENDING" || status === "CONFIRMED" || status === "REJECTED" || status === "CANCELLED") {
    filters.status = status;
  }

  const eventType = searchParams.get("event_type");
  if (eventType) filters.event_type = eventType.slice(0, 80);

  const date = searchParams.get("date");
  if (date && /^\d{4}-\d{2}-\d{2}$/.test(date)) filters.event_date = date;

  const search = searchParams.get("search");
  if (search) filters.search = search.slice(0, 80);

  const limit = Number(searchParams.get("limit"));
  if (Number.isInteger(limit) && limit > 0 && limit <= 1000) filters.limit = limit;

  return Response.json({ bookings: await listBookingRequests(filters) });
}

/**
 * Admin-created booking: locks a banquet+date immediately for a
 * walk-in / phone order taken offline. Saved as CONFIRMED with
 * source OFFLINE; the DB's unique index blocks double-bookings.
 */
export async function POST(request: Request) {
  const unauthorized = await requireAdminApi();
  if (unauthorized) return unauthorized;
  if (!isSameOrigin(request)) {
    return Response.json({ error: "Forbidden" }, { status: 403 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid request body." }, { status: 400 });
  }
  const parsed = offlineBookingSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json({ error: formatZodError(parsed.error) }, { status: 400 });
  }

  const result = await createOfflineBooking(parsed.data);
  if (!result.ok) {
    if (result.reason === "invalid_banquet") {
      return Response.json({ error: "Please select a valid banquet hall." }, { status: 400 });
    }
    return Response.json({ error: DATE_CONFIRMATION_CONFLICT_MESSAGE }, { status: 409 });
  }

  return Response.json({ ok: true, booking: result.booking }, { status: 201 });
}