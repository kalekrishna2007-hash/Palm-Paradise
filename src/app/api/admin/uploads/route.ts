import { randomUUID } from "node:crypto";
import { put } from "@vercel/blob";
import { requireAdminApi } from "@/lib/auth";
import { isSameOrigin } from "@/lib/http";

/**
 * Admin image uploads. Stores the file in Vercel Blob and returns the public
 * URL, which the caller saves into the hall's image list.
 *
 * The admin panel downscales photos in the browser before sending them, so the
 * 4 MB ceiling below is a backstop rather than the normal path — Vercel caps a
 * serverless request body at 4.5 MB, and exceeding it fails before this code
 * ever runs.
 */
const MAX_BYTES = 4 * 1024 * 1024;

const EXTENSIONS: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
};

function ascii(bytes: Uint8Array, offset: number, length: number): string {
  let out = "";
  for (let i = 0; i < length; i += 1) out += String.fromCharCode(bytes[offset + i]);
  return out;
}

/**
 * Identifies an image from its own leading bytes. The browser-supplied
 * content type is not trusted, so a renamed script or archive cannot be
 * stored by claiming to be a JPEG.
 */
function sniffImageType(bytes: Uint8Array): string | null {
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return "image/jpeg";
  }
  if (
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return "image/png";
  }
  if (bytes.length >= 12 && ascii(bytes, 0, 4) === "RIFF" && ascii(bytes, 8, 4) === "WEBP") {
    return "image/webp";
  }
  if (bytes.length >= 12 && ascii(bytes, 4, 4) === "ftyp") {
    const brand = ascii(bytes, 8, 4);
    if (brand === "avif" || brand === "avis") return "image/avif";
  }
  return null;
}

export async function POST(request: Request) {
  const unauthorized = await requireAdminApi();
  if (unauthorized) return unauthorized;
  if (!isSameOrigin(request)) {
    return Response.json({ error: "Forbidden" }, { status: 403 });
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return Response.json({ error: "Expected a file upload." }, { status: 400 });
  }

  const file = form.get("file");
  if (!(file instanceof File)) {
    return Response.json({ error: "No file was received." }, { status: 400 });
  }
  if (file.size === 0) {
    return Response.json({ error: "That file is empty." }, { status: 400 });
  }
  if (file.size > MAX_BYTES) {
    return Response.json({ error: "Images must be 4 MB or smaller." }, { status: 400 });
  }

  const bytes = Buffer.from(await file.arrayBuffer());
  const detected = sniffImageType(new Uint8Array(bytes));
  if (!detected) {
    return Response.json(
      { error: "Only JPEG, PNG, WebP and AVIF images can be uploaded." },
      { status: 400 }
    );
  }

  const day = new Date().toISOString().slice(0, 10);
  const pathname = `banquets/${day}/${randomUUID()}.${EXTENSIONS[detected]}`;

  try {
    const blob = await put(pathname, bytes, {
      access: "public",
      contentType: detected,
      addRandomSuffix: false,
    });
    return Response.json({ ok: true, url: blob.url, pathname: blob.pathname }, { status: 201 });
  } catch (e) {
    console.error("[upload] storing the image failed:", (e as Error).message);
    return Response.json({ error: "Upload failed — please try again." }, { status: 502 });
  }
}
