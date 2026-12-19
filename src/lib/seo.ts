/**
 * Search-engine helpers for the public site.
 *
 * All business facts come from Store Settings, so an edit in the admin is
 * reflected in the structured data and sitemap too.
 */

import type { StoreSettings } from "./types";

/** Public origin, without a trailing slash. Falls back to the placeholder
 *  origin used by metadataBase when NEXT_PUBLIC_SITE_URL is not set. */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://palmandparadise.example.com"
).replace(/\/+$/, "");

/** Locality the business serves — the venue is in Kopargaon, Maharashtra. */
const LOCALITY = {
  locality: "Kopargaon",
  region: "Maharashtra",
  postalCode: "423601",
  country: "IN",
};

function to24h(hour: string, minute: string | undefined, meridiem: string): string {
  let h = Number(hour) % 12;
  if (meridiem.toLowerCase() === "pm") h += 12;
  return `${String(h).padStart(2, "0")}:${minute ?? "00"}`;
}

/** Reads "8:00 AM – 11:30 PM" out of the free-text hours setting. Returns null
 *  when the text does not contain a recognisable opening and closing time. */
function parseHours(hours: string): { opens: string; closes: string } | null {
  const m = hours.match(
    /(\d{1,2})(?::(\d{2}))?\s*(am|pm)[^0-9]*?(\d{1,2})(?::(\d{2}))?\s*(am|pm)/i
  );
  if (!m) return null;
  return {
    opens: to24h(m[1], m[2], m[3]),
    closes: to24h(m[4], m[5], m[6]),
  };
}

/** "Near Takali Fhata, Nagar Manmad Road, Kalika Nagar, Kopargaon, Maharashtra 423601"
 *  → street part, so the structured address carries the locality separately. */
function streetPart(address: string): string {
  return (
    address
      .replace(
        new RegExp(
          `,?\\s*${LOCALITY.locality}\\s*,?\\s*${LOCALITY.region}\\s*\\d{6}\\s*$`,
          "i"
        ),
        ""
      )
      .trim() || address
  );
}

/**
 * JSON-LD graph for the home page: a Hotel and a Restaurant that share one
 * address and phone number. Google uses this for business knowledge and local
 * results, together with the Google Business Profile (which is the main driver
 * for searches such as "best restaurants in Kopargaon").
 */
export function buildLocalBusinessJsonLd(s: StoreSettings) {
  const url = SITE_URL;
  const image = `${url}/images/pp-entrance-fountain.jpg`;
  const postalCode = s.address.match(/\b(\d{6})\b/)?.[1] ?? LOCALITY.postalCode;
  const address = {
    "@type": "PostalAddress",
    streetAddress: streetPart(s.address),
    addressLocality: LOCALITY.locality,
    addressRegion: LOCALITY.region,
    postalCode,
    addressCountry: LOCALITY.country,
  };
  const hours = parseHours(s.hours);
  const openingHours = hours
    ? {
        openingHoursSpecification: [
          {
            "@type": "OpeningHoursSpecification",
            dayOfWeek: [
              "Monday",
              "Tuesday",
              "Wednesday",
              "Thursday",
              "Friday",
              "Saturday",
              "Sunday",
            ],
            opens: hours.opens,
            closes: hours.closes,
          },
        ],
      }
    : {};

  const hotelId = `${url}/#hotel`;
  const restaurantId = `${url}/#restaurant`;

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Hotel",
        "@id": hotelId,
        name: s.name,
        description: s.description,
        url,
        telephone: s.phone,
        email: s.email,
        image: [image],
        address,
        areaServed: LOCALITY.locality,
        ...openingHours,
      },
      {
        "@type": "Restaurant",
        "@id": restaurantId,
        name: `${s.name} Restaurant`,
        description: `${s.name} is a pure-vegetarian family restaurant in ${LOCALITY.locality}. The kitchen uses no ajinomoto (MSG) and no artificial colours, and prepares food hygienically.`,
        url,
        telephone: s.phone,
        email: s.email,
        image: [image],
        servesCuisine: ["Indian", "Pure Vegetarian"],
        address,
        areaServed: LOCALITY.locality,
        containedInPlace: { "@id": hotelId },
        ...openingHours,
      },
    ],
  };
}
