import { requireAdminApi } from "@/lib/auth";
import { deleteReview } from "@/lib/db";
import { isSameOrigin } from "@/lib/http";

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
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

  if (!(await deleteReview(reviewId))) {
    return Response.json({ error: "Review not found." }, { status: 404 });
  }
  return Response.json({ ok: true });
}