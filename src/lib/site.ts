/**
 * ============================================================
 * PALM PARADISE — SITE CONTENT
 * ============================================================
 * All editorial copy lives here so the client's team can edit
 * text without touching components.
 *
 * ⚠️ PLACEHOLDER POLICY
 * Anything marked `PLACEHOLDER — replace` has NOT been provided
 * by the client yet. Replace it with real information before
 * launch. Nothing on the site invents awards, years of
 * operation, ratings, prices or guest claims.
 * ============================================================
 */

import { IMAGES } from "./images";
import type { BanquetImage } from "./types";

export const SITE = {
  name: "Palm Paradise",
  legalName: "Palm Paradise Hotel & Banquet Venue",
  tagline: "Where Every Celebration Finds Its Perfect Setting",
  description:
    "Palm Paradise is a hotel, banquet venue and pure-vegetarian restaurant — an elegant hall for weddings and celebrations, with hygienic food free of ajinomoto and artificial colours.",
  // PLACEHOLDER — replace with the real hotel introduction.
  intro: {
    heading: "Welcome to Palm Paradise",
    body1:
      "Set in a tranquil setting of swaying palms and warm hospitality, Palm Paradise is a hotel and event venue crafted around one simple idea — every guest deserves to feel celebrated.",
    body2:
      "From intimate gatherings to grand celebrations, our banquet hall, attentive service and serene ambience come together to create occasions that linger long after the last guest leaves.",
    // PLACEHOLDER — replace with actual details when provided by the client.
    body3:
      "Whether you are planning a wedding, a corporate gathering or a private celebration, our team is here to help you host it beautifully.",
  },
  // Contact details per the JustDial business listing (verified 2026-10-08).
  contact: {
    address:
      "Near Takali Fhata, Nagar Manmad Road, Kalika Nagar, Kopargaon, Maharashtra 423601",
    phone: "+91 890425 9264",
    email: "hello@palmandparadise.com",
    whatsapp: "+91 890425 9264",
    mapEmbedUrl:
      "https://maps.google.com/maps?q=Palm%20Paradise%2C%20Kalika%20Nagar%2C%20Kopargaon%2C%20Maharashtra%20423601&hl=en&z=16&output=embed",
    hours: "Open daily · 8:00 AM – 11:30 PM",
  },
  social: {
    // PLACEHOLDER — add real profile URLs. Empty entries are hidden.
    instagram: "",
    facebook: "",
    youtube: "",
    twitter: "",
  },
  highlights: [
    {
      title: "Premium Hospitality",
      text: "Family-friendly vegetarian hospitality — all-you-can-eat dining, outdoor seating and a private dining room, open every day from 8 AM to 11:30 PM.",
    },
    {
      title: "One Elegant Banquet Hall",
      text: "A grand indoor ballroom for weddings, receptions, engagements and corporate gatherings — styled around your occasion.",
    },
    {
      title: "Event Celebrations",
      text: "Weddings, receptions, engagements, birthdays and corporate gatherings — all welcome.",
    },
    {
      title: "No Ajinomoto",
      text: "Our kitchen cooks without ajinomoto (MSG) — honest flavour from fresh ingredients, never from additives.",
    },
    {
      title: "No Artificial Colours",
      text: "Nothing artificial in our food — no added colours, so what you eat looks the way nature intended.",
    },
    {
      title: "Hygienic Kitchen",
      text: "A spotless kitchen and dining area, fresh preparations and careful handling at every step.",
    },
    {
      title: "Comfortable Ambience",
      text: "Serene, palm-shaded surroundings designed to put you and your guests at ease.",
    },
    {
      title: "Convenient Location",
      text: "On Nagar Manmad Road near Takali Fhata, Kopargaon — easy to reach by road with parking on site.",
    },
    {
      title: "Professional Service",
      text: "A dedicated events team to plan, coordinate and host your occasion end to end.",
    },
  ],
  /** Occasions shown on the home page — curated image cards. */
  occasions: [
    { name: "Weddings", image: IMAGES.occasions.weddings },
    { name: "Receptions", image: IMAGES.occasions.receptions },
    { name: "Engagements", image: IMAGES.occasions.engagements },
    { name: "Birthdays", image: IMAGES.occasions.birthdays },
    { name: "Anniversaries", image: IMAGES.occasions.anniversaries },
    { name: "Corporate Events", image: IMAGES.occasions.corporate },
    { name: "Private Celebrations", image: IMAGES.occasions.celebrations },
  ],
  /** Options in the booking form's event-type select. */
  eventTypes: [
    "Wedding",
    "Reception",
    "Engagement",
    "Birthday",
    "Anniversary",
    "Corporate Event",
    "Private Celebration",
    "Other",
  ],
  /** Gallery page categories and photography. */
  gallery: {
    Hotel: [
      { src: IMAGES.hotel.pool, alt: "The Palm Paradise pool at dusk", ratio: "4/3" },
      { src: IMAGES.hotel.room1, alt: "An elegantly appointed hotel room", ratio: "3/4" },
      { src: IMAGES.hotel.resort1, alt: "Relaxing by the palm-fringed pool", ratio: "3/4" },
      { src: IMAGES.hotel.room2, alt: "A warm, well-lit hotel suite", ratio: "4/3" },
      { src: IMAGES.hotel.resort2, alt: "The resort courtyard", ratio: "16/10" },
      { src: IMAGES.hotel.room3, alt: "Detail of a comfortable hotel room", ratio: "4/3" },
    ],
    Banquets: [
      { src: IMAGES.banquets.reception2, alt: "A grand banquet reception hall", ratio: "16/10" },
      { src: IMAGES.banquets.setting1, alt: "Elegant banquet table setting", ratio: "3/4" },
      { src: IMAGES.banquets.hall1, alt: "A spacious event hall ready for a celebration", ratio: "4/3" },
      { src: IMAGES.banquets.chandelier, alt: "Crystal chandeliers in the banquet hall", ratio: "3/4" },
      { src: IMAGES.banquets.table1, alt: "A styled reception table", ratio: "4/3" },
      { src: IMAGES.banquets.outdoor1, alt: "An outdoor garden celebration", ratio: "16/10" },
    ],
    Events: [
      { src: IMAGES.occasions.weddings, alt: "A couple celebrating their wedding day", ratio: "3/4" },
      { src: IMAGES.banquets.table2, alt: "Wedding reception tables", ratio: "4/3" },
      { src: IMAGES.banquets.outdoor3, alt: "Garden ceremony setting", ratio: "16/10" },
      { src: IMAGES.banquets.outdoor4, alt: "An intimate outdoor gathering", ratio: "3/4" },
      { src: IMAGES.occasions.birthdays, alt: "A birthday celebration cake", ratio: "4/3" },
      { src: IMAGES.occasions.corporate, alt: "A corporate event in the banquet hall", ratio: "16/10" },
    ],
    Dining: [
      { src: IMAGES.dining.restaurant1, alt: "Fine dining at Palm Paradise", ratio: "4/3" },
      { src: IMAGES.dining.restaurant2, alt: "The hotel restaurant interior", ratio: "16/10" },
      { src: IMAGES.dining.restaurant3, alt: "Dining hall ambience", ratio: "3/4" },
      { src: IMAGES.dining.dinner, alt: "A banquet dinner service", ratio: "4/3" },
      { src: IMAGES.dining.bar, alt: "Evening drinks service", ratio: "3/4" },
    ],
    Ambience: [
      { src: IMAGES.banquets.table3, alt: "Candlelit dinner ambience", ratio: "3/4" },
      { src: IMAGES.banquets.setting2, alt: "Soft candlelight on the table", ratio: "4/3" },
      { src: IMAGES.banquets.hall2, alt: "Evening event ambience", ratio: "16/10" },
      { src: IMAGES.banquets.outdoor5, alt: "An outdoor venue at golden hour", ratio: "4/3" },
      { src: IMAGES.banquets.outdoor2, alt: "The garden venue grounds", ratio: "16/10" },
      { src: IMAGES.hotel.room4, alt: "Serene hotel ambience", ratio: "3/4" },
    ],
  },
};

