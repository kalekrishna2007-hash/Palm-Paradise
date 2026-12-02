import { hashPassword, passwordMatchesCurrent, requireAdminApi } from "@/lib/auth";
import { saveAdminCredential } from "@/lib/db";
import { credentialsSchema, formatZodError } from "@/lib/validation";
import { isSameOrigin } from "@/lib/http";

/**
 * Changes the admin username and password. The current password is required,
 * so a hijacked open session cannot lock the owner out of their own dashboard.
 */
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

  const parsed = credentialsSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json({ error: formatZodError(parsed.error) }, { status: 400 });
  }

  const correct = await passwordMatchesCurrent(parsed.data.current_password);
  if (!correct) {
    return Response.json({ error: "Your current password is incorrect." }, { status: 403 });
  }

  const { hash, salt } = hashPassword(parsed.data.new_password);
  await saveAdminCredential(parsed.data.username, hash, salt);
  return Response.json({ ok: true, username: parsed.data.username });
}
