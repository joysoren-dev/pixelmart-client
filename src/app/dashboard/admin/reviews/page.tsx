"use client";

import { useEffect, useState } from "react";
import { Star, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import { TableSkeleton } from "@/components/shared/Skeletons";
import EmptyState from "@/components/shared/EmptyState";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";

interface AdminReview {
  _id: string;
  rating: number;
  comment: string;
  productName?: string;
  buyerName?: string;
  isRemovedByAdmin?: boolean;
  moderationReason?: string;
}

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState<AdminReview[]>([]);
  const [loading, setLoading] = useState(true);
  const [target, setTarget] = useState<AdminReview | null>(null);
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    apiFetch<{ reviews?: AdminReview[] } | AdminReview[]>("/api/admin/reviews")
      .then((res) => {
        if (!active) return;
        setReviews(Array.isArray(res) ? res : res.reviews || []);
      })
      .catch(() => active && setReviews([]))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  async function handleRemove() {
    if (!target || !reason.trim() || busy) return;
    setBusy(true);
    toast.loading("Removing review...", { id: `rev-mod-${target._id}` });
    try {
      await apiFetch(`/api/admin/reviews/${target._id}/remove`, {
        method: "PATCH",
        body: JSON.stringify({ moderationReason: reason.trim() }),
      });
      setReviews((prev) =>
        prev.map((r) =>
          r._id === target._id
            ? { ...r, isRemovedByAdmin: true, moderationReason: reason.trim() }
            : r,
        ),
      );
      toast.success("Review removed with moderation reason.", {
        id: `rev-mod-${target._id}`,
      });
      setTarget(null);
      setReason("");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Moderation failed.", {
        id: `rev-mod-${target._id}`,
      });
    } finally {
      setBusy(false);
    }
  }

  if (loading) return <TableSkeleton rows={5} cols={4} />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold">Reviews Moderation</h1>
        <p className="text-sm text-[var(--text-muted)]">
          Inspect buyer feedback and remove policy-violating reviews with a
          reason.
        </p>
      </div>

      {reviews.length === 0 ? (
        <EmptyState
          title="No reviews to moderate"
          description="Submitted product reviews will appear here."
        />
      ) : (
        <div className="space-y-3">
          {reviews.map((rev) => (
            <div
              key={rev._id}
              className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 flex flex-wrap items-start justify-between gap-4"
            >
              <div className="space-y-1.5 max-w-2xl">
                <div className="flex items-center gap-2 text-sm font-semibold">
                  <span>{rev.productName || "Digital Asset"}</span>
                  <span className="inline-flex items-center gap-1 text-amber-500">
                    <Star className="w-3.5 h-3.5 fill-current" />
                    {rev.rating}
                  </span>
                  {rev.isRemovedByAdmin && (
                    <span className="px-2 py-0.5 rounded-full text-xs bg-rose-500/10 text-rose-600">
                      Removed
                    </span>
                  )}
                </div>
                <p className="text-sm text-[var(--text-muted)]">
                  {rev.comment}
                </p>
                {rev.moderationReason && (
                  <p className="text-xs text-rose-600 dark:text-rose-400">
                    Reason: {rev.moderationReason}
                  </p>
                )}
              </div>

              {!rev.isRemovedByAdmin && (
                <button
                  type="button"
                  onClick={() => {
                    setTarget(rev);
                    setReason("");
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-rose-500/30 text-rose-600 hover:bg-rose-500/10 text-xs font-medium cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Remove
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {target && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 space-y-4">
            <h2 className="text-lg font-bold">Remove Review</h2>
            <textarea
              rows={3}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Explain why this review is being removed..."
              className="w-full p-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setTarget(null)}
                className="px-4 py-2 rounded-xl border border-[var(--border-subtle)] text-sm cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={!reason.trim() || busy}
                onClick={() => setReason((prev) => prev)}
                onClickCapture={handleRemove}
                className="px-4 py-2 rounded-xl bg-rose-600 text-white text-sm disabled:opacity-60 cursor-pointer"
              >
                Confirm Remove
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={false}
        title=""
        description=""
        onCancel={() => {}}
        onConfirm={() => {}}
      />
    </div>
  );
}
