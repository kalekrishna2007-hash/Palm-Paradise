export type BookingStatus = "PENDING" | "CONFIRMED" | "REJECTED" | "CANCELLED";

export type BookingSource = "ONLINE" | "OFFLINE";

export type ReviewStatus = "PENDING" | "APPROVED" | "REJECTED";

export interface Review {
  id: number;
  customer_name: string;
  rating: number; // 1–5
  event_type: string | null;
  comment: string;
  status: ReviewStatus;
  created_at: string;
  updated_at: string;
}

/**
 * Business details the hotel edits in Admin → Store Settings. These override
 * the defaults in src/lib/site.ts on the public site.
 */
export interface StoreSettings {
  name: string;
  tagline: string;
  description: string;
  address: string;
  phone: string;
  email: string;
  whatsapp: string;
  hours: string;
  mapUrl: string;
  social: { instagram: string; facebook: string; youtube: string; twitter: string };
}

export interface Banquet {
  id: number;
  slug: string;
  name: string;
  description: string;
  capacity: string;
  seating: string[];
  facilities: string[];
  suitable_events: string[];
  images: string[];
  active: number;
  created_at: string;
  updated_at: string;
}

export interface BookingRequest {
  id: number;
  banquet_id: number;
  customer_name: string;
  phone: string;
  email: string | null;
  event_type: string;
  event_date: string; // YYYY-MM-DD
  guest_count: number;
  message: string | null;
  status: BookingStatus;
  /** ONLINE = website enquiry, OFFLINE = date locked by admin for a walk-in/phone order. */
  source: BookingSource;
  created_at: string;
  updated_at: string;
}

export interface BookingRequestWithBanquet extends BookingRequest {
  banquet_name: string;
  banquet_slug: string;
}

export interface BanquetImage {
  src: string;
  alt: string;
  /** Display aspect-ratio hint, e.g. "4/5", "1/1", "16/10" — used by editorial grids. */
  ratio?: string;
}