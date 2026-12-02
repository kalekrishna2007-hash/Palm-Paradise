"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Lock, CalendarDays } from "lucide-react";
import type { Banquet } from "@/lib/types";
import { todayStr } from "@/lib/dates";
import { DATE_CONFIRMATION_CONFLICT_MESSAGE } from "@/lib/site";

export default function OfflineBookingForm({
  banquets,
  eventTypes,
}: {
  banquets: Banquet[];
  eventTypes: readonly string[];
}) {
  const router = useRouter();
  const [banquetId, setBanquetId] = useState("");
  const [date, setDate] = useState("");
  const [eventType, setEventType] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [guestCount, setGuestCount] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/admin/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          banquet_id: Number(banquetId),
          event_date: date,
          event_type: eventType,
          customer_name: customerName,
          guest_count: guestCount ? Number(guestCount) : undefined,
          notes,
        }),
      });
      const data = (await res.json()) as { error?: string; booking?: { event_date: string } };
      if (!res.ok) {
        setError(data.error ?? "Something went wrong.");
        setSubmitting(false);
        return;
      }
      const banquet = banquets.find((b) => b.id === Number(banquetId));
      setSuccess(
        `${banquet?.name ?? "Banquet"} locked for ${data.booking?.event_date ?? date} — it now shows as booked.`
      );
      setBanquetId("");
      setDate("");
      setEventType("");
      setCustomerName("");
      setGuestCount("");
      setNotes("");
      setSubmitting(false);
      router.refresh();
    } catch {
      setSubmitting(false);
      setError("Network error — please try again.");
    }
  };

  return (
    <section className="rounded-[4px] border border-sand bg-white shadow-sm">
      <div className="flex items-center gap-3 border-b border-sand/70 bg-palm-deep px-6 py-5">
        <span className="grid size-9 place-items-center rounded-full border border-gold/60 text-gold">
          <Lock className="size-4" strokeWidth={1.5} aria-hidden />
        </span>
        <div>
          <h2 className="font-serif text-xl font-semibold text-ivory">Lock a Date (Offline Booking)</h2>
          <p className="mt-0.5 text-xs text-ivory/70">
            For walk-in or phone orders — immediately marks a hall+date as booked.
          </p>
        </div>
      </div>
      <form onSubmit={submit} className="grid gap-4 p-6 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label htmlFor="ob-banquet" className="field-label">Banquet hall</label>
          <select
            id="ob-banquet"
            value={banquetId}
            onChange={(e) => setBanquetId(e.target.value)}
            className="field cursor-pointer"
            required
          >
            <option value="">Select a hall…</option>
            {banquets.map((b) => (
              <option key={b.id} value={b.id}>{b.name}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="ob-date" className="field-label">Event date</label>
          <div className="relative">
            <CalendarDays className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-mist/60" strokeWidth={1.5} aria-hidden />
            <input
              id="ob-date"
              type="date"
              min={todayStr()}
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="field pl-9"
              required
            />
          </div>
        </div>
        <div>
          <label htmlFor="ob-type" className="field-label">Event type</label>
          <select
            id="ob-type"
            value={eventType}
            onChange={(e) => setEventType(e.target.value)}
            className="field cursor-pointer"
            required
          >
            <option value="">Select type…</option>
            {eventTypes.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="ob-name" className="field-label">Customer name (optional)</label>
          <input
            id="ob-name"
            type="text"
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            placeholder="e.g. Walk-in guest"
            className="field"
            maxLength={100}
          />
        </div>
        <div>
          <label htmlFor="ob-guests" className="field-label">Guests (optional)</label>
          <input
            id="ob-guests"
            type="number"
            min={0}
            max={10000}
            value={guestCount}
            onChange={(e) => setGuestCount(e.target.value)}
            placeholder="e.g. 200"
            className="field"
          />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="ob-notes" className="field-label">Notes (optional)</label>
          <input
            id="ob-notes"
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="e.g. Phone booking — Meera's wedding, catering included"
            className="field"
            maxLength={2000}
          />
        </div>
        <div className="flex items-end">
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-[2px] bg-palm px-6 py-3 text-[11.5px] font-semibold uppercase tracking-[0.2em] text-ivory shadow-sm transition-colors duration-300 hover:bg-palm-dark disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Lock className="size-4" strokeWidth={1.5} aria-hidden />
            {submitting ? "Locking…" : "Lock Date"}
          </button>
        </div>
        {error && (
          <p role="alert" className="sm:col-span-2 lg:col-span-4 rounded-[3px] border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
            {error}
          </p>
        )}
        {success && (
          <p role="status" className="sm:col-span-2 lg:col-span-4 rounded-[3px] border border-palm/30 bg-palm/8 px-4 py-3 text-sm text-palm">
            {success} Cancel it from Booking Requests if the date needs to be freed.
          </p>
        )}
      </form>
    </section>
  );
}