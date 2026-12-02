"use client";

import { useState } from "react";
import { Star, Send, CheckCircle2 } from "lucide-react";
import { REVIEW_SUCCESS_MESSAGE } from "@/lib/site";

export default function ReviewForm({
  eventTypes,
  storeName,
}: {
  eventTypes: readonly string[];
  storeName: string;
}) {
  const [name, setName] = useState("");
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [eventType, setEventType] = useState("");
  const [comment, setComment] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (rating === 0) {
      setError("Please select a rating.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer_name: name,
          rating,
          event_type: eventType,
          comment,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error ?? "Something went wrong — please try again.");
        setSubmitting(false);
        return;
      }
      setDone(true);
    } catch {
      setError("Network error — please try again.");
      setSubmitting(false);
    }
  };

  if (done) {
    return (
      <div className="rounded-[4px] border border-palm/30 bg-palm/8 p-8 text-center sm:p-10">
        <CheckCircle2 className="mx-auto size-10 text-palm" strokeWidth={1.25} aria-hidden />
        <h3 className="mt-4 font-serif text-2xl font-semibold text-palm-deep">Thank you!</h3>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-mist">{REVIEW_SUCCESS_MESSAGE}</p>
        <button
          type="button"
          onClick={() => {
            setDone(false);
            setName("");
            setRating(0);
            setEventType("");
            setComment("");
          }}
          className="mt-6 cursor-pointer text-[11px] font-semibold uppercase tracking-[0.2em] text-gold hover:text-palm"
        >
          Write another review
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="grid gap-5 sm:grid-cols-2" noValidate>
      <div>
        <label htmlFor="review-name" className="field-label">Your name</label>
        <input
          id="review-name"
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Full name"
          className="field"
          required
          maxLength={80}
        />
      </div>
      <div>
        <label htmlFor="review-event" className="field-label">Event (optional)</label>
        <select
          id="review-event"
          value={eventType}
          onChange={(e) => setEventType(e.target.value)}
          className="field cursor-pointer"
        >
          <option value="">Select an event…</option>
          {eventTypes.map((t) => (
            <option key={t} value={t}>{t}</option>
          ))}
        </select>
      </div>
      <div className="sm:col-span-2">
        <span className="field-label">Your rating</span>
        <div className="flex items-center gap-1.5" role="radiogroup" aria-label="Your rating">
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              role="radio"
              aria-checked={rating === n}
              aria-label={`${n} star${n === 1 ? "" : "s"}`}
              onMouseEnter={() => setHoverRating(n)}
              onMouseLeave={() => setHoverRating(0)}
              onClick={() => setRating(n)}
              className="cursor-pointer p-1 transition-transform duration-150 hover:scale-110 focus-visible:outline-2 focus-visible:outline-gold"
            >
              <Star
                className={`size-7 transition-colors duration-150 ${n <= (hoverRating || rating) ? "fill-gold text-gold" : "fill-transparent text-sand-dark"}`}
                strokeWidth={1.5}
                aria-hidden
              />
            </button>
          ))}
          <span className="ml-3 text-sm text-mist" aria-live="polite">
            {rating === 0 ? "Tap a star to rate" : `${rating} of 5`}
          </span>
        </div>
      </div>
      <div className="sm:col-span-2">
        <label htmlFor="review-comment" className="field-label">Your review</label>
        <textarea
          id="review-comment"
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder={`Tell us about your experience at ${storeName}…`}
          rows={4}
          className="field resize-y"
          required
          maxLength={1000}
        />
      </div>
      {error && (
        <p role="alert" className="sm:col-span-2 rounded-[3px] border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </p>
      )}
      <div className="sm:col-span-2">
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex cursor-pointer items-center gap-2.5 rounded-[2px] bg-palm px-7 py-3.5 text-[11.5px] font-semibold uppercase tracking-[0.2em] text-ivory shadow-sm transition-colors duration-300 hover:bg-palm-dark disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Send className="size-4" strokeWidth={1.5} aria-hidden />
          {submitting ? "Submitting…" : "Submit Review"}
        </button>
        <p className="mt-3 text-xs leading-relaxed text-mist">
          Reviews are shown on the website once approved by our team.
        </p>
      </div>
    </form>
  );
}