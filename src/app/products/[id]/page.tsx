"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Heart, ShoppingBag, Star, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { apiFetch, type ProductItem } from "@/lib/api";
import { findDemoProduct } from "@/lib/demo-products";
import { useApp } from "@/components/providers/AppProviders";
import LoadingSpinner from "@/components/shared/LoadingSpinner";
import EmptyState from "@/components/shared/EmptyState";

export default function ProductDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const { addToCart } = useApp();
  const [product, setProduct] = useState<ProductItem | null>(null);
  const [isDemo, setIsDemo] = useState(false);
  const [loading, setLoading] = useState(true);
  const [wishlisted, setWishlisted] = useState(false);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const data = await apiFetch<{ product?: ProductItem } | ProductItem>(
          `/api/products/${id}`,
        );
        if (!active) return;
        const item =
          "product" in data && data.product
            ? data.product
            : (data as ProductItem);
        setProduct(item);
        setIsDemo(false);
      } catch {
        if (!active) return;
        const demoItem = id ? findDemoProduct(id) : undefined;
        if (demoItem) {
          setProduct(demoItem);
          setIsDemo(true);
        } else {
          setProduct(null);
          setIsDemo(false);
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    if (id) load();
    return () => {
      active = false;
    };
  }, [id]);

  if (loading) return <LoadingSpinner label="Loading product details..." />;
  if (!product) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16">
        <EmptyState
          title="Product not found"
          description="This digital asset may have been removed or is no longer available."
          action={
            <Link
              href="/explore"
              className="px-4 py-2 rounded-xl bg-indigo-600 text-sm font-medium text-white"
            >
              Back to Explore
            </Link>
          }
        />
      </div>
    );
  }

  const hasDiscount =
    typeof product.discountPrice === "number" &&
    product.discountPrice > 0 &&
    product.discountPrice < product.price;
  const finalPrice = hasDiscount ? product.discountPrice! : product.price;

  function toggleWishlist() {
    const next = !wishlisted;
    setWishlisted(next);
    toast.success(next ? "Saved in Wishlist" : "Removed from Wishlist", {
      id: `wishlist-${product?._id}`,
    });
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <Link
        href="/explore"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--text-muted)] hover:text-indigo-600 transition"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Catalog
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden">
          <img
            src={product.thumbnail}
            alt={product.name}
            className="w-full aspect-[16/10] object-cover"
          />
        </div>

        <div className="lg:col-span-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 space-y-5">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-block px-2.5 py-1 rounded-lg bg-[var(--bg-tint)] text-xs font-semibold text-indigo-700 dark:text-indigo-300">
                {product.categoryName || product.fileType || "Digital Asset"}
              </span>
              {isDemo && (
                <span className="inline-block px-2.5 py-1 rounded-lg bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30 text-xs font-medium">
                  Sample preview
                </span>
              )}
            </div>
            <h1 className="text-2xl font-bold">{product.name}</h1>
            <p className="text-sm text-[var(--text-muted)] leading-relaxed">
              {product.fullDescription ||
                (
                  product as unknown as Record<string, unknown>
                ).description?.toString() ||
                product.shortDescription}
            </p>
          </div>

          <div className="flex items-center gap-4 text-sm">
            <span className="inline-flex items-center gap-1 text-amber-500 font-semibold">
              <Star className="w-4 h-4 fill-current" />
              {(product.averageRating ?? 4.9).toFixed(1)}
            </span>
            <span className="text-[var(--text-muted)]">
              {product.reviewCount ?? 0} reviews
            </span>
          </div>

          <div className="pt-4 border-t border-[var(--border-subtle)] flex items-baseline gap-2.5">
            {hasDiscount && (
              <span className="text-base line-through text-[var(--text-muted)]">
                ${product.price.toFixed(2)}
              </span>
            )}
            <span className="text-3xl font-bold">${finalPrice.toFixed(2)}</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => addToCart(product)}
              className="inline-flex items-center justify-center gap-2 h-11 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-sm font-medium text-white cursor-pointer transition"
            >
              <ShoppingBag className="w-4 h-4" />
              Add to Cart
            </button>
            <button
              type="button"
              onClick={toggleWishlist}
              aria-pressed={wishlisted}
              className={`inline-flex items-center justify-center gap-2 h-11 rounded-xl border text-sm font-medium cursor-pointer transition ${
                wishlisted
                  ? "bg-rose-600 border-rose-500 text-white"
                  : "border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:bg-[var(--bg-tint)]"
              }`}
            >
              <Heart
                className={`w-4 h-4 ${wishlisted ? "fill-current" : ""}`}
              />
              {wishlisted ? "Saved" : "Wishlist"}
            </button>
          </div>

          <div className="flex items-center gap-2 text-xs text-[var(--text-muted)] pt-2">
            <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            Instant secure download after checkout verification.
          </div>
        </div>
      </div>
    </div>
  );
}
