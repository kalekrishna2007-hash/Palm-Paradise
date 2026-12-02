import { z } from "zod";
import { requireAdminApi } from "@/lib/auth";
import { setReviewStatus } from "@/lib/db";
import { isSameOrigin } from "@/lib/http";

const actionSchema = z.object({
  action: z.enum(["approve", "reject"]),
});

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const unauthorized = await requireAdminApi();
  if (unauthorized) return unauthorized;
  if (!isSameOrigin(request)) {
    return Response.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await params;
  const reviewId = Number(id);
  if (!Number.isInteger(reviewId) || reviewId < 1) {
    return Response.json({ error: "Invalid review id." }, { status: 400 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid request body." }, { status: 400 });
  }
  const parsed = actionSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json({ error: "Invalid action." }, { status: 400 });
  }

  const review = await setReviewStatus(reviewId, parsed.data.action === "approve" ? "APPROVED" : "REJECTED");
  if (!review) {
    return Response.json({ error: "Review not found or no change was made." }, { status: 404 });
  }

  return Response.json({ ok: true, review });
}