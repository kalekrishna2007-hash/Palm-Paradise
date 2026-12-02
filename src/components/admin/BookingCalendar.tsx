"use client";

import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, CalendarDays, Users, Tag, X } from "lucide-react";
import type { Banquet, BookingRequestWithBanquet } from "@/lib/types";
import StatusBadge from "./StatusBadge";
import { buildMonthGrid, monthLabel, WEEKDAYS, formatDateLong } from "@/lib/format";

export default function BookingCalendar({
  banquets,
  bookings,
}: {
  banquets: Banquet[];
  bookings: BookingRequestWithBanquet[];
}) {
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth());
  const [selected, setSelected] = useState<{ banquetId: number; date: string } | null>(null);

  const cells = useMemo(() => buildMonthGrid(year, month), [year, month]);
  const confirmedByBanquet = useMemo(() => {
    const map = new Map<number, Set<string>>();
    for (const b of bookings) {
      if (b.status !== "CONFIRMED") continue;
      if (!map.has(b.banquet_id)) map.set(b.banquet_id, new Set());
      map.get(b.banquet_id)!.add(b.event_date);
    }
    return map;
  }, [bookings]);

  const shiftMonth = (delta: number) => {
    const d = new Date(year, month + delta, 1);
    setYear(d.getFullYear());
    setMonth(d.getMonth());
  };

  const selectedBookings = useMemo(() => {
    if (!selected) return [];
    return bookings
      .filter((b) => b.banquet_id === selected.banquetId && b.event_date === selected.date)
      .sort((a, b) => a.status.localeCompare(b.status));
  }, [selected, bookings]);

  const selectedBanquet = selected ? banquets.find((b) => b.id === selected.banquetId) : null;

  return (
    <>
      <div className="space-y-10">
        {/* Month controls + legend */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => shiftMonth(-1)}
              aria-label="Previous month"
              className="grid size-10 cursor-pointer place-items-center rounded-[3px] border border-sand-dark/60 bg-white text-palm transition-colors hover:border-gold hover:text-gold"
            >
              <ChevronLeft className="size-5" strokeWidth={1.5} />
            </button>
            <p className="min-w-40 text-center font-serif text-2xl font-semibold text-palm-deep">{monthLabel(year, month)}</p>
            <button
              type="button"
              onClick={() => shiftMonth(1)}
              aria-label="Next month"
              className="grid size-10 cursor-pointer place-items-center rounded-[3px] border border-sand-dark/60 bg-white text-palm transition-colors hover:border-gold hover:text-gold"
            >
              <ChevronRight className="size-5" strokeWidth={1.5} />
            </button>
            {(year !== now.getFullYear() || month !== now.getMonth()) && (
              <button
                type="button"
                onClick={() => {
                  setYear(now.getFullYear());
                  setMonth(now.getMonth());
                }}
                className="cursor-pointer text-[11px] font-semibold uppercase tracking-[0.18em] text-gold hover:text-palm"
              >
                Today
              </button>
            )}
          </div>
          <div className="flex items-center gap-5 text-[11px] font-semibold uppercase tracking-[0.16em] text-mist">
            <span className="flex items-center gap-2">
              <span className="size-3.5 rounded-[2px] border border-sand-dark/70 bg-white" aria-hidden /> Available
            </span>
            <span className="flex items-center gap-2">
              <span className="size-3.5 rounded-[2px] bg-palm" aria-hidden /> Booked
            </span>
          </div>
        </div>

        {/* Per-banquet calendars */}
        {banquets.map((banquet) => {
          const confirmed = confirmedByBanquet.get(banquet.id) ?? new Set<string>();
          return (
            <section key={banquet.id} className="overflow-hidden rounded-[4px] border border-sand bg-white shadow-sm">
              <header className="flex flex-wrap items-center justify-between gap-2 border-b border-sand/70 bg-cream/50 px-6 py-4">
                <h2 className="font-serif text-xl font-semibold text-palm-deep">{banquet.name}</h2>
                <p className="text-xs uppercase tracking-[0.18em] text-mist">Capacity · {banquet.capacity}</p>
              </header>
              <div className="p-4 sm:p-6">
                <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
                  {WEEKDAYS.map((d) => (
                    <p key={d} className="pb-2 text-center text-[10px] font-semibold uppercase tracking-[0.18em] text-mist">
                      {d}
                    </p>
                  ))}
                  {cells.map((cell, i) => {
                    if (!cell.date) {
                      return <span key={`pad-${i}`} aria-hidden />;
                    }
                    const isBooked = confirmed.has(cell.date);
                    const isPast = cell.date < now.toISOString().slice(0, 10);
                    const isSelected = selected?.banquetId === banquet.id && selected.date === cell.date;
                    return (
                      <button
                        key={cell.date}
                        type="button"
                        onClick={() => isBooked && setSelected(isSelected ? null : { banquetId: banquet.id, date: cell.date! })}
                        aria-label={
                          isBooked
                            ? `${formatDateLong(cell.date)} — booked. View booking details`
                            : `${formatDateLong(cell.date)} — available`
                        }
                        aria-pressed={isSelected}
                        className={`relative flex aspect-square items-center justify-center rounded-[3px] text-[13px] transition-all duration-200 ${
                          isBooked
                            ? isSelected
                              ? "cursor-pointer bg-gold text-palm-deep font-semibold shadow-md ring-2 ring-gold ring-offset-1"
                              : "cursor-pointer bg-palm font-medium text-ivory hover:bg-palm-dark"
                            : isPast
                              ? "cursor-default text-mist/40"
                              : "cursor-default border border-sand/80 bg-cream/40 text-ink hover:border-gold/50"
                        }`}
                      >
                        {cell.day}
                        {isBooked && !isSelected && <span className="absolute bottom-1.5 size-1 rounded-full bg-gold" aria-hidden />}
                        {cell.isToday && !isBooked && <span className="absolute bottom-1.5 size-1 rounded-full bg-gold" aria-hidden />}
                      </button>
                    );
                  })}
                </div>
              </div>
            </section>
          );
        })}
      </div>

      {/* Booked-date details */}
      {selected && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Booking details"
          className="fixed inset-0 z-[80] flex items-end justify-center bg-palm-deep/60 backdrop-blur-sm animate-fade-in sm:items-center"
          onClick={() => setSelected(null)}
        >
          <div
            className="max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-t-[6px] border border-sand bg-white p-6 shadow-2xl sm:rounded-[4px] sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="eyebrow mb-2">{selectedBanquet?.name}</p>
                <h2 className="font-serif text-2xl font-semibold text-palm-deep">{formatDateLong(selected.date)}</h2>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close booking details"
                className="grid size-10 cursor-pointer place-items-center rounded-full border border-sand-dark/50 text-mist transition-colors hover:border-gold hover:text-gold"
              >
                <X className="size-4.5" strokeWidth={1.5} />
              </button>
            </div>

            {selectedBookings.length === 0 ? (
              <p className="mt-6 text-sm text-mist">No requests found for this date.</p>
            ) : (
              <ul className="mt-6 space-y-4">
                {selectedBookings.map((b) => (
                  <li key={b.id} className="rounded-[3px] border border-sand bg-cream/40 p-5">
                    <div className="flex items-center justify-between gap-3">
                      <p className="flex items-center gap-2 font-serif text-lg font-semibold text-palm-deep">
                        {b.customer_name}
                        {b.source === "OFFLINE" && (
                          <span className="rounded-full border border-gold/50 bg-gold-soft/25 px-2.5 py-0.5 text-[9.5px] font-semibold uppercase tracking-[0.14em] text-gold">
                            Offline
                          </span>
                        )}
                      </p>
                      <StatusBadge status={b.status} />
                    </div>
                    <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-[13px]">
                      <div className="flex items-center gap-1.5 text-mist">
                        <Tag className="size-3.5 text-gold" strokeWidth={1.5} aria-hidden />
                        {b.event_type}
                      </div>
                      <div className="flex items-center gap-1.5 text-mist">
                        <Users className="size-3.5 text-gold" strokeWidth={1.5} aria-hidden />
                        {b.guest_count > 0 ? `${b.guest_count} guests` : "Not specified"}
                      </div>
                      <div className="flex items-center gap-1.5 text-mist">
                        <CalendarDays className="size-3.5 text-gold" strokeWidth={1.5} aria-hidden />
                        {b.event_date}
                      </div>
                      <div className="text-mist">{b.phone || "—"}</div>
                    </dl>
                    {b.message && (
                      <p className="mt-3 border-t border-sand/70 pt-3 text-[12.5px] italic leading-relaxed text-mist">
                        “{b.message}”
                      </p>
                    )}
                  </li>
                ))}
              </ul>
            )}
            <p className="mt-6 text-center text-[11px] uppercase tracking-[0.2em] text-mist">
              Customer details are only visible to staff
            </p>
          </div>
        </div>
      )}
    </>
  );
}