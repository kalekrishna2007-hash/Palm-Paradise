"use client";

import { useCallback, useEffect } from "react";
import { X, ChevronLeft, ChevronRight } from "lucide-react";

export interface LightboxItem {
  src: string;
  alt: string;
}

export default function Lightbox({
  items,
  index,
  onClose,
  onNavigate,
}: {
  items: LightboxItem[];
  index: number;
  onClose: () => void;
  onNavigate: (next: number) => void;
}) {
  const item = items[index];
  const prev = useCallback(() => onNavigate((index - 1 + items.length) % items.length), [index, items.length, onNavigate]);
  const next = useCallback(() => onNavigate((index + 1) % items.length), [index, items.length, onNavigate]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") prev();
      if (e.key === "ArrowRight") next();
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose, prev, next]);

  if (!item) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Image viewer — ${item.alt}`}
      className="fixed inset-0 z-[90] flex items-center justify-center bg-palm-deep/95 backdrop-blur-sm animate-fade-in"
      onClick={onClose}
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Close image viewer"
        className="absolute right-4 top-4 z-10 grid size-12 cursor-pointer place-items-center rounded-full border border-ivory/25 text-ivory transition-colors hover:border-gold hover:text-gold"
      >
        <X className="size-5" strokeWidth={1.5} />
      </button>

      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          prev();
        }}
        aria-label="Previous image"
        className="absolute left-2 top-1/2 z-10 grid size-12 -translate-y-1/2 cursor-pointer place-items-center rounded-full border border-ivory/25 text-ivory transition-colors hover:border-gold hover:text-gold sm:left-6"
      >
        <ChevronLeft className="size-6" strokeWidth={1.5} />
      </button>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          next();
        }}
        aria-label="Next image"
        className="absolute right-2 top-1/2 z-10 grid size-12 -translate-y-1/2 cursor-pointer place-items-center rounded-full border border-ivory/25 text-ivory transition-colors hover:border-gold hover:text-gold sm:right-6"
      >
        <ChevronRight className="size-6" strokeWidth={1.5} />
      </button>

      <figure
        className="flex max-h-full max-w-5xl flex-col items-center px-4 py-20 sm:px-16"
        onClick={(e) => e.stopPropagation()}
      >
        <img
          src={item.src.replace(/w=\d+/, "w=1800")}
          alt={item.alt}
          className="max-h-[76vh] w-auto max-w-full rounded-sm object-contain shadow-2xl"
        />
        <figcaption className="mt-5 text-center text-sm italic text-ivory/70">
          {item.alt}
          <span className="ml-3 not-italic text-xs tracking-[0.2em] text-gold/80">
            {index + 1} / {items.length}
          </span>
        </figcaption>
      </figure>
    </div>
  );
}