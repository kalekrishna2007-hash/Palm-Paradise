import type { Metadata } from "next";
import Link from "next/link";
import {
  HeartHandshake, Building2, PartyPopper, Leaf, Palette, ShieldCheck, Sofa, MapPin, Sparkles,
  ArrowDown, Quote,
} from "lucide-react";
import { SITE, HOME_GALLERY } from "@/lib/site";
import { withStoreName } from "@/lib/store-name";
import { IMAGES } from "@/lib/images";
import { getStoreSettings, listActiveBanquets } from "@/lib/db";
import Button from "@/components/Button";
import SectionHeading from "@/components/SectionHeading";
import Reveal from "@/components/Reveal";
import BanquetCard from "@/components/BanquetCard";
import OccasionCard from "@/components/OccasionCard";
import GalleryGrid from "@/components/GalleryGrid";
import CtaBand from "@/components/CtaBand";
import ReviewsSection from "@/components/ReviewsSection";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getStoreSettings();
  return { description: settings.description };
}

const HIGHLIGHT_ICONS = [
  HeartHandshake, Building2, PartyPopper, Leaf, Palette, ShieldCheck, Sofa, MapPin, Sparkles,
];

export default async function HomePage() {
  const [banquets, settings] = await Promise.all([listActiveBanquets(), getStoreSettings()]);
  // The hero styles the name in two tones: first word plain, the rest italic.
  const nameParts = settings.name.trim().split(/\s+/);
  const heroName: [string, string] = [nameParts[0], nameParts.slice(1).join(" ")];
  // Business details come from Admin → Store Settings, so the structured data
  // always matches what the owner last saved.
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Hotel",
    name: settings.name,
    description: settings.description,
    address: { "@type": "PostalAddress", streetAddress: settings.address },
    telephone: settings.phone,
    email: settings.email,
    url:
      process.env.NEXT_PUBLIC_SITE_URL || "https://palmandparadise.example.com",
  };
  const occasions = SITE.occasions;

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />

      {/* ============ HERO ============ */}
      <section className="relative flex min-h-[100svh] items-center justify-center overflow-hidden">
        <img
          src={IMAGES.hero.home}
          alt={`${settings.name} hotel surrounded by palms at dusk`}
          fetchPriority="high"
          className="absolute inset-0 h-full w-full object-cover animate-hero-zoom"
        />
        <div
          className="absolute inset-0 bg-gradient-to-b from-palm-deep/70 via-palm-deep/45 to-palm-deep/80"
          aria-hidden
        />
        <div className="container-x relative flex flex-col items-center py-32 text-center">
          <p className="eyebrow mb-6 flex items-center gap-4 text-gold-light animate-fade-up" style={{ animationDelay: "100ms" }}>
            <span className="h-px w-10 bg-gold/70" aria-hidden />
            Hotel &amp; Banquet Venue
            <span className="h-px w-10 bg-gold/70" aria-hidden />
          </p>
          <h1 className="font-serif text-[40px] font-semibold leading-[1.04] text-ivory animate-fade-up min-[380px]:text-[50px] sm:text-7xl lg:text-[92px]">
            {heroName[0]}{" "}
            <span className="italic text-gold-light">{heroName[1]}</span>
          </h1>
          <p className="mt-6 font-serif text-xl italic text-ivory/90 animate-fade-up sm:text-2xl" style={{ animationDelay: "250ms" }}>
            {settings.tagline}
          </p>
          <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-ivory/75 animate-fade-up sm:text-base" style={{ animationDelay: "380ms" }}>
            A hotel and event venue with an elegant banquet hall — where weddings,
            receptions and celebrations are hosted with warmth and refined attention to detail,
            alongside a pure-vegetarian kitchen that cooks without ajinomoto or artificial colours.
          </p>
          <div className="mt-10 flex flex-col items-center gap-4 animate-fade-up sm:flex-row" style={{ animationDelay: "520ms" }}>
            <Button href="/banquets" variant="primary" size="lg" withArrow className="bg-ivory !text-palm-deep hover:bg-gold-soft">
              Explore Banquets
            </Button>
            <Button href="/contact" variant="outline-light" size="lg">
              Contact Us
            </Button>
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-7 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-3 sm:flex" aria-hidden>
          <span className="text-[10px] uppercase tracking-[0.35em] text-ivory/60">Scroll</span>
          <span className="relative block h-14 w-px overflow-hidden bg-ivory/20">
            <span className="absolute inset-0 bg-gold animate-scroll-line" />
          </span>
        </div>
      </section>

      {/* ============ WELCOME ============ */}
      <section className="container-x grid items-center gap-12 py-20 sm:py-28 lg:grid-cols-2 lg:gap-20">
        <Reveal className="relative order-2 lg:order-1">
          <div className="relative">
            <div className="absolute -left-4 -top-4 h-full w-full rounded-[4px] border border-gold/40" aria-hidden />
            <img
              src={IMAGES.hotel.room1}
              alt={`An elegantly appointed room at ${settings.name}`}
              loading="lazy"
              className="relative aspect-[4/3] w-full rounded-[4px] object-cover shadow-lg"
            />
            <figure className="absolute -bottom-8 -right-2 hidden w-52 rounded-[4px] border border-sand bg-ivory p-6 shadow-xl sm:block">
              <Quote className="size-6 text-gold" strokeWidth={1.25} aria-hidden />
              <blockquote className="mt-3 font-serif text-[15px] italic leading-snug text-palm-deep">
                “Where every celebration finds its perfect setting.”
              </blockquote>
            </figure>
          </div>
        </Reveal>
        <div className="order-1 lg:order-2">
          <SectionHeading eyebrow="Welcome" title={withStoreName(SITE.intro.heading, settings.name)} />
          <Reveal delay={120}>
            <p className="mt-6 font-serif text-xl leading-relaxed text-palm sm:text-[22px]">{withStoreName(SITE.intro.body1, settings.name)}</p>
            <p className="mt-5 text-[15px] leading-relaxed text-mist">{withStoreName(SITE.intro.body2, settings.name)}</p>
            <p className="mt-4 text-[15px] leading-relaxed text-mist">{withStoreName(SITE.intro.body3, settings.name)}</p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Button href="/about" variant="primary" withArrow>
                Discover {settings.name}
              </Button>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ============ HIGHLIGHTS ============ */}
      <section className="border-y border-sand/70 bg-cream/60">
        <div className="container-x py-20 sm:py-28">
          <SectionHeading
            eyebrow="The Experience"
            title="Hospitality, Thoughtfully Considered"
            intro={`Every detail at ${settings.name} is arranged with one aim — making you and your guests feel entirely at home.`}
            align="center"
          />
          <ul className="mt-14 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {SITE.highlights.map((h, i) => {
              const Icon = HIGHLIGHT_ICONS[i % HIGHLIGHT_ICONS.length];
              return (
                <Reveal key={h.title} delay={(i % 3) * 100} as="li" className="group">
                  <div className="flex items-start gap-5">
                    <span className="grid size-12 shrink-0 place-items-center rounded-full border border-gold/50 text-gold transition-all duration-500 group-hover:bg-palm group-hover:text-gold-light">
                      <Icon className="size-5" strokeWidth={1.25} aria-hidden />
                    </span>
                    <div>
                      <h3 className="font-serif text-xl font-semibold text-palm-deep">{h.title}</h3>
                      <p className="mt-2 text-sm leading-relaxed text-mist">{h.text}</p>
                    </div>
                  </div>
                </Reveal>
              );
            })}
          </ul>
        </div>
      </section>

      {/* ============ BANQUET PREVIEW ============ */}
      <section className="container-x py-20 sm:py-28">
        <SectionHeading
          eyebrow="Banquet Halls"
          title={`Celebrate at ${settings.name}`}
          intro="Elegant space designed for unforgettable occasions. One grand indoor ballroom — styled around the celebration you have in mind."
          align="center"
        />
        <div className="mt-14 grid gap-8 lg:gap-10">
          {banquets.map((b, i) => (
            <Reveal key={b.id} delay={i * 120}>
              <BanquetCard banquet={b} featured storeName={settings.name} />
            </Reveal>
          ))}
        </div>
      </section>

      {/* ============ OCCASIONS ============ */}
      <section className="bg-palm-deep">
        <div className="container-x py-20 sm:py-28">
          <SectionHeading
            eyebrow="Occasions"
            title="Made for Life's Milestones"
            intro="From the first engagement to golden anniversaries — our spaces adapt to the occasion you are celebrating."
            align="center"
            light
          />
          <div className="mt-14 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 lg:gap-5">
            {occasions.slice(0, 7).map((o, i) => (
              <Reveal key={o.name} delay={(i % 4) * 90} className={i === 6 ? "col-span-2 sm:col-span-1" : ""}>
                <OccasionCard name={o.name} image={o.image} storeName={settings.name} />
              </Reveal>
            ))}
            <Reveal className="hidden lg:block" delay={270}>
              <Link
                href="/contact"
                className="group flex h-full min-h-[320px] flex-col items-center justify-center gap-4 rounded-[3px] border border-ivory/15 bg-palm-dark/60 p-6 text-center transition-all duration-500 hover:border-gold/60 hover:bg-palm"
              >
                <span className="font-serif text-2xl italic text-ivory/90">Your occasion,</span>
                <span className="font-serif text-2xl italic text-gold-light">your way</span>
                <span className="mt-2 text-[11px] uppercase tracking-[0.25em] text-ivory/60 transition-colors group-hover:text-gold-light">
                  Talk to our team →
                </span>
              </Link>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ============ GALLERY PREVIEW ============ */}
      <section className="container-x py-20 sm:py-28">
        <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end">
          <SectionHeading
            eyebrow="Gallery"
            title="A Glimpse of Paradise"
            intro="Warm rooms, grand halls and candlelit evenings — a preview of the spaces that await your guests."
          />
          <Reveal delay={150} className="shrink-0">
            <Button href="/gallery" variant="outline-dark" withArrow>
              View Full Gallery
            </Button>
          </Reveal>
        </div>
        <Reveal delay={120} className="mt-12">
          <GalleryGrid
            items={HOME_GALLERY.map((i) => ({ ...i, alt: withStoreName(i.alt, settings.name) }))}
            columns={3}
          />
        </Reveal>
      </section>

      <ReviewsSection />

      <CtaBand />
    </>
  );
}