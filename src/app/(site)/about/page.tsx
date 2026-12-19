import type { Metadata } from "next";
import { Leaf, Palette, ShieldCheck } from "lucide-react";
import { IMAGES } from "@/lib/images";
import { SITE } from "@/lib/site";
import { getStoreSettings } from "@/lib/db";
import { withStoreName } from "@/lib/store-name";
import PageHero from "@/components/PageHero";
import SectionHeading from "@/components/SectionHeading";
import Reveal from "@/components/Reveal";
import Button from "@/components/Button";
import CtaBand from "@/components/CtaBand";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getStoreSettings();
  return {
    title: "About Us — Hotel & Pure Veg Restaurant in Kopargaon",
    description: `The story of ${settings.name} — a hotel, banquet venue and pure-vegetarian restaurant in Kopargaon, built around warm hospitality, hygienic food free of ajinomoto and artificial colours, and beautiful celebrations.`,
  };
}

export default async function AboutPage() {
  const settings = await getStoreSettings();

  return (
    <>
      <PageHero
        image={IMAGES.hero.about}
        imageAlt={`The palm-fringed grounds of ${settings.name}`}
        eyebrow="Our Story"
        title="A Place That Feels Like More Than a Venue"
        intro={`Hospitality at ${settings.name} is personal — every stay, every event, every guest, looked after with care.`}
      />

      {/* Story */}
      <section className="container-x grid items-center gap-12 py-20 sm:py-28 lg:grid-cols-2 lg:gap-20">
        <Reveal>
          <SectionHeading
            eyebrow={`Welcome to ${settings.name}`}
            title={withStoreName(SITE.intro.heading, settings.name)}
          />
          <p className="mt-6 font-serif text-xl leading-relaxed text-palm sm:text-[22px]">
            {withStoreName(SITE.intro.body1, settings.name)}
          </p>
          <p className="mt-5 text-[15px] leading-relaxed text-mist">{withStoreName(SITE.intro.body2, settings.name)}</p>
          <p className="mt-4 text-[15px] leading-relaxed text-mist">{withStoreName(SITE.intro.body3, settings.name)}</p>
          <p className="mt-6 border-l-2 border-gold pl-5 text-[14px] italic leading-relaxed text-mist">
            Family-friendly at heart, {settings.name} pairs a pure-vegetarian kitchen —
            no ajinomoto, no artificial colours, hygienically prepared — with an elegant
            celebration space, so a meal, a wedding and everything in between can all
            happen under one roof.
          </p>
        </Reveal>
        <div className="grid grid-cols-2 gap-4 sm:gap-5">
          <Reveal delay={100} className="mt-10">
            <img src={IMAGES.hotel.resort3} alt={`The ${settings.name} pool and lounge`} loading="lazy" className="aspect-[3/4] w-full rounded-[4px] object-cover shadow-md" />
          </Reveal>
          <Reveal delay={220}>
            <img src={IMAGES.hotel.room2} alt={`A suite at ${settings.name}`} loading="lazy" className="aspect-[3/4] w-full rounded-[4px] object-cover shadow-md" />
          </Reveal>
        </div>
      </section>

      {/* Kitchen promise */}
      <section className="border-y border-sand/70 bg-cream/60">
        <div className="container-x py-20 sm:py-28">
          <SectionHeading
            eyebrow="Our Kitchen"
            title="Pure Vegetarian. Nothing Hidden."
            intro={`The restaurant at ${settings.name} cooks the way a home kitchen should — honest ingredients, careful preparation and nothing artificial.`}
            align="center"
          />
          <div className="mt-14 grid gap-10 sm:grid-cols-3">
            {[
              {
                Icon: Leaf,
                t: "No Ajinomoto",
                d: "We cook without ajinomoto (MSG). The flavour comes from fresh ingredients and proper cooking — never from additives.",
              },
              {
                Icon: Palette,
                t: "No Artificial Colours",
                d: "No artificial colours in our food or sweets — everything looks the way nature intended.",
              },
              {
                Icon: ShieldCheck,
                t: "Hygienic by Habit",
                d: "A clean kitchen, fresh preparations and careful handling — hygiene is how we have always cooked.",
              },
            ].map(({ Icon, t, d }, i) => (
              <Reveal key={t} delay={i * 120} className="text-center">
                <span className="mx-auto grid size-14 place-items-center rounded-full border border-gold/50 text-gold">
                  <Icon className="size-6" strokeWidth={1.25} aria-hidden />
                </span>
                <h3 className="mt-5 font-serif text-2xl font-semibold text-palm-deep">{t}</h3>
                <p className="mx-auto mt-3 max-w-xs text-sm leading-relaxed text-mist">{d}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Philosophy */}
      <section className="border-y border-sand/70 bg-palm-deep">
        <div className="container-x py-20 sm:py-28">
          <SectionHeading
            eyebrow="Our Philosophy"
            title="Hospitality Is a Warmth You Can Feel"
            intro="We believe a venue should feel like an embrace — considered, unhurried and quietly luxurious."
            align="center"
            light
          />
          <div className="mt-14 grid gap-10 sm:grid-cols-3">
            {[
              {
                n: "01",
                t: "Genuine Warmth",
                d: "Guests are greeted like family from the moment they arrive — the same warmth you would expect at home.",
              },
              {
                n: "02",
                t: "Meticulous Detail",
                d: "From table settings to lighting, the small things are looked after so celebrations flow effortlessly.",
              },
              {
                n: "03",
                t: "Celebration First",
                d: "Every event is treated as the once-in-a-lifetime moment it is for the people hosting it.",
              },
            ].map((item, i) => (
              <Reveal key={item.n} delay={i * 120} className="text-center">
                <p className="font-serif text-4xl italic text-gold">{item.n}</p>
                <h3 className="mt-4 font-serif text-2xl font-semibold text-ivory">{item.t}</h3>
                <p className="mx-auto mt-3 max-w-xs text-sm leading-relaxed text-ivory/65">{item.d}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Ambience + Location */}
      <section className="container-x grid items-center gap-12 py-20 sm:py-28 lg:grid-cols-2 lg:gap-20">
        <div className="order-2 space-y-5 lg:order-1">
          <Reveal>
            <img src={IMAGES.banquets.outdoor2} alt={`The open-air venue grounds at ${settings.name}`} loading="lazy" className="aspect-[16/10] w-full rounded-[4px] object-cover shadow-md" />
          </Reveal>
          <Reveal delay={140}>
            <img src={IMAGES.dining.restaurant2} alt={`Dining at ${settings.name}`} loading="lazy" className="aspect-[16/10] w-full rounded-[4px] object-cover shadow-md" />
          </Reveal>
        </div>
        <div className="order-1 lg:order-2">
          <SectionHeading eyebrow="Ambience & Location" title="Tranquil Surroundings, Thoughtful Spaces" />
          <Reveal delay={100}>
            <p className="mt-6 text-[15px] leading-relaxed text-mist">
              {settings.name} pairs serene, palm-shaded surroundings with carefully
              appointed indoor and outdoor spaces — an ambience that lets conversations
              breathe and celebrations unfold at their own pace.
            </p>
            <p className="mt-4 text-[15px] leading-relaxed text-mist">
              You&apos;ll find us on Nagar Manmad Road near Takali Fhata in Kopargaon,
              minutes from the highway interchange — straightforward to reach by car,
              with parking on site for you and your guests.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Button href="/contact" variant="primary" withArrow>
                Find Us
              </Button>
              <Button href="/gallery" variant="outline-dark">
                See the Ambience
              </Button>
            </div>
          </Reveal>
        </div>
      </section>

      <CtaBand
        title="Come and See It for Yourself"
        text={`Visit ${settings.name}, walk the grounds, and picture your celebration here.`}
        primaryHref="/book"
        primaryLabel="Enquire About a Date"
      />
    </>
  );
}