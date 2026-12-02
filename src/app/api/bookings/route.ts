import { bookingSchema, formatZodError } from "@/lib/validation";
import { createBookingRequest, getBanquetById } from "@/lib/db";
import { clientIp, rateLimited } from "@/lib/http";
import { BOOKING_SUCCESS_MESSAGE, DATE_UNAVAILABLE_MESSAGE } from "@/lib/site";

export async function POST(request: Request) {
  if (await rateLimited(`booking:${clientIp(request)}`, 10)) {
    return Response.json(
      { error: "Too many enquiries from this connection. Please try again later." },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid request body." }, { status: 400 });
  }

  const parsed = bookingSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json({ error: formatZodError(parsed.error) }, { status: 400 });
  }

  const banquet = await getBanquetById(parsed.data.banquet_id);
  if (!banquet || !banquet.active) {
    return Response.json({ error: "Please select a valid banquet hall." }, { status: 400 });
  }

  try {
    const booking = await createBookingRequest(parsed.data);
    return Response.json(
      {
        ok: true,
        reference: `PP-${String(booking.id).padStart(6, "0")}`,
        message: BOOKING_SUCCESS_MESSAGE,
      },
      { status: 201 }
    );
  } catch (e) {
    if ((e as { code?: string }).code === "UNAVAILABLE") {
      return Response.json({ error: DATE_UNAVAILABLE_MESSAGE }, { status: 409 });
    }
    throw e;
  }
}