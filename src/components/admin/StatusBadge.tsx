import type { BookingStatus } from "@/lib/types";

const STYLES: Record<BookingStatus, string> = {
  PENDING: "border-amber-500/50 bg-amber-50 text-amber-800",
  CONFIRMED: "border-palm/40 bg-palm/10 text-palm",
  REJECTED: "border-red-300 bg-red-50 text-red-700",
  CANCELLED: "border-sand-dark/60 bg-cream text-mist",
};

export default function StatusBadge({ status, className = "" }: { status: BookingStatus; className?: string }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[10.5px] font-semibold uppercase tracking-[0.14em] ${STYLES[status]} ${className}`}
    >
      <span className="size-1.5 rounded-full bg-current" aria-hidden />
      {status}
    </span>
  );
}