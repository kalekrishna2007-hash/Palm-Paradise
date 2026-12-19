import type { Metadata } from "next";
import { Suspense } from "react";
import { IMAGES } from "@/lib/images";
import { SITE } from "@/lib/site";
import { getStoreSettings, listActiveBanquets } from "@/lib/db";
import PageHero from "@/components/PageHero";
import BookingForm from "@/components/BookingForm";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getStoreSettings();
  return {
    title: "Book a Banquet Hall in Kopargaon",
    description: `Check banquet availability and send your booking enquiry to ${settings.name} in Kopargaon. Select your hall, date and guest count — our team confirms within a short time.`,
  };
}

export default async function BookPage() {
  const [banquets, settings] = await Promise.all([listActiveBanquets(), getStoreSettings()]);

  return (
    <>
      <PageHero
        image={IMAGES.hero.book}
        imageAlt={`A grand banquet reception table at ${settings.name}`}
        eyebrow="Book a Banquet"
        title="Plan Your Celebration"
        intro="Choose your hall and date, check availability, and send your enquiry. Our team confirms your booking personally."
      />

      <section className="container-x py-16 sm:py-20">
        <Suspense fallback={<div className="py-20 text-center text-sm text-mist">Loading enquiry form…</div>}>
          <BookingForm banquets={banquets} eventTypes={SITE.eventTypes} storeName={settings.name} />
        </Suspense>
      </section>
    </>
  );
}