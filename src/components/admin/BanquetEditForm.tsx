"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Save, Plus, Upload, X, CheckCircle2 } from "lucide-react";
import type { Banquet } from "@/lib/types";

/** Longest edge an uploaded photo is reduced to, in pixels. */
const MAX_DIM = 2000;
/** Above this size a photo is re-encoded even when it is already small enough. */
const REENCODE_ABOVE_BYTES = 600 * 1024;
/** Types the upload endpoint will accept (checked again by its magic bytes). */
const UPLOAD_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif"];

/** Hosted upload (https://…) or a site-relative asset (/images/…). */
const isImageRef = (v: string) => /^https:\/\/\S+$/i.test(v) || /^\/\S*$/.test(v);

/**
 * Shrinks a photo in the browser before it is sent. Vercel caps a serverless
 * request body at 4.5 MB, and smaller images also make the public pages faster.
 * Anything the browser cannot decode (e.g. HEIC) is passed through untouched
 * for the server to judge.
 */
async function prepareForUpload(file: File): Promise<File> {
  if (!UPLOAD_TYPES.includes(file.type)) {
    throw new Error(`${file.name}: only JPEG, PNG, WebP and AVIF images are supported.`);
  }

  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    return file;
  }

  const longestEdge = Math.max(bitmap.width, bitmap.height);
  const needsResize = longestEdge > MAX_DIM;
  const needsShrink = file.size > REENCODE_ABOVE_BYTES;
  if (!needsResize && !needsShrink) {
    bitmap.close();
    return file;
  }

  const scale = needsResize ? MAX_DIM / longestEdge : 1;
  const width = Math.max(1, Math.round(bitmap.width * scale));
  const height = Math.max(1, Math.round(bitmap.height * scale));

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    bitmap.close();
    return file;
  }
  ctx.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  // WebP keeps the file small; browsers without an encoder fall back to PNG.
  const encoded = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/webp", 0.85)
  );
  if (!encoded || encoded.size >= file.size) return file;

  const type = encoded.type || "image/webp";
  const extension = type === "image/png" ? "png" : "webp";
  const stem = file.name.replace(/\.[^.]+$/, "") || "photo";
  return new File([encoded], `${stem}.${extension}`, { type });
}

function ListEditor({
  label,
  values,
  onChange,
  placeholder,
}: {
  label: string;
  values: string[];
  onChange: (next: string[]) => void;
  placeholder: string;
}) {
  const [draft, setDraft] = useState("");
  const add = () => {
    const v = draft.trim();
    if (!v) return;
    onChange([...values, v]);
    setDraft("");
  };
  return (
    <div>
      <label className="field-label">{label}</label>
      <ul className="space-y-2">
        {values.map((v, i) => (
          <li key={`${v}-${i}`} className="flex items-center justify-between gap-3 rounded-[3px] border border-sand bg-cream/40 px-3.5 py-2.5 text-[13.5px] text-ink">
            <span className="min-w-0">{v}</span>
            <button
              type="button"
              onClick={() => onChange(values.filter((_, j) => j !== i))}
              aria-label={`Remove ${v}`}
              className="grid size-7 shrink-0 cursor-pointer place-items-center rounded-full text-mist transition-colors hover:bg-red-50 hover:text-red-600"
            >
              <X className="size-3.5" strokeWidth={1.5} />
            </button>
          </li>
        ))}
      </ul>
      <div className="mt-2 flex gap-2">
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              add();
            }
          }}
          placeholder={placeholder}
          className="field !py-2.5"
        />
        <button
          type="button"
          onClick={add}
          aria-label={`Add ${label.toLowerCase()}`}
          className="grid size-10 shrink-0 cursor-pointer place-items-center rounded-[2px] border border-palm/30 text-palm transition-colors hover:bg-palm hover:text-ivory"
        >
          <Plus className="size-4" strokeWidth={1.5} />
        </button>
      </div>
    </div>
  );
}

