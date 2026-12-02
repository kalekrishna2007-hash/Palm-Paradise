import { requireAdminApi } from "@/lib/auth";
import { getBanquetById, updateBanquet } from "@/lib/db";
import { banquetUpdateSchema, formatZodError } from "@/lib/validation";
import { isSameOrigin } from "@/lib/http";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const unauthorized = await requireAdminApi();
  if (unauthorized) return unauthorized;

  const { id } = await params;
  const banquetId = Number(id);
  const banquet = Number.isInteger(banquetId) ? await getBanquetById(banquetId) : null;
  if (!banquet) return Response.json({ error: "Banquet not found." }, { status: 404 });
  return Response.json({ banquet });
}

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const unauthorized = await requireAdminApi();
  if (unauthorized) return unauthorized;
  if (!isSameOrigin(request)) {
    return Response.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await params;
  const banquetId = Number(id);
  if (!Number.isInteger(banquetId) || banquetId < 1) {
    return Response.json({ error: "Invalid banquet id." }, { status: 400 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid request body." }, { status: 400 });
  }
  const parsed = banquetUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json({ error: formatZodError(parsed.error) }, { status: 400 });
  }

  const updated = await updateBanquet(banquetId, parsed.data);
  if (!updated) return Response.json({ error: "Banquet not found." }, { status: 404 });
  return Response.json({ ok: true, banquet: updated });
}