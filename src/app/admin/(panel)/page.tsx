import Link from "next/link";
import { Inbox, CheckCircle2, CalendarClock, Layers, Star, ArrowRight } from "lucide-react";
import { dashboardStats, upcomingConfirmed, listBookingRequests } from "@/lib/db";
import StatusBadge from "@/components/admin/StatusBadge";
import { formatDateShort, formatDateTime } from "@/lib/format";

export default async function AdminDashboardPage() {
  // Each of these is its own round trip to Turso; run them together so the
  // dashboard waits for the slowest instead of all three in turn.
  const [stats, recent, upcoming] = await Promise.all([
    dashboardStats(),
    listBookingRequests({ limit: 6 }),
    upcomingConfirmed(8),
  ]);

  const cards: {
    label: string;
    value: number;
    Icon: typeof Inbox;
    tone: string;
    href?: string;
  }[] = [
    { label: "Pending Requests", value: stats.pending, Icon: Inbox, tone: "text-amber-700 bg-amber-50 border-amber-500/40" },
    { label: "Confirmed Bookings", value: stats.confirmed, Icon: CheckCircle2, tone: "text-palm bg-palm/10 border-palm/40" },
    { label: "Upcoming Events", value: stats.upcoming, Icon: CalendarClock, tone: "text-gold bg-gold-soft/30 border-gold/50" },
    { label: "Pending Reviews", value: stats.pending_reviews, Icon: Star, tone: "text-gold bg-gold-soft/30 border-gold/50", href: "/admin/reviews" },
    { label: "Total Bookings", value: stats.total, Icon: Layers, tone: "text-mist bg-cream border-sand-dark/60" },
  ];

  return (
    <div className="space-y-10">
      <header>
        <h1 className="font-serif text-3xl font-semibold text-palm-deep sm:text-4xl">Dashboard</h1>
        <p className="mt-2 text-sm text-mist">Overview of banquet enquiries and confirmed events.</p>
      </header>

      {/* Summary cards */}
      <section aria-label="Booking summary" className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {cards.map(({ label, value, Icon, tone, href }) => {
          const inner = (
            <>
              <div className="flex items-center justify-between">
                <p className="text-[10.5px] font-semibold uppercase tracking-[0.18em] opacity-80">{label}</p>
                <Icon className="size-4.5 opacity-70" strokeWidth={1.5} aria-hidden />
              </div>
              <p className="mt-3 font-serif text-4xl font-semibold">{value}</p>
            </>
          );
          const cls = `block rounded-[4px] border p-5 ${tone} transition-transform duration-300 hover:-translate-y-0.5`;
          return href ? (
            <Link key={label} href={href} className={cls}>{inner}</Link>
          ) : (
            <div key={label} className={cls}>{inner}</div>
          );
        })}
      </section>

      <div className="grid gap-8 xl:grid-cols-[1.5fr_1fr]">
        {/* Recent requests */}
        <section className="rounded-[4px] border border-sand bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-sand/70 px-6 py-5">
            <h2 className="font-serif text-xl font-semibold text-palm-deep">Recent Booking Requests</h2>
            <Link href="/admin/requests" className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-gold hover:text-palm">
              View all <ArrowRight className="size-3.5" strokeWidth={1.75} aria-hidden />
            </Link>
          </div>
          {recent.length === 0 ? (
            <p className="px-6 py-10 text-sm text-mist">No booking requests yet. Enquiries from the website appear here.</p>
          ) : (
            <ul className="divide-y divide-sand/60">
              {recent.map((b) => (
                <li key={b.id}>
                  <Link href={`/admin/requests?focus=${b.id}`} className="flex items-center gap-4 px-6 py-4 transition-colors hover:bg-cream/40">
                    <span className="grid size-10 shrink-0 place-items-center rounded-full border border-gold/40 bg-gold-soft/25 font-serif text-sm italic text-palm">
                      {b.customer_name.split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase()}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[14px] font-semibold text-ink">{b.customer_name}</span>
                      <span className="block truncate text-xs text-mist">
                        {b.banquet_name} · {b.event_type} · {formatDateShort(b.event_date)}
                      </span>
                    </span>
                    <span className="hidden text-xs text-mist sm:block">{formatDateTime(b.created_at)}</span>
                    <StatusBadge status={b.status} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Upcoming confirmed */}
        <section className="rounded-[4px] border border-sand bg-white shadow-sm">
          <div className="border-b border-sand/70 px-6 py-5">
            <h2 className="font-serif text-xl font-semibold text-palm-deep">Upcoming Confirmed Events</h2>
            <p className="mt-1 text-xs text-mist">Dates already marked as booked.</p>
          </div>
          {upcoming.length === 0 ? (
            <p className="px-6 py-10 text-sm text-mist">No confirmed events on the horizon yet.</p>
          ) : (
            <ul className="divide-y divide-sand/60">
              {upcoming.map((b) => (
                <li key={b.id} className="flex items-center justify-between gap-3 px-6 py-4">
                  <div className="min-w-0">
                    <p className="truncate text-[14px] font-semibold text-ink">{b.banquet_name}</p>
                    <p className="truncate text-xs text-mist">{b.customer_name} · {b.guest_count} guests</p>
                  </div>
                  <span className="shrink-0 rounded-[3px] border border-gold/50 bg-gold-soft/25 px-3 py-1.5 font-serif text-sm font-semibold text-palm">
                    {formatDateShort(b.event_date)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}