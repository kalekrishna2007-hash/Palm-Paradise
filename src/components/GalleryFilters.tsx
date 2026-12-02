"use client";

import { useMemo, useState } from "react";
import GalleryGrid from "./GalleryGrid";
import type { BanquetImage } from "@/lib/types";

export default function GalleryFilters({
  categories,
  allItems,
}: {
  categories: { name: string; items: BanquetImage[] }[];
  allItems: BanquetImage[];
}) {
  const [active, setActive] = useState("All");
  const tabs = ["All", ...categories.map((c) => c.name)];

  const items = useMemo(
    () => (active === "All" ? allItems : categories.find((c) => c.name === active)?.items ?? allItems),
    [active, categories, allItems]
  );

  return (
    <div>
      <div
        role="tablist"
        aria-label="Gallery categories"
        className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 sm:mx-0 sm:flex-wrap sm:px-0"
      >
        {tabs.map((tab) => (
          <button
            key={tab}
            role="tab"
            aria-selected={active === tab}
            onClick={() => setActive(tab)}
            className={`shrink-0 cursor-pointer rounded-full border px-6 py-2.5 text-[11.5px] font-semibold uppercase tracking-[0.18em] transition-all duration-300 ${
              active === tab
                ? "border-palm bg-palm text-ivory"
                : "border-sand-dark/50 bg-white/60 text-mist hover:border-gold hover:text-palm"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>
      <div key={active} className="mt-10 animate-fade-in">
        <GalleryGrid items={items} columns={3} />
      </div>
    </div>
  );
}