export default function BanquetEditForm({ banquet }: { banquet: Banquet }) {
  const router = useRouter();
  const [name, setName] = useState(banquet.name);
  const [description, setDescription] = useState(banquet.description);
  const [capacity, setCapacity] = useState(banquet.capacity);
  const [seating, setSeating] = useState(banquet.seating);
  const [facilities, setFacilities] = useState(banquet.facilities);
  const [suitableEvents, setSuitableEvents] = useState(banquet.suitable_events);
  const [images, setImages] = useState(banquet.images);
  const [active, setActive] = useState(Boolean(banquet.active));
  const [imageDraft, setImageDraft] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const [uploading, setUploading] = useState(0);
  const [uploadError, setUploadError] = useState("");
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const addImage = () => {
    const v = imageDraft.trim();
    if (!v || !isImageRef(v)) return;
    setImages((prev) => [...prev, v]);
    setImageDraft("");
  };

  const uploadFiles = async (files: File[]) => {
    if (files.length === 0) return;
    setUploadError("");
    setUploading((n) => n + files.length);
    const added: string[] = [];
    for (const file of files) {
      try {
        const prepared = await prepareForUpload(file);
        const body = new FormData();
        body.append("file", prepared);
        const res = await fetch("/api/admin/uploads", { method: "POST", body });
        const data = (await res.json()) as { url?: string; error?: string };
        if (!res.ok || !data.url) throw new Error(data.error ?? `Could not upload ${file.name}.`);
        added.push(data.url);
      } catch (e) {
        setUploadError((e as Error).message);
      } finally {
        setUploading((n) => n - 1);
      }
    }
    if (added.length > 0) setImages((prev) => [...prev, ...added]);
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    setSaved(false);
    try {
      const res = await fetch(`/api/admin/banquets/${banquet.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, description, capacity, seating, facilities, suitable_events: suitableEvents, images, active }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error ?? "Could not save changes.");
        setSaving(false);
        return;
      }
      setSaving(false);
      setSaved(true);
      router.refresh();
      setTimeout(() => setSaved(false), 3500);
    } catch {
      setSaving(false);
      setError("Network error — please try again.");
    }
  };

  const busy = saving || uploading > 0;

  return (
    <form onSubmit={onSubmit} className="grid gap-8 lg:grid-cols-[1.6fr_1fr]">
      <div className="space-y-6 rounded-[4px] border border-sand bg-white p-6 shadow-sm sm:p-8">
        <div>
          <label htmlFor="b-name" className="field-label">Hall Name *</label>
          <input id="b-name" type="text" value={name} onChange={(e) => setName(e.target.value)} className="field" />
        </div>
        <div>
          <label htmlFor="b-desc" className="field-label">Description *</label>
          <textarea id="b-desc" rows={5} value={description} onChange={(e) => setDescription(e.target.value)} className="field resize-y" />
          <p className="mt-1.5 text-xs text-mist">Displayed on the website and the public banquet pages.</p>
        </div>
        <div className="grid gap-6 sm:grid-cols-2">
          <div>
            <label htmlFor="b-capacity" className="field-label">Capacity *</label>
            <input id="b-capacity" type="text" value={capacity} onChange={(e) => setCapacity(e.target.value)} className="field" />
            <p className="mt-1.5 text-xs text-mist">e.g. “Up to 250 guests” or “On request”.</p>
          </div>
          <div>
            <label htmlFor="b-slug" className="field-label">Page Link</label>
            <input id="b-slug" type="text" value={`/banquets/${banquet.slug}`} readOnly className="field cursor-not-allowed bg-cream/60 text-mist" />
          </div>
        </div>
        <ListEditor label="Seating Arrangements" values={seating} onChange={setSeating} placeholder="Add a seating style…" />
        <ListEditor label="Facilities" values={facilities} onChange={setFacilities} placeholder="Add a facility…" />
        <ListEditor label="Suitable Events" values={suitableEvents} onChange={setSuitableEvents} placeholder="Add an event type…" />
      </div>

      <div className="space-y-6">
        <div className="rounded-[4px] border border-sand bg-white p-6 shadow-sm">
          <label className="field-label">Photography</label>
          <p className="mb-3 text-xs text-mist">
            First image is the cover. Upload photos from your computer, or paste a URL or /images/… path.
          </p>
          <div className="grid grid-cols-3 gap-2.5">
            {images.map((src, i) => (
              <div key={`${src}-${i}`} className="group relative overflow-hidden rounded-[3px] border border-sand">
                <img src={src} alt={`${name} photo ${i + 1}`} className={`aspect-[4/3] w-full object-cover ${i === 0 ? "ring-2 ring-gold" : ""}`} />
                {i === 0 && (
                  <span className="absolute left-1 top-1 rounded-[2px] bg-palm px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-gold-light">
                    Cover
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => setImages(images.filter((_, j) => j !== i))}
                  aria-label={`Remove photo ${i + 1}`}
                  className="absolute right-1 top-1 grid size-6 cursor-pointer place-items-center rounded-full bg-palm-deep/80 text-ivory opacity-0 transition-opacity hover:bg-red-700 group-hover:opacity-100"
                >
                  <X className="size-3" strokeWidth={1.5} />
                </button>
              </div>
            ))}
          </div>

          {/* Upload: drag-and-drop or picker. Files are resized in the browser first. */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragActive(true);
            }}
            onDragLeave={() => setDragActive(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragActive(false);
              void uploadFiles(Array.from(e.dataTransfer.files));
            }}
            className={`mt-3 rounded-[3px] border border-dashed px-4 py-5 text-center transition-colors ${
              dragActive ? "border-gold bg-gold-soft/20" : "border-sand-dark/60 bg-cream/30"
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept={UPLOAD_TYPES.join(",")}
              multiple
              className="hidden"
              onChange={(e) => {
                const picked = Array.from(e.target.files ?? []);
                e.target.value = "";
                void uploadFiles(picked);
              }}
            />
            {uploading > 0 ? (
              <p className="flex items-center justify-center gap-2 text-[13px] text-mist">
                <Loader2 className="size-4 animate-spin" aria-hidden />
                Uploading {uploading} photo{uploading === 1 ? "" : "s"}…
              </p>
            ) : (
              <>
                <p className="text-[13px] text-mist">Drag photos here, or</p>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="mt-2 inline-flex cursor-pointer items-center gap-2 rounded-[2px] border border-palm/30 px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-palm transition-colors hover:bg-palm hover:text-ivory"
                >
                  <Upload className="size-3.5" strokeWidth={1.5} aria-hidden />
                  Choose Photos
                </button>
                <p className="mt-2 text-[11px] text-mist/70">JPEG, PNG, WebP or AVIF · resized automatically</p>
              </>
            )}
          </div>
          {uploadError && (
            <p role="alert" className="mt-2 text-[12.5px] text-red-700">{uploadError}</p>
          )}

          <div className="mt-3 flex gap-2">
            <input
              type="url"
              value={imageDraft}
              onChange={(e) => setImageDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addImage();
                }
              }}
              placeholder="https://… or /images/…"
              className="field !py-2.5"
            />
            <button
              type="button"
              onClick={addImage}
              aria-label="Add photo"
              className="grid size-10 shrink-0 cursor-pointer place-items-center rounded-[2px] border border-palm/30 text-palm transition-colors hover:bg-palm hover:text-ivory"
            >
              <Plus className="size-4" strokeWidth={1.5} />
            </button>
          </div>
          <label className="mt-5 flex cursor-pointer items-center gap-3 rounded-[3px] border border-sand bg-cream/40 px-4 py-3">
            <input type="checkbox" checked={active} onChange={(e) => setActive(e.target.checked)} className="size-4 accent-[var(--color-palm)]" />
            <span className="text-[13.5px] text-ink">Show this hall on the website</span>
          </label>
        </div>

        {error && (
          <p role="alert" className="rounded-[3px] border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{error}</p>
        )}
        <button
          type="submit"
          disabled={busy}
          className="inline-flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-[2px] bg-palm px-8 py-4 text-[11.5px] font-semibold uppercase tracking-[0.2em] text-ivory shadow-sm transition-all duration-300 hover:bg-palm-dark disabled:cursor-not-allowed disabled:opacity-60"
        >
          {saving ? (
            <>
              <Loader2 className="size-4 animate-spin" aria-hidden /> Saving…
            </>
          ) : saved ? (
            <>
              <CheckCircle2 className="size-4 text-gold-light" aria-hidden /> Saved
            </>
          ) : (
            <>
              <Save className="size-4" strokeWidth={1.5} aria-hidden /> Save Changes
            </>
          )}
        </button>
        <p className="text-center text-xs italic text-mist">
          Content marked “On request” or “PLACEHOLDER” is placeholder copy — replace it with the real details.
        </p>
      </div>
    </form>
  );
}
