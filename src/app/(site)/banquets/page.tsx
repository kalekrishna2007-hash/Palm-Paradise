import type { Metadata } from "next";
import { IMAGES } from "@/lib/images";
import { getStoreSettings, listActiveBanquets } from "@/lib/db";
import PageHero from "@/components/PageHero";
import SectionHeading from "@/components/SectionHeading";
import Reveal from "@/components/Reveal";
import BanquetCard from "@/components/BanquetCard";
import CtaBand from "@/components/CtaBand";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getStoreSettings();
  return {
    title: "Banquet Hall in Kopargaon",
    description: `One elegant banquet hall at ${settings.name} in Kopargaon — a grand indoor ballroom for weddings, receptions and corporate events, with live date availability and instant enquiries.`,
  };
}

const STEPS = [
  {
    n: "01",
    t: "Explore the Hall",
    d: "Review the hall's capacity, facilities and photography below.",
  },
  {
    n: "02",
    t: "Check Your Date",
    d: "Pick a date and see instantly whether your hall is available.",
  },
  {
    n: "03",
    t: "Send an Enquiry",
    d: "Share your guest count and requirements — it takes two minutes.",
  },
  {
    n: "04",
    t: "We Confirm Together",
    d: "Our team reviews your request, confirms availability and finalises your booking.",
  },
];

export default async function BanquetsPage() {
  const [banquets, settings] = await Promise.all([listActiveBanquets(), getStoreSettings()]);

  return (
    <>
      <PageHero
        image={IMAGES.hero.banquets}
        imageAlt={`An elegantly decorated banquet reception at ${settings.name}`}
        eyebrow="Banquet Halls"
        title="One Hall, Endless Celebrations"
        intro="A grand indoor ballroom styled around your occasion — weddings, receptions, engagements and corporate events alike."
      />

      <section className="container-x py-20 sm:py-28">
        <div className="grid gap-8 lg:gap-10">
          {banquets.map((b, i) => (
            <Reveal key={b.id} delay={i * 120}>
              <BanquetCard banquet={b} featured storeName={settings.name} />
            </Reveal>
          ))}
        </div>
      </section>

      {/* How booking works */}
      <section className="border-y border-sand/70 bg-cream/60">
        <div className="container-x py-20 sm:py-24">
          <SectionHeading
            eyebrow="How It Works"
            title="From Enquiry to Celebration"
            intro={`Booking a banquet at ${settings.name} is simple — no accounts, no deposits on the website, just a conversation.`}
            align="center"
          />
          <ol className="mt-14 grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((s, i) => (
              <Reveal key={s.n} delay={i * 110} as="li" className="relative">
                <span className="font-serif text-5xl italic text-gold/70">{s.n}</span>
                <h3 className="mt-4 font-serif text-xl font-semibold text-palm-deep">{s.t}</h3>
                <p className="mt-2 text-sm leading-relaxed text-mist">{s.d}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      <CtaBand
        title="Your Date Is Waiting"
        text="Check availability for your preferred hall and date — our team replies promptly."
        primaryHref="/book"
        primaryLabel="Check Availability"
      />
    </>
  );
}