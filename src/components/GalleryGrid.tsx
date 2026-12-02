"use client";

import { useState } from "react";
import { Expand } from "lucide-react";
import type { BanquetImage } from "@/lib/types";
import Lightbox from "./Lightbox";

export default function GalleryGrid({
  items,
  columns = 3,
  className = "",
}: {
  items: BanquetImage[];
  columns?: 2 | 3 | 4;
  className?: string;
}) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const cols = { 2: "sm:columns-2", 3: "sm:columns-2 lg:columns-3", 4: "sm:columns-2 lg:columns-4" }[columns];
  const ratios: Record<string, string> = {
    "4/3": "aspect-[4/3]",
    "3/4": "aspect-[3/4]",
    "16/10": "aspect-[16/10]",
    "1/1": "aspect-square",
  };

  return (
    <>
      <div className={`columns-1 gap-4 sm:gap-5 ${cols} ${className}`}>
        {items.map((item, i) => (
          <button
            key={`${item.src}-${i}`}
            type="button"
            onClick={() => setOpenIndex(i)}
            className="group relative mb-4 block w-full cursor-pointer overflow-hidden rounded-[3px] text-left sm:mb-5"
            aria-label={`View image: ${item.alt}`}
          >
            <img
              src={item.src}
              alt={item.alt}
              loading="lazy"
              className={`w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04] ${
                ratios[item.ratio ?? ""] ?? "aspect-[4/3]"
              }`}
            />
            <span className="absolute inset-0 bg-gradient-to-t from-palm-deep/60 via-transparent to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" aria-hidden />
            <span className="absolute bottom-4 left-4 flex translate-y-2 items-center gap-2 text-[11px] uppercase tracking-[0.22em] text-ivory opacity-0 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100">
              <Expand className="size-3.5 text-gold" strokeWidth={1.5} aria-hidden />
              {item.alt}
            </span>
          </button>
        ))}
      </div>
      {openIndex !== null && (
        <Lightbox
          items={items}
          index={openIndex}
          onClose={() => setOpenIndex(null)}
          onNavigate={setOpenIndex}
        />
      )}
    </>
  );
}