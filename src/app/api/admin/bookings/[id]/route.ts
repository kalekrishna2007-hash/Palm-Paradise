import { requireAdminApi } from "@/lib/auth";
import { getBookingRequest } from "@/lib/db";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const unauthorized = await requireAdminApi();
  if (unauthorized) return unauthorized;

  const { id } = await params;
  const bookingId = Number(id);
  if (!Number.isInteger(bookingId) || bookingId < 1) {
    return Response.json({ error: "Invalid booking id." }, { status: 400 });
  }
  const booking = await getBookingRequest(bookingId);
  if (!booking) return Response.json({ error: "Booking not found." }, { status: 404 });
  return Response.json({ booking });
}