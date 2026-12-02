import Link from "next/link";
import { Users, ArrowUpRight, Check } from "lucide-react";
import type { Banquet } from "@/lib/types";
import Button from "./Button";

export default function BanquetCard({
  banquet,
  featured = false,
  storeName,
}: {
  banquet: Banquet;
  featured?: boolean;
  storeName: string;
}) {
  const cover = banquet.images[0];
  return (
    <article
      className={`group flex h-full flex-col overflow-hidden rounded-[4px] border border-sand bg-white shadow-[0_2px_20px_rgba(13,31,24,0.05)] transition-all duration-500 hover:-translate-y-1 hover:shadow-[0_18px_45px_rgba(13,31,24,0.14)] ${
        featured ? "lg:flex-row" : ""
      }`}
    >
      <Link
        href={`/banquets/${banquet.slug}`}
        className={`relative block overflow-hidden ${featured ? "lg:w-1/2" : ""}`}
        aria-label={`View details for ${banquet.name}`}
      >
        <img
          src={cover}
          alt={`${banquet.name} — banquet hall at ${storeName}`}
          loading="lazy"
          className={`w-full object-cover transition-transform duration-[900ms] ease-out group-hover:scale-[1.05] ${featured ? "aspect-[16/11] lg:aspect-auto lg:h-full" : "aspect-[16/10]"}`}
        />
        <span className="absolute inset-0 bg-gradient-to-t from-palm-deep/35 to-transparent opacity-60 transition-opacity duration-500 group-hover:opacity-30" aria-hidden />
        <span className="absolute right-4 top-4 grid size-10 place-items-center rounded-full bg-ivory/90 text-palm-deep opacity-0 shadow transition-all duration-500 group-hover:opacity-100">
          <ArrowUpRight className="size-4" strokeWidth={1.75} aria-hidden />
        </span>
      </Link>

      <div className={`flex flex-1 flex-col p-7 sm:p-8 ${featured ? "lg:w-1/2 lg:justify-center lg:p-10" : ""}`}>
        <p className="eyebrow mb-2.5">Banquet Hall</p>
        <h3 className="font-serif text-2xl font-semibold text-palm-deep sm:text-[28px]">
          <Link href={`/banquets/${banquet.slug}`} className="transition-colors hover:text-gold">
            {banquet.name}
          </Link>
        </h3>
        <p className="mt-3 line-clamp-3 text-[14.5px] leading-relaxed text-mist">{banquet.description}</p>

        <div className="mt-5 flex items-center gap-2 border-y border-sand/70 py-3.5 text-[12px] uppercase tracking-[0.16em] text-palm">
          <Users className="size-4 text-gold" strokeWidth={1.5} aria-hidden />
          Capacity · {banquet.capacity}
        </div>

        <ul className="mt-5 flex flex-wrap gap-x-4 gap-y-2">
          {banquet.facilities.slice(0, 3).map((f) => (
            <li key={f} className="flex items-center gap-1.5 text-[12.5px] text-mist">
              <Check className="size-3.5 text-gold" strokeWidth={2} aria-hidden />
              {f}
            </li>
          ))}
        </ul>

        <div className="mt-7 flex flex-wrap gap-3">
          <Button href={`/banquets/${banquet.slug}`} variant="outline-dark" size="md">
            View Details
          </Button>
          <Button href={`/book?banquet=${banquet.slug}`} variant="gold" size="md" withArrow>
            Book / Enquire
          </Button>
        </div>
      </div>
    </article>
  );
}