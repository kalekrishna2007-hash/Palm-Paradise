import { requireAdminApi } from "@/lib/auth";

export async function GET() {
  const unauthorized = await requireAdminApi();
  if (unauthorized) return unauthorized;
  return Response.json({ ok: true, role: "admin" });
}