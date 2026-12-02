import { z } from "zod";
import { verifyCredentials, sessionCookieOptions } from "@/lib/auth";
import { isSameOrigin } from "@/lib/http";

const loginSchema = z.object({
  username: z.string().min(1).max(100),
  password: z.string().min(1).max(200),
});

export async function POST(request: Request) {
  if (!isSameOrigin(request)) {
    return Response.json({ error: "Forbidden" }, { status: 403 });
  }
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid request body." }, { status: 400 });
  }
  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json({ error: "Enter both username and password." }, { status: 400 });
  }

  if (!(await verifyCredentials(parsed.data.username, parsed.data.password))) {
    return Response.json({ error: "Invalid username or password." }, { status: 401 });
  }

  const response = Response.json({ ok: true });
  response.headers.set("Set-Cookie", serializeCookie(sessionCookieOptions()));
  return response;
}

function serializeCookie(opts: ReturnType<typeof sessionCookieOptions>): string {
  const parts = [
    `${opts.name}=${opts.value}`,
    `Path=${opts.path}`,
    "HttpOnly",
    `SameSite=${opts.sameSite}`,
    ...(opts.secure ? ["Secure"] : []),
    `Max-Age=${opts.maxAge}`,
  ];
  return parts.join("; ");
}