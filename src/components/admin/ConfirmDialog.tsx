"use client";

import { useEffect, useRef } from "react";
import { AlertTriangle } from "lucide-react";
import { Loader2 } from "lucide-react";

export default function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel,
  tone = "danger",
  loading = false,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  tone?: "danger" | "success" | "neutral";
  loading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const confirmRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    confirmRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCancel();
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onCancel]);

  if (!open) return null;

  const toneClasses =
    tone === "danger"
      ? "border-red-300 bg-red-700 text-white hover:bg-red-800"
      : tone === "success"
        ? "border-palm bg-palm text-ivory hover:bg-palm-dark"
        : "border-sand-dark bg-charcoal text-ivory hover:bg-black";

  return (
    <div
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
      aria-describedby="confirm-dialog-message"
      className="fixed inset-0 z-[80] flex items-center justify-center bg-palm-deep/60 p-5 backdrop-blur-sm animate-fade-in"
      onClick={loading ? undefined : onCancel}
    >
      <div
        className="w-full max-w-md rounded-[4px] border border-sand bg-white p-7 shadow-2xl sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start gap-4">
          <span className="grid size-11 shrink-0 place-items-center rounded-full border border-gold/50 text-gold">
            <AlertTriangle className="size-5" strokeWidth={1.5} aria-hidden />
          </span>
          <div>
            <h2 id="confirm-dialog-title" className="font-serif text-xl font-semibold text-palm-deep">
              {title}
            </h2>
            <p id="confirm-dialog-message" className="mt-2 text-sm leading-relaxed text-mist">
              {message}
            </p>
          </div>
        </div>
        <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            className="cursor-pointer rounded-[2px] border border-sand-dark/60 px-6 py-3 text-[11.5px] font-semibold uppercase tracking-[0.18em] text-ink transition-colors hover:border-palm hover:text-palm disabled:opacity-50"
          >
            Keep Request
          </button>
          <button
            ref={confirmRef}
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className={`inline-flex cursor-pointer items-center justify-center gap-2 rounded-[2px] border px-6 py-3 text-[11.5px] font-semibold uppercase tracking-[0.18em] transition-colors disabled:opacity-60 ${toneClasses}`}
          >
            {loading && <Loader2 className="size-4 animate-spin" aria-hidden />}
            {loading ? "Working…" : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}