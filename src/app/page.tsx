"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ShieldCheck, Layers, Sparkles, ArrowRight } from "lucide-react";
import HeroSection from "@/components/home/HeroSection";
import AIRecommendationSection from "@/components/home/AIRecommendationSection";
import ProductCard from "@/components/shared/ProductCard";
import { SkeletonGrid } from "@/components/shared/Skeletons";
import { MotionWrapper } from "@/components/motion/MotionWrapper";
import { apiFetch, type ProductItem } from "@/lib/api";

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

export default function HomePage() {
  const [featured, setFeatured] = useState<ProductItem[]>([]);
  const [trending, setTrending] = useState<ProductItem[]>([]);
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
