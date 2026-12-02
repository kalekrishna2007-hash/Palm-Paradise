"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  CalendarCheck, CalendarX, CheckCircle2, Loader2, Send, ShieldCheck, Info,
} from "lucide-react";
import type { Banquet } from "@/lib/types";
import { bookingSchema } from "@/lib/validation";
import {
  BOOKING_SUCCESS_MESSAGE, DATE_AVAILABLE_MESSAGE, DATE_UNAVAILABLE_MESSAGE,
} from "@/lib/site";
import { withStoreName } from "@/lib/store-name";

type FieldErrors = Partial<Record<string, string>>;
type Availability = "idle" | "checking" | "available" | "unavailable";
type SubmitState = "idle" | "submitting" | "success" | "error";

export default function BookingForm({
  banquets,
  eventTypes,
  storeName,
}: {
  banquets: Banquet[];
  eventTypes: readonly string[];
  storeName: string;
}) {
  const searchParams = useSearchParams();
  const preselectedSlug = searchParams.get("banquet");

  const [banquetId, setBanquetId] = useState<number | null>(() => {
    const match = banquets.find((b) => b.slug === preselectedSlug) ?? banquets[0];
    return match?.id ?? null;
  });
  const [eventDate, setEventDate] = useState("");
  const [eventType, setEventType] = useState("");
  const [guestCount, setGuestCount] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [availability, setAvailability] = useState<Availability>("idle");
  const [submitState, setSubmitState] = useState<SubmitState>("idle");
  const [submitError, setSubmitError] = useState("");
  const [submittedReference, setSubmittedReference] = useState<string | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const errorRef = useRef<HTMLDivElement>(null);

  const selectedBanquet = useMemo(
    () => banquets.find((b) => b.id === banquetId) ?? null,
    [banquets, banquetId]
  );

  /** Clear a field's error as soon as the user edits it. */
  const clearError = (key: string) =>
    setFieldErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });

  // ---------- Availability check (debounced, never trusted as final) ----------
  useEffect(() => {
    if (!banquetId || !eventDate) {
      setAvailability("idle");
      return;
    }
    setAvailability("checking");
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(
          `/api/availability?banquet_id=${banquetId}&date=${encodeURIComponent(eventDate)}`,
          { signal: controller.signal }
        );
        if (!res.ok) throw new Error();
        const data = (await res.json()) as { available: boolean };
        setAvailability(data.available ? "available" : "unavailable");
      } catch {
        setAvailability("idle");
      }
    }, 350);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [banquetId, eventDate]);

  // ---------- Submission ----------
  const onSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      setFieldErrors({});
      setSubmitError("");
      setSubmitState("idle");

      const parsed = bookingSchema.safeParse({
        banquet_id: banquetId ?? undefined,
        customer_name: name,
        phone,
        email: email || "",
        event_type: eventType,
        event_date: eventDate,
        guest_count: guestCount === "" ? undefined : Number(guestCount),
        message: message || "",
      });

      if (!parsed.success) {
        const errors: FieldErrors = {};
        for (const issue of parsed.error.issues) {
          const key = String(issue.path[0]);
          if (!errors[key]) errors[key] = issue.message;
        }
        setFieldErrors(errors);
        return;
      }

      setSubmitState("submitting");
      try {
        const res = await fetch("/api/bookings", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(parsed.data),
        });
        const data = (await res.json()) as { error?: string; reference?: string };
        if (!res.ok) {
          setSubmitError(data.error ?? "Something went wrong. Please try again.");
          setSubmitState("error");
          requestAnimationFrame(() => errorRef.current?.scrollIntoView({ behavior: "smooth", block: "center" }));
          return;
        }
        setSubmittedReference(data.reference ?? "");
        setSubmitState("success");
        window.scrollTo({ top: 0, behavior: "smooth" });
      } catch {
        setSubmitError("Network error — please check your connection and try again.");
        setSubmitState("error");
      }
    },
    [banquetId, name, phone, email, eventType, eventDate, guestCount, message]
  );

  // ---------- Success state ----------
  if (submitState === "success") {
    return (
      <div className="mx-auto max-w-2xl animate-fade-up rounded-[4px] border border-gold/40 bg-white p-10 text-center shadow-lg sm:p-14">
        <span className="mx-auto grid size-16 place-items-center rounded-full bg-palm text-gold-light">
          <CheckCircle2 className="size-8" strokeWidth={1.25} aria-hidden />
        </span>
        <h2 className="mt-6 font-serif text-3xl font-semibold text-palm-deep">Enquiry Received</h2>
        <p className="mx-auto mt-4 max-w-md text-[15px] leading-relaxed text-mist">
          {withStoreName(BOOKING_SUCCESS_MESSAGE, storeName)}
        </p>
        {submittedReference && (
          <p className="mt-4 text-xs uppercase tracking-[0.25em] text-gold">
            Reference · {submittedReference}
          </p>
        )}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3 border-t border-sand/70 pt-8">
          <a
            href="/banquets"
            className="text-[12px] font-semibold uppercase tracking-[0.18em] text-palm underline-offset-4 hover:text-gold hover:underline"
          >
            Explore the Banquets
          </a>
          <span className="text-sand-dark" aria-hidden>·</span>
          <a
            href="/"
            className="text-[12px] font-semibold uppercase tracking-[0.18em] text-palm underline-offset-4 hover:text-gold hover:underline"
          >
            Back to Home
          </a>
        </div>
      </div>
    );
  }

  const availabilityStatus = availability === "available" || availability === "unavailable";
  const availabilityMessage =
    availability === "available" ? DATE_AVAILABLE_MESSAGE : DATE_UNAVAILABLE_MESSAGE;

  return (
    <div className="grid gap-10 lg:grid-cols-[1.25fr_1fr] lg:gap-14">
      {/* Form */}
      <form ref={formRef} onSubmit={onSubmit} noValidate className="rounded-[4px] border border-sand bg-white p-6 shadow-sm sm:p-10">
        <h2 className="font-serif text-2xl font-semibold text-palm-deep sm:text-3xl">Banquet Enquiry</h2>
        <p className="mt-2 text-sm text-mist">Fields marked * are required. Submitting creates a request — our team confirms your date personally.</p>

        {/* Banquet selection */}
        <fieldset className="mt-8">
          <legend className="field-label">Select Banquet *</legend>
          <div className="grid gap-3 sm:grid-cols-2">
            {banquets.map((b) => {
              const active = banquetId === b.id;
              return (
                <label
                  key={b.id}
                  className={`group flex cursor-pointer items-center gap-4 rounded-[4px] border p-4 transition-all duration-300 ${
                    active
                      ? "border-gold bg-gold-soft/25 shadow-sm"
                      : "border-sand hover:border-gold/60 hover:bg-cream/40"
                  }`}
                >
                  <input
                    type="radio"
                    name="banquet"
                    value={b.id}
                    checked={active}
                    onChange={() => {
                      setBanquetId(b.id);
                      clearError("banquet_id");
                    }}
                    className="sr-only"
                  />
                  <span
                    className={`grid size-10 shrink-0 place-items-center overflow-hidden rounded-[3px] border ${
                      active ? "border-gold" : "border-sand"
                    }`}
                  >
                    <img src={b.images[0]} alt="" loading="lazy" className="h-full w-full object-cover" />
                  </span>
                  <span>
                    <span className={`block text-[14.5px] font-semibold ${active ? "text-palm-deep" : "text-ink"}`}>{b.name}</span>
                    <span className="mt-0.5 block text-xs text-mist">Capacity · {b.capacity}</span>
                  </span>
                  <span
                    className={`ml-auto size-4 shrink-0 rounded-full border-2 transition-all ${
                      active ? "border-gold bg-gold" : "border-sand-dark"
                    }`}
                    aria-hidden
                  />
                </label>
              );
            })}
          </div>
          {fieldErrors.banquet_id && <p className="mt-2 text-sm text-red-700">{fieldErrors.banquet_id}</p>}
        </fieldset>

        {/* Date + type + guests */}
        <div className="mt-7 grid gap-6 sm:grid-cols-2">
          <div>
            <label htmlFor="event_date" className="field-label">Event Date *</label>
            <input
              id="event_date"
              type="date"
              value={eventDate}
              min={new Date().toISOString().slice(0, 10)}
              onChange={(e) => {
                setEventDate(e.target.value);
                clearError("event_date");
              }}
              className="field"
              aria-invalid={Boolean(fieldErrors.event_date)}
            />
            {fieldErrors.event_date && <p className="mt-2 text-sm text-red-700">{fieldErrors.event_date}</p>}
            {/* Availability message */}
            {availability === "checking" && (
              <p className="mt-2 flex items-center gap-2 text-sm text-mist">
                <Loader2 className="size-4 animate-spin" aria-hidden /> Checking availability…
              </p>
            )}
            {availabilityStatus && (
              <p
                role="status"
                className={`mt-2 flex items-start gap-2 rounded-[3px] px-3 py-2 text-[13px] leading-snug ${
                  availability === "available" ? "bg-palm/8 text-palm" : "bg-red-50 text-red-800"
                }`}
              >
                {availability === "available" ? (
                  <CalendarCheck className="mt-0.5 size-4 shrink-0 text-gold" aria-hidden />
                ) : (
                  <CalendarX className="mt-0.5 size-4 shrink-0 text-red-600" aria-hidden />
                )}
                {availabilityMessage}
              </p>
            )}
          </div>
          <div>
            <label htmlFor="event_type" className="field-label">Event Type *</label>
            <select
              id="event_type"
              value={eventType}
              onChange={(e) => {
                setEventType(e.target.value);
                clearError("event_type");
              }}
              className="field cursor-pointer"
              aria-invalid={Boolean(fieldErrors.event_type)}
            >
              <option value="">Select event type…</option>
              {eventTypes.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
            {fieldErrors.event_type && <p className="mt-2 text-sm text-red-700">{fieldErrors.event_type}</p>}
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="guest_count" className="field-label">Number of Guests *</label>
            <input
              id="guest_count"
              type="number"
              min={1}
              max={10000}
              inputMode="numeric"
              value={guestCount}
              onChange={(e) => {
                setGuestCount(e.target.value);
                clearError("guest_count");
              }}
              placeholder="e.g. 150"
              className="field"
              aria-invalid={Boolean(fieldErrors.guest_count)}
            />
            {fieldErrors.guest_count && <p className="mt-2 text-sm text-red-700">{fieldErrors.guest_count}</p>}
          </div>
        </div>

        {/* Contact details */}
        <div className="mt-7 grid gap-6 sm:grid-cols-2">
          <div>
            <label htmlFor="name" className="field-label">Full Name *</label>
            <input
              id="name"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                clearError("customer_name");
              }}
              autoComplete="name"
              placeholder="Your full name"
              className="field"
              aria-invalid={Boolean(fieldErrors.customer_name)}
            />
            {fieldErrors.customer_name && <p className="mt-2 text-sm text-red-700">{fieldErrors.customer_name}</p>}
          </div>
          <div>
            <label htmlFor="phone" className="field-label">Phone Number *</label>
            <input
              id="phone"
              type="tel"
              value={phone}
              onChange={(e) => {
                setPhone(e.target.value);
                clearError("phone");
              }}
              autoComplete="tel"
              placeholder="+91 98765 43210"
              className="field"
              aria-invalid={Boolean(fieldErrors.phone)}
            />
            {fieldErrors.phone && <p className="mt-2 text-sm text-red-700">{fieldErrors.phone}</p>}
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="email" className="field-label">
              Email <span className="normal-case tracking-normal text-mist">(optional)</span>
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                clearError("email");
              }}
              autoComplete="email"
              placeholder="you@example.com"
              className="field"
              aria-invalid={Boolean(fieldErrors.email)}
            />
            {fieldErrors.email && <p className="mt-2 text-sm text-red-700">{fieldErrors.email}</p>}
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="message" className="field-label">
              Additional Requirements <span className="normal-case tracking-normal text-mist">(optional)</span>
            </label>
            <textarea
              id="message"
              rows={4}
              value={message}
              onChange={(e) => {
                setMessage(e.target.value);
                clearError("message");
              }}
              placeholder="Tell us about your event — theme, décor, catering, timing…"
              className="field resize-y"
              aria-invalid={Boolean(fieldErrors.message)}
            />
            {fieldErrors.message && <p className="mt-2 text-sm text-red-700">{fieldErrors.message}</p>}
          </div>
        </div>

        {/* Submit */}
        <div className="mt-9 flex flex-col gap-4">
          <button
            type="submit"
            disabled={submitState === "submitting"}
            className="inline-flex cursor-pointer items-center justify-center gap-2.5 rounded-[2px] bg-gold px-8 py-4 text-[11.5px] font-semibold uppercase tracking-[0.2em] text-palm-deep shadow-sm transition-all duration-300 hover:bg-gold-light disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitState === "submitting" ? (
              <>
                <Loader2 className="size-4 animate-spin" aria-hidden />
                Sending Enquiry…
              </>
            ) : (
              <>
                <Send className="size-4" strokeWidth={1.75} aria-hidden />
                Submit Enquiry
              </>
            )}
          </button>
          {submitState === "error" && (
            <div ref={errorRef} role="alert" className="rounded-[3px] border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
              {submitError}
            </div>
          )}
          <p className="flex items-center justify-center gap-2 text-xs text-mist">
            <ShieldCheck className="size-4 text-gold" strokeWidth={1.5} aria-hidden />
            Your details are used only to respond to this enquiry.
          </p>
        </div>
      </form>

      {/* Sidebar */}
      <aside className="space-y-6 lg:sticky lg:top-28 lg:self-start">
        <div className="rounded-[4px] border border-sand bg-cream/60 p-7">
          <h3 className="font-serif text-xl font-semibold text-palm-deep">What Happens Next</h3>
          <ol className="mt-5 space-y-5">
            {[
              { t: "Request received", d: `Your enquiry is sent to the ${storeName} events team.` },
              { t: "Team reviews", d: "We check your date, guest count and requirements." },
              { t: "Personal confirmation", d: "We call or write to confirm — your date is only booked once we confirm it." },
            ].map((s, i) => (
              <li key={s.t} className="flex gap-4">
                <span className="grid size-8 shrink-0 place-items-center rounded-full border border-gold/60 font-serif text-sm italic text-gold">
                  {i + 1}
                </span>
                <div>
                  <p className="text-[14px] font-semibold text-palm-deep">{s.t}</p>
                  <p className="mt-0.5 text-[13px] leading-relaxed text-mist">{s.d}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
        <div className="rounded-[4px] border border-gold/40 bg-white p-7">
          <div className="flex items-start gap-3">
            <Info className="mt-0.5 size-5 shrink-0 text-gold" strokeWidth={1.5} aria-hidden />
            <p className="text-[13px] leading-relaxed text-mist">
              Submitting this form is an <strong className="text-palm-deep">enquiry, not a confirmation</strong>.
              If two enquiries arrive for the same date, the date goes to the booking confirmed first.
            </p>
          </div>
          {selectedBanquet && (
            <p className="mt-5 border-t border-sand/70 pt-5 text-[13px] text-mist">
              You&apos;re enquiring about <strong className="text-palm-deep">{selectedBanquet.name}</strong>.
            </p>
          )}
        </div>
      </aside>
    </div>
  );
}