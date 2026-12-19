import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Users, Check, Sparkles } from "lucide-react";
import { getBanquetBySlug, getStoreSettings, listActiveBanquets, BANQUET_DESCRIPTION_PLACEHOLDER } from "@/lib/db";
import Button from "@/components/Button";
import Reveal from "@/components/Reveal";
import GalleryGrid from "@/components/GalleryGrid";
import CtaBand from "@/components/CtaBand";
import type { BanquetImage } from "@/lib/types";

export const dynamicParams = true;

export async function generateStaticParams() {
  return (await listActiveBanquets()).map((b) => ({ slug: b.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const banquet = await getBanquetBySlug(slug);
  if (!banquet) return {};
  const settings = await getStoreSettings();
  return {
    title: `${banquet.name} — Banquet Hall in Kopargaon`,
    // A hall still awaiting its final copy must not put the internal
    // placeholder note into a search snippet.
    description:
      banquet.description === BANQUET_DESCRIPTION_PLACEHOLDER
        ? `${banquet.name} at ${settings.name} — an elegant banquet hall for weddings, receptions and corporate events in Kopargaon.`
        : banquet.description.slice(0, 160),
    alternates: { canonical: `/banquets/${banquet.slug}` },
  };
}

export default async function BanquetDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const banquet = await getBanquetBySlug(slug);
  if (!banquet) notFound();

  const gallery: BanquetImage[] = banquet.images.map((src, i) => ({
    src,
    alt: `${banquet.name} — photograph ${i + 1}`,
    ratio: i % 2 === 0 ? "4/3" : "3/4",
  }));

  return (
    <>
      {/* Hero */}
      <section className="relative flex min-h-[70vh] items-end overflow-hidden pt-[76px]">
        <img src={banquet.images[0]} alt={banquet.name} fetchPriority="high" className="absolute inset-0 h-full w-full object-cover animate-hero-zoom" />
        <div className="absolute inset-0 bg-gradient-to-t from-palm-deep/90 via-palm-deep/40 to-palm-deep/20" aria-hidden />
        <div className="container-x relative pb-14 pt-24">
          <p className="eyebrow mb-4 flex items-center gap-3 animate-fade-up text-gold-light" style={{ animationDelay: "120ms" }}>
            <span className="h-px w-10 bg-gold/70" aria-hidden />
            Banquet Hall
          </p>
          <h1 className="display-light max-w-3xl animate-fade-up" style={{ animationDelay: "240ms" }}>
            {banquet.name}
          </h1>
          <p className="mt-6 max-w-2xl text-[15px] leading-relaxed text-ivory/85 animate-fade-up sm:text-base" style={{ animationDelay: "360ms" }}>
            {banquet.description}
          </p>
          <div className="mt-8 flex flex-wrap gap-4 animate-fade-up" style={{ animationDelay: "480ms" }}>
            <Button href={`/book?banquet=${banquet.slug}`} variant="gold" size="lg" withArrow>
              Check Availability &amp; Book
            </Button>
            <Button href={`/book?banquet=${banquet.slug}`} variant="outline-light" size="lg">
              Book / Enquire
            </Button>
          </div>
        </div>
      </section>

      {/* Capacity + key info */}
      <section className="border-b border-sand/70 bg-ivory">
        <div className="container-x grid gap-px overflow-hidden sm:grid-cols-3">
          {[
            { label: "Capacity", value: banquet.capacity, note: "Seated / reception — confirm with our team" },
            { label: "Best For", value: banquet.suitable_events.slice(0, 3).join(" · "), note: "and more — ask us" },
            { label: "Seating", value: banquet.seating.join(" · "), note: "layouts arranged with your event" },
          ].map((item) => (
            <div key={item.label} className="bg-cream/50 px-6 py-8 text-center sm:py-10">
              <p className="eyebrow mb-3">{item.label}</p>
              <p className="font-serif text-xl font-semibold leading-snug text-palm-deep sm:text-2xl">{item.value}</p>
              <p className="mt-2 text-xs italic text-mist">{item.note}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Facilities + suitable events */}
      <section className="container-x grid gap-14 py-20 sm:py-24 lg:grid-cols-2 lg:gap-20">
        <Reveal>
          <p className="eyebrow mb-4 flex items-center gap-3">
            <span className="h-px w-8 bg-gold/60" aria-hidden />
            Facilities
          </p>
          <h2 className="display text-[28px] sm:text-4xl">Everything Your Event Needs</h2>
          <ul className="mt-8 grid gap-4 sm:grid-cols-2">
            {banquet.facilities.map((f) => (
              <li key={f} className="flex items-center gap-3 border-b border-sand/70 pb-3 text-[14.5px] text-ink">
                <Check className="size-4 shrink-0 text-gold" strokeWidth={2} aria-hidden />
                {f}
              </li>
            ))}
          </ul>
        </Reveal>
        <Reveal delay={120}>
          <p className="eyebrow mb-4 flex items-center gap-3">
            <span className="h-px w-8 bg-gold/60" aria-hidden />
            Suitable Events
          </p>
          <h2 className="display text-[28px] sm:text-4xl">Made for These Occasions</h2>
          <div className="mt-8 flex flex-wrap gap-3">
            {banquet.suitable_events.map((e) => (
              <span key={e} className="inline-flex items-center gap-2 rounded-full border border-gold/45 bg-gold-soft/25 px-5 py-2.5 text-[12.5px] font-medium uppercase tracking-[0.14em] text-palm">
                <Sparkles className="size-3.5 text-gold" strokeWidth={1.75} aria-hidden />
                {e}
              </span>
            ))}
          </div>
          <div className="mt-10 flex items-center gap-4 rounded-[4px] border border-sand bg-cream/60 p-6">
            <Users className="size-8 shrink-0 text-gold" strokeWidth={1.25} aria-hidden />
            <p className="text-sm leading-relaxed text-mist">
              Not sure this is the right fit? Our team will happily advise on which hall
              suits your guest count and vision — just call us or send an enquiry with
              your expected number of guests.
            </p>
          </div>
        </Reveal>
      </section>

      {/* Gallery */}
      <section className="border-t border-sand/70 bg-cream/50">
        <div className="container-x py-20 sm:py-24">
          <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end">
            <div>
              <p className="eyebrow mb-4">Gallery</p>
              <h2 className="display">Inside {banquet.name}</h2>
            </div>
            <Button href={`/book?banquet=${banquet.slug}`} variant="outline-dark" withArrow>
              Book This Hall
            </Button>
          </div>
          <div className="mt-12">
            <GalleryGrid items={gallery} columns={3} />
          </div>
        </div>
      </section>

      <CtaBand
        title={`Reserve ${banquet.name}`}
        text="Check your date's availability now — your enquiry takes less than two minutes."
        primaryHref={`/book?banquet=${banquet.slug}`}
        primaryLabel="Check Availability"
      />
    </>
  );
}