import { Star, Quote } from "lucide-react";
import { SITE } from "@/lib/site";
import { getStoreSettings, listApprovedReviews } from "@/lib/db";
import SectionHeading from "@/components/SectionHeading";
import Reveal from "@/components/Reveal";
import ReviewForm from "./ReviewForm";

function Stars({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-1" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          className={`size-4 ${n <= rating ? "fill-gold text-gold" : "fill-transparent text-sand-dark"}`}
          strokeWidth={1.5}
          aria-hidden
        />
      ))}
    </div>
  );
}

export default async function ReviewsSection() {
  const [reviews, settings] = await Promise.all([listApprovedReviews(9), getStoreSettings()]);

  return (
    <section className="border-y border-sand/70 bg-cream/60">
      <div className="container-x py-20 sm:py-28">
        <SectionHeading
          eyebrow="Guest Reviews"
          title="Kind Words from Our Guests"
          intro="Real experiences shared by the people who celebrated with us — from weddings to corporate evenings."
          align="center"
        />

        {reviews.length === 0 ? (
          <Reveal className="mt-14">
            <div className="rounded-[4px] border border-sand bg-white px-6 py-14 text-center shadow-sm">
              <Quote className="mx-auto size-8 text-gold" strokeWidth={1.25} aria-hidden />
              <p className="mx-auto mt-4 max-w-md font-serif text-xl italic leading-relaxed text-palm-deep">
                Reviews from our guests will appear here — be the first to share your experience.
              </p>
            </div>
          </Reveal>
        ) : (
          <ul className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {reviews.map((r, i) => (
              <Reveal key={r.id} delay={(i % 3) * 100} as="li" className="h-full">
                <figure className="flex h-full flex-col rounded-[4px] border border-sand bg-white p-7 shadow-sm transition-shadow duration-300 hover:shadow-md">
                  <Stars rating={r.rating} />
                  <blockquote className="mt-4 flex-1 text-[14.5px] leading-relaxed text-ink">
                    “{r.comment}”
                  </blockquote>
                  <figcaption className="mt-6 flex items-center gap-3 border-t border-sand/70 pt-5">
                    <span className="grid size-10 shrink-0 place-items-center rounded-full border border-gold/40 bg-gold-soft/25 font-serif text-sm italic text-palm">
                      {r.customer_name.split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase()}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-[14px] font-semibold text-palm-deep">{r.customer_name}</p>
                      <p className="truncate text-xs text-mist">{r.event_type || "Guest"}</p>
                    </div>
                  </figcaption>
                </figure>
              </Reveal>
            ))}
          </ul>
        )}

        {/* Share your experience */}
        <Reveal delay={120} className="mt-16">
          <div className="overflow-hidden rounded-[4px] border border-sand bg-white shadow-sm">
            <div className="border-b border-sand/70 bg-palm-deep px-7 py-6 sm:px-10">
              <h3 className="font-serif text-2xl font-semibold text-ivory">Share Your Experience</h3>
              <p className="mt-1.5 text-sm text-ivory/70">
                Celebrated with us recently? We&apos;d love to hear about it.
              </p>
            </div>
            <div className="px-7 py-8 sm:px-10">
              <ReviewForm eventTypes={SITE.eventTypes} storeName={settings.name} />
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}