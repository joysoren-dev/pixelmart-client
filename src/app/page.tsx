"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ShieldCheck, Layers, Sparkles, ArrowRight, Star } from "lucide-react";
import HeroSection from "@/components/home/HeroSection";
import AIRecommendationSection from "@/components/home/AIRecommendationSection";
import ProductCard from "@/components/shared/ProductCard";
import EmptyState from "@/components/shared/EmptyState";
import { SkeletonGrid } from "@/components/shared/Skeletons";
import { MotionWrapper } from "@/components/motion/MotionWrapper";
import { apiFetch, type ProductItem } from "@/lib/api";

type HomeReview = {
  id: string;
  reviewerName: string;
  rating: number;
  comment: string;
  productName: string;
  productHref: string;
};

function normalizeProducts(payload: unknown): ProductItem[] {
  if (Array.isArray(payload)) return payload as ProductItem[];
  if (payload && typeof payload === "object") {
    const obj = payload as Record<string, unknown>;
    if (Array.isArray(obj.data)) return obj.data as ProductItem[];
    if (Array.isArray(obj.products)) return obj.products as ProductItem[];
    if (Array.isArray(obj.items)) return obj.items as ProductItem[];
    if (obj.data && typeof obj.data === "object") {
      const dataObj = obj.data as Record<string, unknown>;
      if (Array.isArray(dataObj.products)) {
        return dataObj.products as ProductItem[];
      }
      if (Array.isArray(dataObj.items)) return dataObj.items as ProductItem[];
    }
  }
  return [];
}

function normalizeReviews(payload: unknown): HomeReview[] {
  const rawList = Array.isArray(payload)
    ? payload
    : payload && typeof payload === "object"
      ? Array.isArray((payload as Record<string, unknown>).data)
        ? (payload as Record<string, unknown>).data
        : ((payload as Record<string, unknown>).reviews ??
          (payload as Record<string, unknown>).items ??
          (
            (payload as Record<string, unknown>).data as
              | Record<string, unknown>
              | undefined
          )?.reviews)
      : null;

  if (!Array.isArray(rawList) || rawList.length === 0) return [];

  return rawList.slice(0, 6).map((item, idx) => {
    const r = (item || {}) as Record<string, unknown>;
    const productObj =
      r.product && typeof r.product === "object"
        ? (r.product as Record<string, unknown>)
        : null;
    const productId = String(r.productId || productObj?._id || "");
    const productName = String(
      r.productName ||
        productObj?.title ||
        productObj?.name ||
        r.title ||
        "Digital Asset",
    );

    return {
      id: String(r._id || r.id || `rev-${idx}`),
      reviewerName: String(
        r.reviewerName || r.userName || r.authorName || "Verified Buyer",
      ),
      rating: Math.min(5, Math.max(1, Number(r.rating ?? 5) || 5)),
      comment: String(
        r.comment ||
          r.review ||
          "Great quality digital asset and smooth delivery.",
      ),
      productName,
      productHref: productId
        ? `/products/${productId}`
        : `/explore?search=${encodeURIComponent(productName)}`,
    };
  });
}

export default function HomePage() {
  const [featured, setFeatured] = useState<ProductItem[]>([]);
  const [trending, setTrending] = useState<ProductItem[]>([]);
  const [reviews, setReviews] = useState<HomeReview[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const [featRes, trendRes] = await Promise.all([
          apiFetch<unknown>("/api/products/featured"),
          apiFetch<unknown>("/api/products/trending"),
        ]);
        if (!active) return;

        const featList = normalizeProducts(featRes);
        const trendList = normalizeProducts(trendRes);
        setFeatured(featList.slice(0, 6));
        setTrending(trendList.slice(0, 6));
      } catch {
        if (!active) return;
        setFeatured([]);
        setTrending([]);
      } finally {
        if (active) setLoading(false);
      }

      try {
        const revRes = await apiFetch<unknown>("/api/reviews?limit=6");
        if (!active) return;
        setReviews(normalizeReviews(revRes));
      } catch {
        if (!active) return;
        setReviews([]);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="space-y-4">
      <HeroSection />

      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-14 space-y-6">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              Curated Selection
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold">
              Featured Products
            </h2>
          </div>
          <Link
            href="/explore"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-indigo-600 dark:text-indigo-400 hover:underline"
          >
            View all <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {loading ? (
          <SkeletonGrid count={3} />
        ) : featured.length === 0 ? (
          <EmptyState
            title="No featured products yet"
            description="Approved products from the marketplace will appear here."
            action={
              <Link
                href="/explore"
                className="px-4 py-2 rounded-xl bg-indigo-600 text-sm font-medium text-white"
              >
                Browse Explore
              </Link>
            }
          />
        ) : (
          <MotionWrapper className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {featured.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </MotionWrapper>
        )}
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-rose-600 dark:text-rose-400">
            Top Sellers
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold">Trending Now</h2>
        </div>

        {loading ? (
          <SkeletonGrid count={3} />
        ) : trending.length === 0 ? (
          <EmptyState
            title="No trending products yet"
            description="Once products are approved and go live, top deals will show here."
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {trending.map((product, i) => (
              <ProductCard key={product._id} product={product} rank={i + 1} />
            ))}
          </div>
        )}
      </section>

      <AIRecommendationSection />

      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-amber-600 dark:text-amber-400">
              Buyer Feedback
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold">Customer Reviews</h2>
          </div>
        </div>

        {reviews.length === 0 ? (
          <EmptyState
            title="No customer reviews yet"
            description="Verified buyer reviews will appear here as orders come in."
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {reviews.slice(0, 4).map((rev) => (
              <article
                key={rev.id}
                className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center gap-1 text-amber-500">
                    {Array.from({ length: 5 }).map((_, idx) => (
                      <Star
                        key={idx}
                        className={`w-4 h-4 ${
                          idx < rev.rating ? "fill-amber-400" : "opacity-30"
                        }`}
                      />
                    ))}
                  </div>
                  <p className="text-sm text-[var(--text-muted)] leading-relaxed">
                    &ldquo;{rev.comment}&rdquo;
                  </p>
                </div>

                <div className="pt-3 border-t border-[var(--border-subtle)] space-y-1">
                  <p className="text-sm font-semibold text-[var(--text-primary)]">
                    {rev.reviewerName}
                  </p>
                  <Link
                    href={rev.productHref}
                    className="inline-flex items-center gap-1 text-xs text-indigo-600 dark:text-indigo-400 hover:underline"
                  >
                    {rev.productName} <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-14 grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 space-y-2">
          <ShieldCheck className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
          <h3 className="font-semibold text-lg">Verified Sellers</h3>
          <p className="text-sm text-[var(--text-muted)]">
            Reviewed store applications and optional verification badges for
            trust.
          </p>
        </div>
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 space-y-2">
          <Layers className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
          <h3 className="font-semibold text-lg">How It Works</h3>
          <p className="text-sm text-[var(--text-muted)]">
            Browse, apply coupons at checkout, verify Stripe payment, and
            download.
          </p>
        </div>
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 space-y-2">
          <Sparkles className="w-6 h-6 text-cyan-600 dark:text-cyan-400" />
          <h3 className="font-semibold text-lg">Fair Creator Split</h3>
          <p className="text-sm text-[var(--text-muted)]">
            Creators keep 90% net earnings with real-time sales &amp; review
            tracking.
          </p>
        </div>
      </section>
    </div>
  );
}
