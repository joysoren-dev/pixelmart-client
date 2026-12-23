"use client";

import { useEffect, useState } from "react";
import { Star, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import { TableSkeleton } from "@/components/shared/Skeletons";
import EmptyState from "@/components/shared/EmptyState";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";

interface BuyerReview {
  _id: string;
  rating: number;
  comment: string;
  productName?: string;
  isRemovedByAdmin?: boolean;
  moderationReason?: string;
}

export default function BuyerReviewsPage() {
  const [reviews, setReviews] = useState<BuyerReview[]>([]);
  const [loading, setLoading] = useState(true);
  const [target, setTarget] = useState<BuyerReview | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    apiFetch<{ reviews?: BuyerReview[] } | BuyerReview[]>(
      "/api/reviews/buyer/my-reviews",
    )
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

  async function handleDelete() {
    if (!target || busy) return;
    setBusy(true);
    toast.loading("Deleting review...", { id: `del-rev-${target._id}` });
    try {
      await apiFetch(`/api/reviews/${target._id}`, { method: "DELETE" });
      setReviews((prev) => prev.filter((r) => r._id !== target._id));
      toast.success("Review deleted.", { id: `del-rev-${target._id}` });
      setTarget(null);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Delete failed.", {
        id: `del-rev-${target._id}`,
      });
    } finally {
      setBusy(false);
    }
  }

  if (loading) return <TableSkeleton rows={4} cols={3} />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold">My Reviews</h1>
        <p className="text-sm text-[var(--text-muted)]">
          Manage ratings and feedback you submitted for purchased products.
        </p>
      </div>

      {reviews.length === 0 ? (
        <EmptyState
          title="No reviews yet"
          description="After purchasing an asset, you can leave a verified review from its product page."
        />
      ) : (
        <div className="space-y-3">
          {reviews.map((rev) => (
            <div
              key={rev._id}
              className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 flex flex-wrap items-start justify-between gap-4"
            >
              <div className="space-y-1 max-w-2xl">
                <div className="flex items-center gap-2">
                  <p className="font-semibold">
                    {rev.productName || "Digital Asset"}
                  </p>
                  <span className="inline-flex items-center gap-1 text-sm text-amber-500">
                    <Star className="w-4 h-4 fill-current" />
                    {rev.rating}
                  </span>
                </div>
                <p className="text-sm text-[var(--text-muted)]">
                  {rev.comment}
                </p>
                {rev.isRemovedByAdmin && (
                  <p className="text-xs text-rose-600 dark:text-rose-400">
                    Removed by admin
                    {rev.moderationReason ? `: ${rev.moderationReason}` : "."}
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={() => setTarget(rev)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-rose-500/30 text-rose-600 hover:bg-rose-500/10 text-xs font-medium cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Delete
              </button>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(target)}
        title="Delete your review?"
        description={
          target
            ? `Remove your rating for "${target.productName || "this asset"}"?`
            : ""
        }
        confirmLabel="Delete Review"
        loading={busy}
        onCancel={() => setTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
