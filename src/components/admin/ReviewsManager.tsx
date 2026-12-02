"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, Star, CheckCircle2, XCircle, Trash2 } from "lucide-react";
import type { Review, ReviewStatus } from "@/lib/types";
import ConfirmDialog from "./ConfirmDialog";
import { formatDateTime } from "@/lib/format";

function Stars({ rating }: { rating: number }) {
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          className={`size-3.5 ${n <= rating ? "fill-gold text-gold" : "fill-transparent text-sand-dark"}`}
          strokeWidth={1.5}
          aria-hidden
        />
      ))}
    </span>
  );
}

const STATUS_STYLES: Record<ReviewStatus, string> = {
  PENDING: "border-amber-500/50 bg-amber-50 text-amber-800",
  APPROVED: "border-palm/40 bg-palm/10 text-palm",
  REJECTED: "border-red-300 bg-red-50 text-red-700",
};

function StatusPill({ status }: { status: ReviewStatus }) {
  return (
    <span className={`inline-flex items-center rounded-full border px-3 py-1 text-[10.5px] font-semibold uppercase tracking-[0.14em] ${STATUS_STYLES[status]}`}>
      {status}
    </span>
  );
}

export default function ReviewsManager({ initialReviews }: { initialReviews: Review[] }) {
  const router = useRouter();
  const [reviews, setReviews] = useState(initialReviews);
  const [statusFilter, setStatusFilter] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [actingId, setActingId] = useState<number | null>(null);
  const [actionError, setActionError] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<Review | null>(null);
  const [deleting, setDeleting] = useState(false);
  const searchTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => setReviews(initialReviews), [initialReviews]);

  const fetchReviews = useCallback(
    (status: string, query: string) => {
      setLoading(true);
      const params = new URLSearchParams();
      if (status) params.set("status", status);
      if (query) params.set("search", query);
      fetch(`/api/admin/reviews?${params.toString()}`)
        .then((res) => (res.ok ? res.json() : Promise.reject()))
        .then((data: { reviews: Review[] }) => {
          setReviews(data.reviews);
          setLoading(false);
        })
        .catch(() => setLoading(false));
    },
    []
  );

  const updateStatus = (value: string) => {
    setStatusFilter(value);
    fetchReviews(value, search);
  };

  const updateSearch = (value: string) => {
    setSearch(value);
    if (searchTimer.current) clearTimeout(searchTimer.current);
    searchTimer.current = setTimeout(() => fetchReviews(statusFilter, value), 350);
  };

  const moderate = async (review: Review, action: "approve" | "reject") => {
    setActingId(review.id);
    setActionError("");
    try {
      const res = await fetch(`/api/admin/reviews/${review.id}/status`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setActionError(data.error ?? "Something went wrong.");
        return;
      }
      fetchReviews(statusFilter, search);
      router.refresh();
    } catch {
      setActionError("Network error — please try again.");
    } finally {
      setActingId(null);
    }
  };

  const runDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    setActionError("");
    try {
      const res = await fetch(`/api/admin/reviews/${deleteTarget.id}`, { method: "DELETE" });
      if (!res.ok) {
        const data = (await res.json()) as { error?: string };
        setDeleting(false);
        setActionError(data.error ?? "Something went wrong.");
        return;
      }
      setDeleteTarget(null);
      setDeleting(false);
      fetchReviews(statusFilter, search);
      router.refresh();
    } catch {
      setDeleting(false);
      setActionError("Network error — please try again.");
    }
  };

  return (
    <div className="space-y-5">
      {/* Filters */}
      <div className="rounded-[4px] border border-sand bg-white p-5 shadow-sm">
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="f-review-status" className="field-label">Status</label>
            <select
              id="f-review-status"
              value={statusFilter}
              onChange={(e) => updateStatus(e.target.value)}
              className="field cursor-pointer"
            >
              <option value="">All statuses</option>
              {(["PENDING", "APPROVED", "REJECTED"] as ReviewStatus[]).map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="f-review-search" className="field-label">Search</label>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-mist/60" strokeWidth={1.5} aria-hidden />
              <input
                id="f-review-search"
                type="text"
                value={search}
                onChange={(e) => updateSearch(e.target.value)}
                placeholder="Name or review text…"
                className="field pl-9"
              />
            </div>
          </div>
        </div>
        <p className="mt-4 text-xs text-mist">
          {loading ? "Loading…" : `${reviews.length} review${reviews.length === 1 ? "" : "s"}`}
        </p>
      </div>

      {actionError && (
        <p role="alert" className="rounded-[3px] border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {actionError}
        </p>
      )}

      {/* Table */}
      <div className="overflow-hidden rounded-[4px] border border-sand bg-white shadow-sm">
        {reviews.length === 0 ? (
          <p className="px-6 py-12 text-center text-sm text-mist">
            {loading ? "Loading reviews…" : "No reviews match these filters. Guest reviews submitted on the website appear here for approval."}
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left">
              <thead>
                <tr className="border-b border-sand/70 bg-cream/50 text-[10.5px] uppercase tracking-[0.16em] text-mist">
                  <th scope="col" className="px-5 py-3.5 font-semibold">Customer</th>
                  <th scope="col" className="px-5 py-3.5 font-semibold">Rating</th>
                  <th scope="col" className="px-5 py-3.5 font-semibold">Event</th>
                  <th scope="col" className="px-5 py-3.5 font-semibold">Review</th>
                  <th scope="col" className="px-5 py-3.5 font-semibold">Status</th>
                  <th scope="col" className="px-5 py-3.5 font-semibold">Submitted</th>
                  <th scope="col" className="px-5 py-3.5 font-semibold"><span className="sr-only">Actions</span></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sand/60">
                {reviews.map((r) => (
                  <tr key={r.id} className="align-top transition-colors hover:bg-cream/40">
                    <td className="px-5 py-4 text-[14px] font-semibold text-ink">{r.customer_name}</td>
                    <td className="px-5 py-4"><Stars rating={r.rating} /></td>
                    <td className="px-5 py-4 text-[13px] text-mist">{r.event_type || "—"}</td>
                    <td className="max-w-md px-5 py-4 text-[13.5px] leading-relaxed text-mist">“{r.comment}”</td>
                    <td className="px-5 py-4"><StatusPill status={r.status} /></td>
                    <td className="px-5 py-4 text-[12.5px] text-mist">{formatDateTime(r.created_at)}</td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        {r.status !== "APPROVED" && (
                          <button
                            type="button"
                            onClick={() => moderate(r, "approve")}
                            disabled={actingId === r.id}
                            title="Approve review"
                            aria-label={`Approve review by ${r.customer_name}`}
                            className="grid size-9 cursor-pointer place-items-center rounded-[3px] border border-palm/40 text-palm transition-colors hover:bg-palm hover:text-ivory disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            <CheckCircle2 className="size-4" strokeWidth={1.5} aria-hidden />
                          </button>
                        )}
                        {r.status !== "REJECTED" && (
                          <button
                            type="button"
                            onClick={() => moderate(r, "reject")}
                            disabled={actingId === r.id}
                            title="Reject review"
                            aria-label={`Reject review by ${r.customer_name}`}
                            className="grid size-9 cursor-pointer place-items-center rounded-[3px] border border-red-300 text-red-700 transition-colors hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            <XCircle className="size-4" strokeWidth={1.5} aria-hidden />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(r)}
                          title="Delete review"
                          aria-label={`Delete review by ${r.customer_name}`}
                          className="grid size-9 cursor-pointer place-items-center rounded-[3px] border border-sand-dark/50 text-mist transition-colors hover:border-red-300 hover:bg-red-50 hover:text-red-700"
                        >
                          <Trash2 className="size-4" strokeWidth={1.5} aria-hidden />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {deleteTarget && (
        <ConfirmDialog
          open
          loading={deleting}
          tone="danger"
          title="Delete this review?"
          message={`This permanently removes the review by ${deleteTarget.customer_name}. This cannot be undone.`}
          confirmLabel="Delete Review"
          onConfirm={runDelete}
          onCancel={() => setDeleteTarget(null)}
        />
      )}
    </div>
  );
}