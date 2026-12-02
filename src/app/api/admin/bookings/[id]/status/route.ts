import { z } from "zod";
import { requireAdminApi } from "@/lib/auth";
import { setBookingStatus } from "@/lib/db";
import { isSameOrigin } from "@/lib/http";
import { DATE_CONFIRMATION_CONFLICT_MESSAGE } from "@/lib/site";

const statusSchema = z.object({
  action: z.enum(["confirm", "reject", "cancel"]),
});

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const unauthorized = await requireAdminApi();
  if (unauthorized) return unauthorized;
  if (!isSameOrigin(request)) {
    return Response.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await params;
  const bookingId = Number(id);
  if (!Number.isInteger(bookingId) || bookingId < 1) {
    return Response.json({ error: "Invalid booking id." }, { status: 400 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid request body." }, { status: 400 });
  }
  const parsed = statusSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json({ error: "Invalid action." }, { status: 400 });
  }

  const targetStatus = parsed.data.action === "confirm" ? "CONFIRMED" : parsed.data.action === "reject" ? "REJECTED" : "CANCELLED";
  const result = await setBookingStatus(bookingId, targetStatus);

  if (!result.ok) {
    if (result.reason === "conflict") {
      return Response.json({ error: DATE_CONFIRMATION_CONFLICT_MESSAGE }, { status: 409 });
    }
    if (result.reason === "not_found") {
      return Response.json({ error: "Booking not found." }, { status: 404 });
    }
    return Response.json(
      { error: result.reason === "invalid_transition" ? "This request can no longer be changed." : "No change was made." },
      { status: 400 }
    );
  }

  return Response.json({ ok: true, booking: result.booking });
}