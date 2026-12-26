"use client";

import { useEffect, useMemo, useState } from "react";
import { Star } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { TableSkeleton } from "@/components/shared/Skeletons";
import EmptyState from "@/components/shared/EmptyState";

interface SellerReviewItem {
  _id: string;
  productId?: string;
  productName?: string;
  productTitle?: string;
  reviewerName?: string;
  buyerName?: string;
  rating: number;
  comment: string;
  createdAt?: string;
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

export default function SellerReviewsPage() {
  const [reviews, setReviews] = useState<SellerReviewItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function load() {
      setLoading(true);
      setErrorMsg(null);
      try {
        const res = await apiFetch<unknown>(
          "/api/reviews/seller/product-reviews",
        );
        if (!active) return;
        const list = unwrapArray<SellerReviewItem>(res, [
          "reviews",
          "items",
          "data",
        ]);
        setReviews(list);
      } catch (err) {
        if (!active) return;
        setReviews([]);
        setErrorMsg(
          err instanceof Error ? err.message : "Could not load seller reviews.",
        );
      } finally {
        if (active) setLoading(false);
      }
    }

    load();
    return () => {
      active = false;
    };
  }, []);

  const averageRating = useMemo(() => {
    if (reviews.length === 0) return 0;
    const sum = reviews.reduce((acc, r) => acc + (Number(r.rating) || 0), 0);
    return sum / reviews.length;
  }, [reviews]);

  if (loading) return <TableSkeleton rows={4} cols={3} />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold">Seller Reviews</h1>
          <p className="text-sm text-[var(--text-muted)]">
            Buyer ratings and feedback on your published assets.
          </p>
        </div>

        <div className="flex items-center gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2.5 text-sm">
          <span className="inline-flex items-center gap-1 font-semibold text-amber-500">
            <Star className="w-4 h-4 fill-current" />
            {averageRating.toFixed(1)}
          </span>
          <span className="text-[var(--text-muted)]">
            {reviews.length} {reviews.length === 1 ? "review" : "reviews"}
          </span>
        </div>
      </div>

      {errorMsg ? (
        <EmptyState title="Unable to load reviews" description={errorMsg} />
      ) : reviews.length === 0 ? (
        <EmptyState
          title="No reviews yet"
          description="When buyers review your published products, their ratings and feedback will appear here."
        />
      ) : (
        <div className="space-y-3">
          {reviews.map((rev) => (
            <div
              key={rev._id}
              className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-2"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="space-y-0.5">
                  <p className="font-semibold">
                    {rev.productName || rev.productTitle || "Digital Asset"}
                  </p>
                  <p className="text-xs text-[var(--text-muted)]">
                    By {rev.reviewerName || rev.buyerName || "Verified Buyer"}
                    {rev.createdAt
                      ? ` • ${new Date(rev.createdAt).toLocaleDateString()}`
                      : ""}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 text-sm font-semibold text-amber-500">
                  <Star className="w-4 h-4 fill-current" />
                  {Number(rev.rating || 0).toFixed(1)}
                </span>
              </div>
              <p className="text-sm text-[var(--text-muted)] leading-relaxed">
                {rev.comment}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
