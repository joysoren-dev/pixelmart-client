"use client";

import { useCallback, useEffect, useState } from "react";
import { Pencil, Plus, Star, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import { TableSkeleton } from "@/components/shared/Skeletons";
import EmptyState from "@/components/shared/EmptyState";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";

interface BuyerReview {
  _id: string;
  productId?: string;
  rating: number;
  comment: string;
  productName?: string;
  isRemovedByAdmin?: boolean;
  moderationReason?: string;
}

interface PurchasedItemOption {
  productId: string;
  productName: string;
}

function unwrapArray<T>(raw: unknown, keys: string[]): T[] {
  if (Array.isArray(raw)) return raw as T[];
  if (raw && typeof raw === "object") {
    const obj = raw as Record<string, unknown>;
    for (const k of keys) {
      if (Array.isArray(obj[k])) return obj[k] as T[];
    }
    if (obj.data && typeof obj.data === "object") {
      const inner = obj.data as Record<string, unknown>;
      for (const k of keys) {
        if (Array.isArray(inner[k])) return inner[k] as T[];
      }
    }
  }
  return [];
}

function buildPurchasedItems(
  orders: Record<string, unknown>[],
): PurchasedItemOption[] {
  const map = new Map<string, string>();
  for (const order of orders) {
    const status = String(
      order.orderStatus || order.paymentStatus || order.status || "",
    ).toLowerCase();
    if (status && !["completed", "paid", "delivered"].includes(status)) {
      continue;
    }
    const items = Array.isArray(order.items) ? order.items : [];
    for (const it of items) {
      if (!it || typeof it !== "object") continue;
      const itemObj = it as Record<string, unknown>;
      const pid = String(
        itemObj.productId || itemObj._id || itemObj.id || "",
      ).trim();
      if (!pid) continue;
      const title =
        String(
          itemObj.title || itemObj.productName || itemObj.name || "",
        ).trim() || "Digital Asset";
      if (!map.has(pid)) map.set(pid, title);
    }
  }

  return Array.from(map.entries()).map(([productId, productName]) => ({
    productId,
    productName,
  }));
}

export default function BuyerReviewsPage() {
  const [reviews, setReviews] = useState<BuyerReview[]>([]);
  const [purchasedItems, setPurchasedItems] = useState<PurchasedItemOption[]>(
    [],
  );
  const [loading, setLoading] = useState(true);

  const [deleteTarget, setDeleteTarget] = useState<BuyerReview | null>(null);
  const [deleting, setDeleting] = useState(false);

  const [editorOpen, setEditorOpen] = useState(false);
  const [editingReview, setEditingReview] = useState<BuyerReview | null>(null);
  const [selectedProductId, setSelectedProductId] = useState("");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [saving, setSaving] = useState(false);

  const refreshData = useCallback(async () => {
    try {
      const [revRes, ordersRes] = await Promise.allSettled([
        apiFetch<unknown>("/api/reviews/buyer/my-reviews"),
        apiFetch<unknown>("/api/orders/buyer/my-purchases"),
      ]);

      const revList =
        revRes.status === "fulfilled"
          ? unwrapArray<BuyerReview>(revRes.value, ["reviews", "items", "data"])
          : [];
      setReviews(revList);

      const orders =
        ordersRes.status === "fulfilled"
          ? unwrapArray<Record<string, unknown>>(ordersRes.value, [
              "orders",
              "items",
              "data",
            ])
          : [];
      setPurchasedItems(buildPurchasedItems(orders));
    } catch {
      setReviews([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const [revRes, ordersRes] = await Promise.allSettled([
          apiFetch<unknown>("/api/reviews/buyer/my-reviews"),
          apiFetch<unknown>("/api/orders/buyer/my-purchases"),
        ]);

        if (!active) return;

        const revList =
          revRes.status === "fulfilled"
            ? unwrapArray<BuyerReview>(revRes.value, [
                "reviews",
                "items",
                "data",
              ])
            : [];
        setReviews(revList);

        const orders =
          ordersRes.status === "fulfilled"
            ? unwrapArray<Record<string, unknown>>(ordersRes.value, [
                "orders",
                "items",
                "data",
              ])
            : [];
        setPurchasedItems(buildPurchasedItems(orders));
      } catch {
        if (active) setReviews([]);
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  function openCreateModal() {
    const reviewedIds = new Set(
      reviews.map((r) => String(r.productId || "")).filter(Boolean),
    );
    const firstAvailable =
      purchasedItems.find((p) => !reviewedIds.has(p.productId)) ||
      purchasedItems[0];

    setEditingReview(null);
    setSelectedProductId(firstAvailable?.productId || "");
    setRating(5);
    setComment("");
    setEditorOpen(true);
  }

  function openEditModal(rev: BuyerReview) {
    setEditingReview(rev);
    setSelectedProductId(rev.productId || "");
    setRating(Number(rev.rating) || 5);
    setComment(rev.comment || "");
    setEditorOpen(true);
  }

  async function handleSaveReview(e: React.FormEvent) {
    e.preventDefault();
    if (saving) return;

    const cleanComment = comment.trim();
    if (cleanComment.length < 3) {
      toast.error("Please write a short review comment.", { id: "rev-val" });
      return;
    }

    setSaving(true);
    const toastId = editingReview
      ? `upd-rev-${editingReview._id}`
      : "create-rev";
    toast.loading(
      editingReview ? "Updating review..." : "Submitting review...",
      { id: toastId },
    );

    try {
      if (editingReview) {
        await apiFetch(`/api/reviews/${editingReview._id}`, {
          method: "PATCH",
          body: JSON.stringify({ rating, comment: cleanComment }),
        });
        toast.success("Review updated.", { id: toastId });
      } else {
        if (!selectedProductId) {
          throw new Error("Select a purchased product to review.");
        }
        await apiFetch("/api/reviews", {
          method: "POST",
          body: JSON.stringify({
            productId: selectedProductId,
            rating,
            comment: cleanComment,
          }),
        });
        toast.success("Review submitted.", { id: toastId });
      }

      setEditorOpen(false);
      setEditingReview(null);
      await refreshData();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not save review.",
        { id: toastId },
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!deleteTarget || deleting) return;
    setDeleting(true);
    const toastId = `del-rev-${deleteTarget._id}`;
    toast.loading("Deleting review...", { id: toastId });
    try {
      await apiFetch(`/api/reviews/${deleteTarget._id}`, { method: "DELETE" });
      setReviews((prev) => prev.filter((r) => r._id !== deleteTarget._id));
      toast.success("Review deleted.", { id: toastId });
      setDeleteTarget(null);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Delete failed.", {
        id: toastId,
      });
    } finally {
      setDeleting(false);
    }
  }

  if (loading) return <TableSkeleton rows={4} cols={3} />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold">My Reviews</h1>
          <p className="text-sm text-[var(--text-muted)]">
            Create, edit, or delete verified reviews for purchased products.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-sm font-medium text-white cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Write Review
        </button>
      </div>

      {reviews.length === 0 ? (
        <EmptyState
          title="No reviews yet"
          description="After purchasing an asset, you can submit a verified review here or from its product page."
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

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => openEditModal(rev)}
                  disabled={Boolean(rev.isRemovedByAdmin)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[var(--border-subtle)] hover:bg-[var(--bg-tint)] text-xs font-medium cursor-pointer disabled:opacity-50"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(rev)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-rose-500/30 text-rose-600 hover:bg-rose-500/10 text-xs font-medium cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {editorOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">
                {editingReview ? "Edit Review" : "Write a Verified Review"}
              </h2>
              <button
                type="button"
                onClick={() => setEditorOpen(false)}
                className="p-1 rounded-lg hover:bg-[var(--bg-tint)] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveReview} className="space-y-4">
              {!editingReview && (
                <div className="space-y-1">
                  <label className="text-xs font-medium text-[var(--text-muted)]">
                    Purchased Product
                  </label>
                  {purchasedItems.length > 0 ? (
                    <select
                      value={selectedProductId}
                      onChange={(e) => setSelectedProductId(e.target.value)}
                      className="w-full h-10 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-sm"
                    >
                      {purchasedItems.map((item) => (
                        <option key={item.productId} value={item.productId}>
                          {item.productName}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      type="text"
                      required
                      value={selectedProductId}
                      onChange={(e) => setSelectedProductId(e.target.value)}
                      placeholder="Purchased Product ID"
                      className="w-full h-10 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-sm"
                    />
                  )}
                </div>
              )}

              <div className="space-y-1">
                <label className="text-xs font-medium text-[var(--text-muted)]">
                  Rating (1–5)
                </label>
                <select
                  value={rating}
                  onChange={(e) => setRating(Number(e.target.value))}
                  className="w-full h-10 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-sm"
                >
                  {[5, 4, 3, 2, 1].map((n) => (
                    <option key={n} value={n}>
                      {n} Stars
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium text-[var(--text-muted)]">
                  Comment
                </label>
                <textarea
                  rows={4}
                  required
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Share your experience with this digital asset..."
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 text-sm"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditorOpen(false)}
                  className="px-4 py-2 rounded-xl border border-[var(--border-subtle)] text-sm cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  aria-busy={saving}
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-sm font-medium text-white cursor-pointer disabled:opacity-60"
                >
                  {saving ? "Saving..." : "Save Review"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete your review?"
        description={
          deleteTarget
            ? `Remove your rating for "${deleteTarget.productName || "this asset"}"?`
            : ""
        }
        confirmLabel="Delete Review"
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