/** Gallery preview shown on the home page (picks from the registry). */
export const HOME_GALLERY: BanquetImage[] = [
  { src: IMAGES.banquets.reception2, alt: "The grand banquet reception hall", ratio: "4/3" },
  { src: IMAGES.hotel.room1, alt: "A Palm Paradise hotel room", ratio: "3/4" },
  { src: IMAGES.banquets.outdoor1, alt: "Garden celebration at the venue", ratio: "3/4" },
  { src: IMAGES.dining.restaurant1, alt: "Fine dining at Palm Paradise", ratio: "4/3" },
  { src: IMAGES.banquets.table2, alt: "Styled wedding reception tables", ratio: "16/10" },
  { src: IMAGES.hotel.pool, alt: "The palm-fringed pool", ratio: "4/3" },
];

export const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  { label: "Banquets", href: "/banquets" },
  { label: "Gallery", href: "/gallery" },
  { label: "Contact", href: "/contact" },
] as const;

export const BOOKING_SUCCESS_MESSAGE =
  "Thank you for contacting Palm Paradise. Your booking request has been received. Our team will get in touch with you shortly.";

export const REVIEW_SUCCESS_MESSAGE =
  "Thank you for sharing your experience! Your review has been submitted and will appear on the website once approved by our team.";

export const DATE_UNAVAILABLE_MESSAGE =
  "This banquet is unavailable for the selected date. Please choose another date or contact us.";

export const DATE_AVAILABLE_MESSAGE = "Date available — continue with your enquiry.";

export const DATE_CONFIRMATION_CONFLICT_MESSAGE =
  "This banquet is already booked for this date.";