import type { Metadata } from "next";
import { Phone, Mail, MapPin, MessageCircle, Clock, Navigation } from "lucide-react";
import { IMAGES } from "@/lib/images";
import { getStoreSettings } from "@/lib/db";
import PageHero from "@/components/PageHero";
import SectionHeading from "@/components/SectionHeading";
import Reveal from "@/components/Reveal";
import Button from "@/components/Button";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getStoreSettings();
  return {
    title: "Contact Us — Hotel & Restaurant in Kopargaon",
    description: `Contact ${settings.name} in Kopargaon — call, write or visit to plan a meal, a stay, a wedding or an event. We reply to every enquiry.`,
    alternates: { canonical: "/contact" },
  };
}

export default async function ContactPage() {
  const settings = await getStoreSettings();
  const contact = {
    phone: settings.phone,
    email: settings.email,
    address: settings.address,
    hours: settings.hours,
    whatsapp: settings.whatsapp,
    mapEmbedUrl: settings.mapUrl,
  };
  const phoneHref = `tel:${contact.phone.replace(/\s/g, "")}`;
  const whatsappHref = contact.whatsapp ? `https://wa.me/${contact.whatsapp.replace(/\D/g, "")}` : "";
  const directionsHref = contact.mapEmbedUrl || "";

  return (
    <>
      <PageHero
        image={IMAGES.hero.contact}
        imageAlt={`Elegant dining table setting at ${settings.name}`}
        eyebrow="Contact"
        title="We Would Love to Hear From You"
        intro="Questions about a stay, a wedding or a corporate event? Reach out — our team responds to every enquiry."
      />

      <section className="container-x py-20 sm:py-24">
        <div className="grid gap-12 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
          {/* Info */}
          <div>
            <SectionHeading
              eyebrow="Get in Touch"
              title={`Talk to the ${settings.name} Team`}
              intro="The fastest way to check a date or plan an event is a phone call or a message — we are happy to help either way."
            />
            <ul className="mt-10 space-y-6">
              <Reveal as="li">
                <a href={phoneHref} className="group flex items-start gap-5 rounded-[4px] border border-sand bg-white p-5 transition-all duration-300 hover:border-gold/60 hover:shadow-md">
                  <span className="grid size-12 shrink-0 place-items-center rounded-full border border-gold/50 text-gold transition-colors duration-300 group-hover:bg-palm group-hover:text-gold-light">
                    <Phone className="size-5" strokeWidth={1.25} aria-hidden />
                  </span>
                  <span>
                    <span className="block text-[11px] uppercase tracking-[0.22em] text-mist">Phone</span>
                    <span className="mt-1 block font-serif text-xl font-semibold text-palm-deep">{contact.phone}</span>
                  </span>
                </a>
              </Reveal>
              <Reveal as="li" delay={80}>
                <a href={`mailto:${contact.email}`} className="group flex items-start gap-5 rounded-[4px] border border-sand bg-white p-5 transition-all duration-300 hover:border-gold/60 hover:shadow-md">
                  <span className="grid size-12 shrink-0 place-items-center rounded-full border border-gold/50 text-gold transition-colors duration-300 group-hover:bg-palm group-hover:text-gold-light">
                    <Mail className="size-5" strokeWidth={1.25} aria-hidden />
                  </span>
                  <span>
                    <span className="block text-[11px] uppercase tracking-[0.22em] text-mist">Email</span>
                    <span className="mt-1 block font-serif text-xl font-semibold text-palm-deep">{contact.email}</span>
                  </span>
                </a>
              </Reveal>
              <Reveal as="li" delay={160}>
                <div className="flex items-start gap-5 rounded-[4px] border border-sand bg-white p-5">
                  <span className="grid size-12 shrink-0 place-items-center rounded-full border border-gold/50 text-gold">
                    <MapPin className="size-5" strokeWidth={1.25} aria-hidden />
                  </span>
                  <span>
                    <span className="block text-[11px] uppercase tracking-[0.22em] text-mist">Address</span>
                    <span className="mt-1 block font-serif text-xl font-semibold leading-snug text-palm-deep">{contact.address}</span>
                  </span>
                </div>
              </Reveal>
              {contact.hours && (
                <Reveal as="li" delay={240}>
                  <div className="flex items-start gap-5 rounded-[4px] border border-sand bg-white p-5">
                    <span className="grid size-12 shrink-0 place-items-center rounded-full border border-gold/50 text-gold">
                      <Clock className="size-5" strokeWidth={1.25} aria-hidden />
                    </span>
                    <span>
                      <span className="block text-[11px] uppercase tracking-[0.22em] text-mist">Hours</span>
                      <span className="mt-1 block font-serif text-xl font-semibold text-palm-deep">{contact.hours}</span>
                    </span>
                  </div>
                </Reveal>
              )}
            </ul>

            <Reveal delay={200} className="mt-9">
              <div className="flex flex-wrap gap-3">
                <Button href={phoneHref} variant="primary" withArrow>
                  Call Us
                </Button>
                {whatsappHref ? (
                  <Button href={whatsappHref} variant="outline-dark" target="_blank">
                    <MessageCircle className="size-4" strokeWidth={1.75} aria-hidden />
                    WhatsApp Us
                  </Button>
                ) : (
                  <Button variant="outline-dark" disabled ariaLabel="WhatsApp will be available once the hotel number is added">
                    <MessageCircle className="size-4" strokeWidth={1.75} aria-hidden />
                    WhatsApp Us
                  </Button>
                )}
                {directionsHref ? (
                  <Button href={directionsHref} variant="gold" target="_blank">
                    <Navigation className="size-4" strokeWidth={1.75} aria-hidden />
                    Get Directions
                  </Button>
                ) : (
                  <Button variant="gold" disabled ariaLabel="Directions will be available once the map is configured">
                    <Navigation className="size-4" strokeWidth={1.75} aria-hidden />
                    Get Directions
                  </Button>
                )}
              </div>
              {!whatsappHref && (
                <p className="mt-3 text-xs italic text-mist">
                  Add a WhatsApp number in <code className="rounded bg-cream px-1.5 py-0.5">Admin → Store Settings</code> to
                  show the WhatsApp button.
                </p>
              )}
            </Reveal>
          </div>

          {/* Map */}
          <Reveal delay={120} className="flex flex-col">
            <div className="flex-1 overflow-hidden rounded-[4px] border border-sand bg-cream/60 shadow-sm">
              {contact.mapEmbedUrl ? (
                <iframe
                  src={contact.mapEmbedUrl}
                  title={`${settings.name} location map`}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  allowFullScreen
                  className="h-full min-h-[420px] w-full border-0"
                />
              ) : (
                <div className="flex h-full min-h-[420px] flex-col items-center justify-center gap-4 p-10 text-center">
                  <MapPin className="size-10 text-gold" strokeWidth={1.25} aria-hidden />
                  <p className="font-serif text-xl italic text-palm-deep">Map coming soon</p>
                  <p className="max-w-sm text-sm leading-relaxed text-mist">
                    Add a map embed link in{" "}
                    <code className="rounded bg-white px-1.5 py-0.5">Admin → Store Settings</code> to show the map.
                  </p>
                </div>
              )}
            </div>
            <p className="mt-4 text-center text-xs uppercase tracking-[0.22em] text-mist">
              {contact.address}
            </p>
          </Reveal>
        </div>
      </section>
    </>
  );
}