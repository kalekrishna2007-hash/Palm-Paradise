import type { Metadata } from "next";
import { IMAGES } from "@/lib/images";
import { SITE } from "@/lib/site";
import { getStoreSettings } from "@/lib/db";
import { withStoreName } from "@/lib/store-name";
import PageHero from "@/components/PageHero";
import GalleryFilters from "@/components/GalleryFilters";
import CtaBand from "@/components/CtaBand";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getStoreSettings();
  return {
    title: "Gallery — Hotel, Restaurant & Banquet Hall in Kopargaon",
    description: `A photographic tour of ${settings.name} in Kopargaon — hotel rooms, the banquet hall, dining, events and ambience.`,
  };
}

export default async function GalleryPage() {
  const settings = await getStoreSettings();
  // Alt text in SITE.gallery names the store, so it is rewritten with the
  // current name rather than a copy left pointing at the old one.
  const categories = Object.entries(SITE.gallery).map(([name, items]) => ({
    name,
    items: items.map((item) => ({ ...item, alt: withStoreName(item.alt, settings.name) })),
  }));
  const allItems = categories.flatMap((c) => c.items);

  return (
    <>
      <PageHero
        image={IMAGES.hero.gallery}
        imageAlt={`Warm evening lighting at a ${settings.name} celebration`}
        eyebrow="Gallery"
        title="A Visual Tour of Paradise"
        intro="Rooms, halls, tables and golden hours — browse the spaces where your celebration will live."
      />

      <section className="container-x py-16 sm:py-20">
        <GalleryFilters categories={categories} allItems={allItems} />
      </section>

      <CtaBand />
    </>
  );
}
