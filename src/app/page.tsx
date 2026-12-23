"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ShieldCheck, Layers, Sparkles, ArrowRight, Star } from "lucide-react";
import HeroSection from "@/components/home/HeroSection";
import AIRecommendationSection from "@/components/home/AIRecommendationSection";
import ProductCard from "@/components/shared/ProductCard";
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

const FALLBACK_PRODUCTS: ProductItem[] = [
  {
    _id: "demo-1",
    name: "Aurora SaaS UI Kit",
    shortDescription:
      "Light-first Figma + Tailwind components for modern dashboards.",
    thumbnail:
      "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=900&q=80",
    categoryName: "UI Kits",
    sellerName: "Studio Indigo",
    price: 49,
    discountPrice: 34,
    averageRating: 4.9,
    reviewCount: 28,
    totalSales: 142,
  },
  {
    _id: "demo-2",
    name: "PrintPack Foil & Box Mockups",
    shortDescription:
      "High-res packaging mockups for multi-color print workflows.",
    thumbnail:
      "https://images.unsplash.com/photo-1586717791821-3f44a563fa4c?w=900&q=80",
    categoryName: "Packaging",
    sellerName: "Pulak Studio",
    price: 39,
    averageRating: 5.0,
    reviewCount: 19,
    totalSales: 118,
  },
  {
    _id: "demo-3",
    name: "Next.js Commerce Starter",
    shortDescription: "App Router storefront blocks with clean checkout UX.",
    thumbnail:
      "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=900&q=80",
    categoryName: "Templates",
    sellerName: "DevCraft",
    price: 69,
    discountPrice: 54,
    averageRating: 4.8,
    reviewCount: 34,
    totalSales: 96,
  },
];

const FALLBACK_REVIEWS: HomeReview[] = [
  {
    id: "rev-1",
    reviewerName: "Nadia Rahman",
    rating: 5,
    comment:
      "Auto-layout tokens and dark/light variables saved our team days of UI setup.",
    productName: "Aurora SaaS UI Kit",
    productHref: "/explore?search=Aurora",
  },
  {
    id: "rev-2",
    reviewerName: "Pulak Soren",
    rating: 5,
    comment:
      "Clean smart-object layers that preview multi-color pouch and box concepts accurately.",
    productName: "PrintPack Foil & Box Mockups",
    productHref: "/explore?search=PrintPack",
  },
  {
    id: "rev-3",
    reviewerName: "Tanvir Hasan",
    rating: 5,
    comment:
      "Well-structured App Router sections with sensible spacing and easy Tailwind overrides.",
    productName: "Next.js Commerce Starter",
    productHref: "/explore?search=Commerce",
  },
  {
    id: "rev-4",
    reviewerName: "Farhana Islam",
    rating: 4,
    comment:
      "Instant download after checkout and clear documentation for handoff.",
    productName: "Design Tokens JSON Bundle",
    productHref: "/explore?search=Tokens",
  },
];

function normalizeReviews(payload: unknown): HomeReview[] {
  const rawList = Array.isArray(payload)
    ? payload
    : payload && typeof payload === "object"
      ? ((payload as Record<string, unknown>).reviews ??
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
      r.productName || productObj?.name || r.title || "Digital Asset",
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
  const [reviews, setReviews] = useState<HomeReview[]>(FALLBACK_REVIEWS);
  const [usingDemoReviews, setUsingDemoReviews] = useState(true);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const [featRes, trendRes] = await Promise.all([
          apiFetch<{ products?: ProductItem[] } | ProductItem[]>(
            "/api/products/featured",
          ),
          apiFetch<{ products?: ProductItem[] } | ProductItem[]>(
            "/api/products/trending",
          ),
        ]);
        if (!active) return;
        const featList = Array.isArray(featRes)
          ? featRes
          : featRes.products || [];
        const trendList = Array.isArray(trendRes)
          ? trendRes
          : trendRes.products || [];
        setFeatured(featList.length ? featList.slice(0, 6) : FALLBACK_PRODUCTS);
        setTrending(
          trendList.length ? trendList.slice(0, 3) : FALLBACK_PRODUCTS,
        );
      } catch {
        if (!active) return;
        setFeatured(FALLBACK_PRODUCTS);
        setTrending(FALLBACK_PRODUCTS);
      } finally {
        if (active) setLoading(false);
      }

      try {
        const revRes = await apiFetch<unknown>("/api/reviews?limit=6");
        if (!active) return;
        const parsed = normalizeReviews(revRes);
        if (parsed.length >= 4) {
          setReviews(parsed);
          setUsingDemoReviews(false);
        }
      } catch {
        // Keep FALLBACK_REVIEWS when endpoint isn't public yet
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
          {usingDemoReviews && (
            <span className="text-xs text-[var(--text-muted)]">
              Sample verified feedback shown until live reviews load
            </span>
          )}
        </div>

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
