"use client";

import { Fragment, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  ChevronDown, Search, CheckCircle2, XCircle, Ban, Phone, CalendarDays,
  MessageSquareText, Info, MessageCircle,
} from "lucide-react";
import type { Banquet, BookingRequestWithBanquet, BookingStatus } from "@/lib/types";
import { SITE } from "@/lib/site";
import { buildConfirmationMessage, waLink } from "@/lib/whatsapp";
import StatusBadge from "./StatusBadge";
import ConfirmDialog from "./ConfirmDialog";
import { formatDateLong, formatDateTime } from "@/lib/format";

type Filters = {
  banquet_id: string;
  status: string;
  event_type: string;
  date: string;
  search: string;
};

const EMPTY_FILTERS: Filters = { banquet_id: "", status: "", event_type: "", date: "", search: "" };

export default function RequestsManager({
  banquets,
  eventTypes,
  initialBookings,
}: {
  banquets: Banquet[];
  eventTypes: readonly string[];
  initialBookings: BookingRequestWithBanquet[];
}) {
  const searchParams = useSearchParams();
  const focusId = searchParams.get("focus");

  const [bookings, setBookings] = useState(initialBookings);
  const [filters, setFilters] = useState<Filters>(EMPTY_FILTERS);
  const [loading, setLoading] = useState(false);
  const [expandedId, setExpandedId] = useState<number | null>(focusId ? Number(focusId) : null);
  const [dialog, setDialog] = useState<null | { action: "confirm" | "reject" | "cancel"; booking: BookingRequestWithBanquet }>(null);
  const [acting, setActing] = useState(false);
  const [actionError, setActionError] = useState("");
  const [notice, setNotice] = useState("");
  const searchTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Keep client state in sync after server revalidation (e.g. calendar confirmations)
  useEffect(() => setBookings(initialBookings), [initialBookings]);

  const fetchBookings = useCallback(
    (next: Filters, signal?: AbortSignal) => {
      setLoading(true);
      const params = new URLSearchParams();
      if (next.banquet_id) params.set("banquet_id", next.banquet_id);
      if (next.status) params.set("status", next.status);
      if (next.event_type) params.set("event_type", next.event_type);
      if (next.date) params.set("date", next.date);
      if (next.search) params.set("search", next.search);
      fetch(`/api/admin/bookings?${params.toString()}`, { signal })
        .then((res) => (res.ok ? res.json() : Promise.reject()))
        .then((data: { bookings: BookingRequestWithBanquet[] }) => {
          setBookings(data.bookings);
          setLoading(false);
        })
        .catch((e) => {
          if ((e as { name?: string }).name !== "AbortError") setLoading(false);
        });
    },
    []
  );

  const updateFilter = (key: keyof Filters, value: string) => {
    const next = { ...filters, [key]: value };
    setFilters(next);
    if (key === "search") {
      if (searchTimer.current) clearTimeout(searchTimer.current);
      searchTimer.current = setTimeout(() => fetchBookings(next), 350);
    } else {
      fetchBookings(next);
    }
  };

  const clearFilters = () => {
    setFilters(EMPTY_FILTERS);
    fetchBookings(EMPTY_FILTERS);
  };

  const runAction = async () => {
    if (!dialog) return;
    setActing(true);
    setActionError("");
    setNotice("");
    try {
      const res = await fetch(`/api/admin/bookings/${dialog.booking.id}/status`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: dialog.action }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setActing(false);
        setActionError(data.error ?? "Something went wrong.");
        return;
      }
      setDialog(null);
      setActing(false);
      // Refetch only the filtered list the admin is looking at. A router.refresh()
      // here used to re-run the whole page (two more database round trips) and
      // its unfiltered result could clobber this filtered one — making every
      // confirm/reject feel slow and sometimes losing the active filters.
      fetchBookings(filters);

      // Confirmation succeeded — open WhatsApp with the customer's details.
      if (dialog.action === "confirm") {
        const b = dialog.booking;
        const link = waLink(
          b.phone,
          buildConfirmationMessage(
            {
              id: b.id,
              customer_name: b.customer_name,
              phone: b.phone,
              email: b.email,
              banquet_name: b.banquet_name,
              event_type: b.event_type,
              event_date: b.event_date,
              guest_count: b.guest_count,
              message: b.message,
            },
            SITE.name
          )
        );
        if (!link) {
          setNotice(
            "Booking confirmed — but this enquiry has no phone number, so the WhatsApp message could not be opened."
          );
        } else {
          const opened = window.open(link, "_blank");
          setNotice(
            opened
              ? "Booking confirmed — WhatsApp opened with the confirmation message for the customer. Press Send to deliver it."
              : "Booking confirmed, but the browser blocked the WhatsApp pop-up — use the \"Send on WhatsApp\" button below."
          );
        }
      }
    } catch {
      setActing(false);
      setActionError("Network error — please try again.");
    }
  };

  const banquetName = (id: number) => banquets.find((b) => b.id === id)?.name ?? `Hall #${id}`;

  const confirmedConflict = useMemo(() => {
    if (expandedId === null) return null;
    const expanded = bookings.find((b) => b.id === expandedId);
    if (!expanded || expanded.status === "CONFIRMED") return null;
    return bookings.find(
      (b) => b.id !== expanded.id && b.banquet_id === expanded.banquet_id && b.event_date === expanded.event_date && b.status === "CONFIRMED"
    ) ?? null;
  }, [bookings, expandedId]);

  const expanded = bookings.find((b) => b.id === expandedId) ?? null;

  return (
    <div className="space-y-5">
      {/* Filters */}
      <div className="rounded-[4px] border border-sand bg-white p-5 shadow-sm">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <div>
            <label htmlFor="f-banquet" className="field-label">Banquet</label>
            <select id="f-banquet" value={filters.banquet_id} onChange={(e) => updateFilter("banquet_id", e.target.value)} className="field cursor-pointer">
              <option value="">All halls</option>
              {banquets.map((b) => (
                <option key={b.id} value={b.id}>{b.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="f-status" className="field-label">Status</label>
            <select id="f-status" value={filters.status} onChange={(e) => updateFilter("status", e.target.value)} className="field cursor-pointer">
              <option value="">All statuses</option>
              {(["PENDING", "CONFIRMED", "REJECTED", "CANCELLED"] as BookingStatus[]).map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="f-type" className="field-label">Event Type</label>
            <select id="f-type" value={filters.event_type} onChange={(e) => updateFilter("event_type", e.target.value)} className="field cursor-pointer">
              <option value="">All types</option>
              {eventTypes.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="f-date" className="field-label">Event Date</label>
            <input id="f-date" type="date" value={filters.date} onChange={(e) => updateFilter("date", e.target.value)} className="field" />
          </div>
          <div>
            <label htmlFor="f-search" className="field-label">Search</label>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-mist/60" strokeWidth={1.5} aria-hidden />
              <input
                id="f-search"
                type="text"
                value={filters.search}
                onChange={(e) => updateFilter("search", e.target.value)}
                placeholder="Name or phone…"
                className="field pl-9"
              />
            </div>
          </div>
        </div>
        <div className="mt-4 flex items-center justify-between">
          <p className="text-xs text-mist">
            {loading ? "Loading…" : `${bookings.length} request${bookings.length === 1 ? "" : "s"}`}
          </p>
          <button
            type="button"
            onClick={clearFilters}
            className="cursor-pointer text-[11px] font-semibold uppercase tracking-[0.18em] text-gold hover:text-palm"
          >
            Clear filters
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-[4px] border border-sand bg-white shadow-sm">
        {bookings.length === 0 ? (
          <p className="px-6 py-12 text-center text-sm text-mist">
            {loading ? "Loading requests…" : "No booking requests match these filters."}
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left">
              <thead>
                <tr className="border-b border-sand/70 bg-cream/50 text-[10.5px] uppercase tracking-[0.16em] text-mist">
                  <th scope="col" className="px-5 py-3.5 font-semibold">Customer Name</th>
                  <th scope="col" className="px-5 py-3.5 font-semibold">Phone</th>
                  <th scope="col" className="px-5 py-3.5 font-semibold">Event Type</th>
                  <th scope="col" className="px-5 py-3.5 font-semibold">Banquet</th>
                  <th scope="col" className="px-5 py-3.5 font-semibold">Event Date</th>
                  <th scope="col" className="px-5 py-3.5 font-semibold">Guests</th>
                  <th scope="col" className="px-5 py-3.5 font-semibold">Status</th>
                  <th scope="col" className="px-5 py-3.5 font-semibold">Submitted</th>
                  <th scope="col" className="px-5 py-3.5 font-semibold"><span className="sr-only">Actions</span></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sand/60">
                {bookings.map((b) => {
                  const isOpen = expandedId === b.id;
                  return (
                    <Fragment key={b.id}>
                      <tr
                        onClick={() => setExpandedId(isOpen ? null : b.id)}
                        className={`cursor-pointer transition-colors hover:bg-cream/40 ${isOpen ? "bg-gold-soft/15" : ""}`}
                        aria-expanded={isOpen}
                      >
                        <td className="px-5 py-4 text-[14px] font-semibold text-ink">
                          <span className="inline-flex items-center gap-2">
                            {b.customer_name}
                            {b.source === "OFFLINE" && (
                              <span className="rounded-full border border-gold/50 bg-gold-soft/25 px-2.5 py-0.5 text-[9.5px] font-semibold uppercase tracking-[0.14em] text-gold">
                                Offline
                              </span>
                            )}
                          </span>
                        </td>
                        <td className="px-5 py-4 text-[13.5px] text-mist">{b.phone || "—"}</td>
                        <td className="px-5 py-4 text-[13.5px] text-mist">{b.event_type}</td>
                        <td className="px-5 py-4 text-[13.5px] text-ink">{b.banquet_name}</td>
                        <td className="px-5 py-4 text-[13.5px] font-medium text-palm">{formatDateLong(b.event_date)}</td>
                        <td className="px-5 py-4 text-[13.5px] text-mist">{b.guest_count}</td>
                        <td className="px-5 py-4"><StatusBadge status={b.status} /></td>
                        <td className="px-5 py-4 text-[12.5px] text-mist">{formatDateTime(b.created_at)}</td>
                        <td className="px-5 py-4">
                          <ChevronDown className={`size-4 text-mist transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`} strokeWidth={1.5} aria-hidden />
                        </td>
                      </tr>
                      {isOpen && expanded && expanded.id === b.id && (
                        <tr key={`${b.id}-detail`} className="bg-cream/30">
                          <td colSpan={9} className="px-5 py-6 sm:px-8">
                            <BookingDetails
                              booking={expanded}
                              banquetName={banquetName(expanded.banquet_id)}
                              conflict={confirmedConflict}
                              actionError={actionError}
                              notice={notice}
                              onAction={(action) => {
                                setActionError("");
                                setNotice("");
                                setDialog({ action, booking: expanded });
                              }}
                            />
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Confirmation dialog */}
      {dialog && (
        <ConfirmDialog
          open
          loading={acting}
          tone={dialog.action === "confirm" ? "success" : "danger"}
          title={
            dialog.action === "confirm"
              ? "Confirm this booking?"
              : dialog.action === "reject"
                ? "Reject this request?"
                : "Cancel this booking?"
          }
          message={
            dialog.action === "confirm"
              ? `Confirming marks ${dialog.booking.banquet_name} as booked for ${formatDateLong(dialog.booking.event_date)} for ${dialog.booking.customer_name}. The date becomes unavailable to other guests. WhatsApp will then open with a pre-filled confirmation message — press Send to deliver it.`
              : dialog.action === "reject"
                ? `${dialog.booking.banquet_name} on ${formatDateLong(dialog.booking.event_date)} will remain available for other guests.`
                : `Cancelling removes ${dialog.booking.banquet_name} on ${formatDateLong(dialog.booking.event_date)} from the booked dates — it becomes available again.`
          }
          confirmLabel={
            dialog.action === "confirm" ? "Confirm Booking" : dialog.action === "reject" ? "Reject Request" : "Cancel Booking"
          }
          onConfirm={runAction}
          onCancel={() => setDialog(null)}
        />
      )}
    </div>
  );
}

function BookingDetails({
  booking,
  banquetName,
  conflict,
  actionError,
  notice,
  onAction,
}: {
  booking: BookingRequestWithBanquet;
  banquetName: string;
  conflict: BookingRequestWithBanquet | null;
  actionError: string;
  notice?: string;
  onAction: (action: "confirm" | "reject" | "cancel") => void;
}) {
  const whatsappLink =
    booking.status === "CONFIRMED"
      ? waLink(
          booking.phone,
          buildConfirmationMessage(
            {
              id: booking.id,
              customer_name: booking.customer_name,
              phone: booking.phone,
              email: booking.email,
              banquet_name: banquetName,
              event_type: booking.event_type,
              event_date: booking.event_date,
              guest_count: booking.guest_count,
              message: booking.message,
            },
            SITE.name
          )
        )
      : null;

  return (
    <div className="grid gap-8 lg:grid-cols-2">
      <div className="space-y-6">
        <section aria-label="Customer details">
          <h3 className="text-[10.5px] font-semibold uppercase tracking-[0.22em] text-gold">Customer</h3>
          <div className="mt-3 space-y-2.5 text-[14px]">
            <p className="font-serif text-xl font-semibold text-palm-deep">{booking.customer_name}</p>
            {booking.phone && (
              <p className="flex items-center gap-2.5 text-mist">
                <Phone className="size-4 text-gold" strokeWidth={1.5} aria-hidden />
                <a href={`tel:${booking.phone.replace(/\s/g, "")}`} className="hover:text-palm">{booking.phone}</a>
              </p>
            )}
            {booking.email && (
              <p className="flex items-center gap-2.5 text-mist">
                <MailIcon />
                <a href={`mailto:${booking.email}`} className="hover:text-palm">{booking.email}</a>
              </p>
            )}
          </div>
        </section>
        <section aria-label="Event details">
          <h3 className="text-[10.5px] font-semibold uppercase tracking-[0.22em] text-gold">Event</h3>
          <dl className="mt-3 grid grid-cols-2 gap-x-6 gap-y-3 text-[14px]">
            <div>
              <dt className="text-xs text-mist">Banquet</dt>
              <dd className="mt-0.5 font-semibold text-ink">{banquetName}</dd>
            </div>
            <div>
              <dt className="text-xs text-mist">Event type</dt>
              <dd className="mt-0.5 font-semibold text-ink">{booking.event_type}</dd>
            </div>
            <div>
              <dt className="text-xs text-mist">Event date</dt>
              <dd className="mt-0.5 flex items-center gap-1.5 font-semibold text-palm">
                <CalendarDays className="size-3.5 text-gold" strokeWidth={1.5} aria-hidden />
                {formatDateLong(booking.event_date)}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-mist">Guest count</dt>
              <dd className="mt-0.5 font-semibold text-ink">
                {booking.guest_count > 0 ? `${booking.guest_count} guests` : "Not specified"}
              </dd>
            </div>
          </dl>
          {booking.message && (
            <div className="mt-4 rounded-[3px] border border-sand bg-white/70 p-4">
              <p className="flex items-center gap-2 text-[10.5px] font-semibold uppercase tracking-[0.2em] text-mist">
                <MessageSquareText className="size-3.5 text-gold" strokeWidth={1.5} aria-hidden />
                Requirements / message
              </p>
              <p className="mt-2 whitespace-pre-wrap text-[13.5px] leading-relaxed text-ink">{booking.message}</p>
            </div>
          )}
        </section>
      </div>

      <div className="space-y-4">
        {/* Availability note */}
        {booking.status === "PENDING" && (
          <div
            className={`flex items-start gap-3 rounded-[3px] border px-4 py-3 text-[13px] leading-snug ${
              conflict ? "border-red-200 bg-red-50 text-red-800" : "border-palm/30 bg-palm/8 text-palm"
            }`}
          >
            {conflict ? (
              <Info className="mt-0.5 size-4 shrink-0 text-red-600" strokeWidth={1.5} aria-hidden />
            ) : (
              <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-gold" strokeWidth={1.5} aria-hidden />
            )}
            {conflict ? (
              <span>
                <strong>Conflict detected:</strong> {conflict.customer_name}&apos;s booking for this
                banquet on {formatDateLong(conflict.event_date)} is already <strong>CONFIRMED</strong>.
                Confirm action will be blocked.
              </span>
            ) : (
              <span>
                This banquet + date has no confirmed booking right now. Availability is re-checked
                at the moment you confirm.
              </span>
            )}
          </div>
        )}

        {actionError && (
          <p role="alert" className="rounded-[3px] border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
            {actionError}
          </p>
        )}

        {notice && (
          <p role="status" className="rounded-[3px] border border-palm/30 bg-palm/10 px-4 py-3 text-[13px] leading-snug text-palm-deep">
            {notice}
          </p>
        )}

        {/* Actions */}
        <div className="flex flex-wrap gap-3 rounded-[4px] border border-sand bg-white/70 p-5">
          <p className="w-full text-[10.5px] font-semibold uppercase tracking-[0.22em] text-mist">Actions</p>
          {booking.status === "PENDING" && (
            <>
              <button
                type="button"
                onClick={() => onAction("confirm")}
                className="inline-flex cursor-pointer items-center gap-2 rounded-[2px] bg-palm px-5 py-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-ivory transition-colors hover:bg-palm-dark"
              >
                <CheckCircle2 className="size-4" strokeWidth={1.5} aria-hidden />
                Confirm Booking
              </button>
              <button
                type="button"
                onClick={() => onAction("reject")}
                className="inline-flex cursor-pointer items-center gap-2 rounded-[2px] border border-red-300 px-5 py-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-red-700 transition-colors hover:bg-red-50"
              >
                <XCircle className="size-4" strokeWidth={1.5} aria-hidden />
                Reject Request
              </button>
            </>
          )}
          {booking.status === "CONFIRMED" && (
            <button
              type="button"
              onClick={() => onAction("cancel")}
              className="inline-flex cursor-pointer items-center gap-2 rounded-[2px] border border-red-300 px-5 py-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-red-700 transition-colors hover:bg-red-50"
            >
              <Ban className="size-4" strokeWidth={1.5} aria-hidden />
              Cancel Booking
            </button>
          )}
          {booking.status === "CONFIRMED" && whatsappLink && (
            <button
              type="button"
              onClick={() => window.open(whatsappLink, "_blank")}
              className="inline-flex cursor-pointer items-center gap-2 rounded-[2px] bg-palm px-5 py-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-ivory transition-colors hover:bg-palm-dark"
            >
              <MessageCircle className="size-4" strokeWidth={1.5} aria-hidden />
              Send on WhatsApp
            </button>
          )}
          {booking.status === "CONFIRMED" && !whatsappLink && (
            <p className="text-[12.5px] italic text-mist">
              Add a customer phone number to send the confirmation on WhatsApp.
            </p>
          )}
          {(booking.status === "REJECTED" || booking.status === "CANCELLED") && (
            <p className="text-[13px] italic text-mist">
              This request is closed — it can no longer be changed.
            </p>
          )}
          <p className="w-full text-[11.5px] leading-relaxed text-mist">
            Reference PP-{String(booking.id).padStart(6, "0")} · Submitted {formatDateTime(booking.created_at)}
            {booking.updated_at !== booking.created_at && ` · Updated ${formatDateTime(booking.updated_at)}`}
          </p>
        </div>
      </div>
    </div>
  );
}

function MailIcon() {
  return (
    <span className="grid size-4 place-items-center text-gold" aria-hidden>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="size-4">
        <rect x="2" y="4" width="20" height="16" rx="2" />
        <path d="m22 7-10 6L2 7" />
      </svg>
    </span>
  );
}