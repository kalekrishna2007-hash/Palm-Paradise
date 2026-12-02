/**
 * WhatsApp helpers for the admin dashboard.
 *
 * When an admin confirms a banquet enquiry we build a message containing the
 * customer's full booking details and open it as a wa.me deep link, so the
 * confirmation reaches the customer on WhatsApp with one press of Send.
 */

export interface ConfirmationDetails {
  id: number;
  customer_name: string;
  phone: string;
  email: string | null;
  banquet_name: string;
  event_type: string;
  /** YYYY-MM-DD */
  event_date: string;
  guest_count: number;
  message: string | null;
}

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

/** "2026-10-15" → "15 October 2026" (no timezone shift). */
function formatDate(dateStr: string): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  if (!y || !m || !d) return dateStr;
  return `${d} ${MONTHS[m - 1]} ${y}`;
}

/**
 * Normalize a customer phone number to wa.me format: digits only, country
 * code first, no "+". Assumes Indian numbers when only a local 10-digit
 * number (or a leading-"0" 11-digit number) is stored.
 * Returns null when there is no usable number.
 */
export function waPhoneNumber(raw: string | null | undefined): string | null {
  const digits = (raw ?? "").replace(/\D/g, "");
  if (!digits) return null;
  if (digits.length >= 12) return digits; // already has a country code
  if (digits.length === 10) return `91${digits}`; // Indian mobile
  if (digits.length === 11 && digits.startsWith("0")) return `91${digits.slice(1)}`;
  return digits;
}

/** The confirmation message sent to the customer after an enquiry is confirmed. */
export function buildConfirmationMessage(
  d: ConfirmationDetails,
  venueName: string
): string {
  const lines = [
    `Hello ${d.customer_name}! 🎉`,
    "",
    `Great news — your booking at ${venueName} is now CONFIRMED ✅`,
    "",
    `Booking reference: PP-${String(d.id).padStart(6, "0")}`,
    `Banquet hall: ${d.banquet_name}`,
    `Event type: ${d.event_type}`,
    `Event date: ${formatDate(d.event_date)}`,
    `Guest count: ${d.guest_count > 0 ? `${d.guest_count} guests` : "Not specified"}`,
    `Customer: ${d.customer_name}`,
    `Phone: ${d.phone}`,
  ];
  if (d.email) lines.push(`Email: ${d.email}`);
  if (d.message?.trim()) {
    lines.push("", `Your requirements: "${d.message.trim()}"`);
  }
  lines.push("", `We look forward to hosting you!`, `— ${venueName} Events Team`);
  return lines.join("\n");
}

/** wa.me deep link pre-filled with the message, or null if the phone is unusable. */
export function waLink(
  phone: string | null | undefined,
  text: string
): string | null {
  const num = waPhoneNumber(phone);
  if (!num) return null;
  return `https://wa.me/${num}?text=${encodeURIComponent(text)}`;
}
