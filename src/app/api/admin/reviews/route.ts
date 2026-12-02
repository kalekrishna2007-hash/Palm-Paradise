import { requireAdminApi } from "@/lib/auth";
import { listReviews, type ReviewFilters } from "@/lib/db";

export async function GET(request: Request) {
  const unauthorized = await requireAdminApi();
  if (unauthorized) return unauthorized;

  const { searchParams } = new URL(request.url);
  const filters: ReviewFilters = {};

  const status = searchParams.get("status");
  if (status === "PENDING" || status === "APPROVED" || status === "REJECTED") {
    filters.status = status;
  }

  const search = searchParams.get("search");
  if (search) filters.search = search.slice(0, 80);

  const limit = Number(searchParams.get("limit"));
  if (Number.isInteger(limit) && limit > 0 && limit <= 1000) filters.limit = limit;

  return Response.json({ reviews: await listReviews(filters) });
}