import { requireAdminApi } from "@/lib/auth";
import { getStoreSettings, updateStoreSettings } from "@/lib/db";
import { storeSettingsSchema, formatZodError } from "@/lib/validation";
import { isSameOrigin } from "@/lib/http";

export async function GET() {
  const unauthorized = await requireAdminApi();
  if (unauthorized) return unauthorized;

  const settings = await getStoreSettings();
  return Response.json({ settings });
}

export async function PUT(request: Request) {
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

  const parsed = storeSettingsSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json({ error: formatZodError(parsed.error) }, { status: 400 });
  }

  const settings = await updateStoreSettings(parsed.data);
  return Response.json({ ok: true, settings });
}
