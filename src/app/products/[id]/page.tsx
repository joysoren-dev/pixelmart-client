"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  ExternalLink,
  Heart,
  ShoppingBag,
  Star,
  ShieldCheck,
  FileArchive,
  User,
} from "lucide-react";
import { toast } from "sonner";
import { apiFetch, type ProductItem } from "@/lib/api";
import { useApp } from "@/components/providers/AppProviders";
import { useSession } from "@/lib/auth-client";
import LoadingSpinner from "@/components/shared/LoadingSpinner";
import EmptyState from "@/components/shared/EmptyState";
import MarkdownContent from "@/components/shared/MarkdownContent";
import { JsonLd, buildProductJsonLd } from "@/components/seo/JsonLd";

const API_BASE = (process.env.NEXT_PUBLIC_API_URL || "").replace(/\/+$/, "");
const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  "https://pixelmart-client-gamma.vercel.app"
).replace(/\/+$/, "");
const FALLBACK_IMAGE = "/images/affiliate-placeholder.svg";

function toSafeNumber(value: unknown, fallback = 0): number {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string" && value.trim() !== "") {
    const parsed = Number(value);
    if (Number.isFinite(parsed)) return parsed;
  }
  return fallback;
}

function toSafeImageUrl(value: unknown): string {
  if (typeof value !== "string") return FALLBACK_IMAGE;
  const trimmed = value.trim();
  if (!trimmed) return FALLBACK_IMAGE;
  if (trimmed.startsWith("/") || /^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }
  return FALLBACK_IMAGE;
}

function extractProductList(payload: unknown): ProductItem[] {
  if (Array.isArray(payload)) return payload as ProductItem[];
  if (payload && typeof payload === "object") {
    const obj = payload as Record<string, unknown>;
    if (Array.isArray(obj.data)) return obj.data as ProductItem[];
    if (Array.isArray(obj.products)) return obj.products as ProductItem[];
    if (Array.isArray(obj.items)) return obj.items as ProductItem[];
    if (obj.data && typeof obj.data === "object") {
      const inner = obj.data as Record<string, unknown>;
      if (Array.isArray(inner.products)) return inner.products as ProductItem[];
      if (Array.isArray(inner.items)) return inner.items as ProductItem[];
    }
  }
  return [];
}

interface ProductReviewItem {
  _id?: string;
  rating?: number;
  comment?: string;
  reviewerName?: string;
  buyerName?: string;
  createdAt?: string;
}

function normalizeReviews(payload: unknown): ProductReviewItem[] {
  if (Array.isArray(payload)) return payload as ProductReviewItem[];
  if (payload && typeof payload === "object") {
    const obj = payload as {
      data?: ProductReviewItem[];
      reviews?: ProductReviewItem[];
    };
    if (Array.isArray(obj.data)) return obj.data;
    if (Array.isArray(obj.reviews)) return obj.reviews;
  }
  return [];
}

export default function ProductDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { addToCart } = useApp();
  const { data: session } = useSession();

  const [product, setProduct] = useState<ProductItem | null>(null);
  const [relatedProducts, setRelatedProducts] = useState<ProductItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [imgSrc, setImgSrc] = useState<string>(FALLBACK_IMAGE);
  const [wishlisted, setWishlisted] = useState(false);
  const [wishlistBusy, setWishlistBusy] = useState(false);
  const [reviews, setReviews] = useState<ProductReviewItem[]>([]);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);

  const fetchReviews = useCallback(async () => {
    if (!id) return;
    try {
      const res = await apiFetch<
        | { data?: ProductReviewItem[]; reviews?: ProductReviewItem[] }
        | ProductReviewItem[]
      >(`/api/reviews/product/${id}`);
      setReviews(normalizeReviews(res));
    } catch {
      setReviews([]);
    }
  }, [id]);

  useEffect(() => {
    if (!id) return;
    let active = true;

    async function load() {
      setLoading(true);
      try {
        const data = await apiFetch<
          { product?: ProductItem; data?: ProductItem } | ProductItem
        >(`/api/products/${id}`);
        if (!active) return;

        const item =
          "product" in data && data.product
            ? data.product
            : "data" in data && data.data
              ? data.data
              : (data as ProductItem);

        const rawItem = item as unknown as Record<string, unknown>;
        const titleOrName =
          (typeof item?.title === "string" && item.title.trim()) ||
          (typeof item?.name === "string" && item.name.trim()) ||
          (typeof rawItem?.name === "string" && rawItem.name.trim());

        if (!item || (!item._id && !titleOrName)) {
          throw new Error("Empty product payload");
        }

        setProduct(item);
        setImgSrc(toSafeImageUrl(item.thumbnail || item.imageUrl));

        // Fetch related deals (same category first, then others)
        try {
          let allRes = await apiFetch<unknown>(
            "/api/products?status=approved&page=1&limit=50",
          );
          let allItems = extractProductList(allRes);
          if (allItems.length <= 1) {
            allRes = await apiFetch<unknown>("/api/products?page=1&limit=50");
            allItems = extractProductList(allRes);
          }

          if (!active) return;
          const currentId = String(item._id || id);
          const filtered = allItems.filter((p) => String(p._id) !== currentId);
          const currentCat = String(
            item.categoryName || item.category || "",
          ).toLowerCase();

          const sameCat = filtered.filter(
            (p) =>
              currentCat &&
              String(p.categoryName || p.category || "").toLowerCase() ===
                currentCat,
          );
          const others = filtered.filter(
            (p) =>
              !currentCat ||
              String(p.categoryName || p.category || "").toLowerCase() !==
                currentCat,
          );
          setRelatedProducts([...sameCat, ...others].slice(0, 4));
        } catch {
          if (active) setRelatedProducts([]);
        }
      } catch {
        if (!active) return;
        setProduct(null);
      } finally {
        if (active) setLoading(false);
      }
    }

    void load();
    return () => {
      active = false;
    };
  }, [id]);

  useEffect(() => {
    if (!id) return;
    let active = true;

    apiFetch<
      | { data?: ProductReviewItem[]; reviews?: ProductReviewItem[] }
      | ProductReviewItem[]
    >(`/api/reviews/product/${id}`)
      .then((res) => {
        if (active) setReviews(normalizeReviews(res));
      })
      .catch(() => {
        if (active) setReviews([]);
      });

    return () => {
      active = false;
    };
  }, [id]);

  const pricing = useMemo(() => {
    if (!product) {
      return { price: 0, finalPrice: 0, hasDiscount: false };
    }
    const raw = product as unknown as Record<string, unknown>;
    const price = toSafeNumber(
      product.price ?? raw.regularPrice ?? raw.amount,
      0,
    );
    const discountRaw = product.discountPrice ?? raw.salePrice;
    const hasDiscountField =
      discountRaw !== undefined && discountRaw !== null && discountRaw !== "";
    const discountPrice = hasDiscountField ? toSafeNumber(discountRaw, 0) : 0;
    const hasDiscount = discountPrice > 0 && discountPrice < price;
    const finalPrice = hasDiscount ? discountPrice : price;
    return { price, finalPrice, hasDiscount };
  }, [product]);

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

  const rawProduct = product as unknown as Record<string, unknown>;
  const displayTitle =
    (typeof product.title === "string" && product.title.trim()) ||
    (typeof product.name === "string" && product.name.trim()) ||
    "Untitled Deal";

  const categoryObj =
    typeof product.categoryId === "object" && product.categoryId !== null
      ? product.categoryId.name
      : undefined;
  const displayCategory =
    (typeof product.categoryName === "string" && product.categoryName.trim()) ||
    (typeof product.category === "string" && product.category.trim()) ||
    categoryObj ||
    "AI Tools";

  const descriptionText =
    product.fullDescription ||
    rawProduct.description?.toString() ||
    product.shortDescription ||
    "";

  const affiliateUrl = String(rawProduct.affiliateUrl || "").trim();
  const isAffiliate =
    affiliateUrl.length > 0 &&
    (rawProduct.productType === "affiliate" ||
      rawProduct.fileType === "external link" ||
      /^https?:\/\//i.test(affiliateUrl));

  const ratingValue = toSafeNumber(
    product.averageRating ?? rawProduct.rating,
    0,
  );
  const reviewCountValue = toSafeNumber(
    product.reviewCount ?? reviews.length,
    reviews.length,
  );
  const sellerName =
    String(
      rawProduct.sellerName ||
        (rawProduct.seller as { name?: string } | undefined)?.name ||
        "",
    ).trim() || "Verified Creator";
  const sellerId = String(
    rawProduct.sellerId || rawProduct.createdBy || "",
  ).trim();
  const fileType = String(rawProduct.fileType || "").trim();
  const fileSize = String(rawProduct.fileSize || "").trim();
  const showFileMeta =
    (fileType && fileType.toLowerCase() !== "external link") ||
    Boolean(fileSize);
  const tags = Array.isArray(rawProduct.tags)
    ? rawProduct.tags.map((t) => String(t)).filter(Boolean)
    : [];
  const productIdForApi = String(product._id || id || "").trim();
  const loginRedirectHref = `/login?redirect=${encodeURIComponent(`/products/${productIdForApi}`)}`;

  const productSchema = buildProductJsonLd({
    name: displayTitle,
    description: descriptionText.slice(0, 300),
    url: `${SITE_URL}/products/${productIdForApi}`,
    images: imgSrc.startsWith("http") ? [imgSrc] : [`${SITE_URL}${imgSrc}`],
    sku: productIdForApi,
    brand: sellerName,
    price: pricing.finalPrice,
    priceCurrency: "USD",
    availability: "InStock",
  });

  async function handleToggleWishlist() {
    if (!productIdForApi || wishlistBusy) return;

    if (!session?.user) {
      toast.info("Please log in to save items to your wishlist.", {
        id: `wishlist-auth-${productIdForApi}`,
      });
      router.push(loginRedirectHref);
      return;
    }

    if (!API_BASE) {
      toast.error("Wishlist API is not configured.", {
        id: `wishlist-err-${productIdForApi}`,
      });
      return;
    }

    setWishlistBusy(true);
    try {
      const res = await fetch(
        `${API_BASE}/api/users/wishlist/${encodeURIComponent(productIdForApi)}`,
        {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
        },
      );

      if (res.status === 401) {
        toast.error("Please log in to save items to your wishlist.", {
          id: `wishlist-auth-${productIdForApi}`,
        });
        router.push(loginRedirectHref);
        return;
      }

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data?.message || "Failed to update wishlist");
      }

      const nextState =
        typeof data?.data?.wishlisted === "boolean"
          ? data.data.wishlisted
          : !wishlisted;
      setWishlisted(nextState);
      toast.success(nextState ? "Saved in Wishlist" : "Removed from Wishlist", {
        id: `wishlist-${productIdForApi}`,
      });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Could not update wishlist";
      toast.error(message, { id: `wishlist-err-${productIdForApi}` });
    } finally {
      setWishlistBusy(false);
    }
  }

  async function handleSubmitReview(e: React.FormEvent) {
    e.preventDefault();
    if (!productIdForApi || submittingReview) return;

    if (!session?.user) {
      toast.info("Please log in to submit a review.");
      router.push(loginRedirectHref);
      return;
    }

    if (!comment.trim()) {
      toast.error("Please write a review comment.");
      return;
    }

    setSubmittingReview(true);
    try {
      await apiFetch("/api/reviews", {
        method: "POST",
        body: JSON.stringify({
          productId: productIdForApi,
          rating,
          comment: comment.trim(),
        }),
      });
      toast.success("Review submitted!");
      setComment("");
      setRating(5);
      await fetchReviews();
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to submit review";
      if (/401|unauthorized|unauthenticated|log in|sign in/i.test(message)) {
        toast.info("Session expired. Redirecting to login...");
        router.push(loginRedirectHref);
        return;
      }
      toast.error(message);
    } finally {
      setSubmittingReview(false);
    }
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-10">
      <JsonLd data={productSchema} />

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
            src={imgSrc}
            alt={displayTitle}
            onError={() => {
              if (imgSrc !== FALLBACK_IMAGE) setImgSrc(FALLBACK_IMAGE);
            }}
            className="w-full aspect-[16/10] object-cover"
          />
        </div>

        <div className="lg:col-span-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 space-y-5">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-block px-2.5 py-1 rounded-lg bg-[var(--bg-tint)] text-xs font-semibold text-indigo-700 dark:text-indigo-300">
                {displayCategory}
              </span>
            </div>
            <h1 className="text-2xl font-bold">{displayTitle}</h1>
            <MarkdownContent content={descriptionText} />
          </div>

          <div className="flex flex-wrap items-center gap-4 text-sm">
            <span className="inline-flex items-center gap-1 text-amber-500 font-semibold">
              <Star className="w-4 h-4 fill-current" />
              {ratingValue.toFixed(1)}
            </span>
            <span className="text-[var(--text-muted)]">
              {reviewCountValue} reviews
            </span>
            <span className="inline-flex items-center gap-1.5 text-[var(--text-muted)]">
              <User className="w-4 h-4" />
              {sellerId ? (
                <Link
                  href={`/sellers/${encodeURIComponent(sellerId)}`}
                  className="hover:text-indigo-600 underline-offset-2 hover:underline"
                >
                  {sellerName}
                </Link>
              ) : (
                sellerName
              )}
            </span>
          </div>

          {showFileMeta && (
            <div className="flex flex-wrap items-center gap-4 text-xs text-[var(--text-muted)]">
              <span className="inline-flex items-center gap-1.5">
                <FileArchive className="w-4 h-4" />
                {[
                  fileType && fileType.toLowerCase() !== "external link"
                    ? fileType
                    : "",
                  fileSize,
                ]
                  .filter(Boolean)
                  .join(" • ")}
              </span>
            </div>
          )}

          {tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {tags.slice(0, 6).map((tag) => (
                <span
                  key={tag}
                  className="px-2 py-0.5 rounded-md bg-[var(--bg-tint)] text-xs text-[var(--text-muted)]"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}

          <div className="pt-4 border-t border-[var(--border-subtle)] flex items-baseline gap-2.5">
            {pricing.hasDiscount && (
              <span className="text-base line-through text-[var(--text-muted)]">
                ${pricing.price.toFixed(2)}
              </span>
            )}
            <span className="text-3xl font-bold">
              ${pricing.finalPrice.toFixed(2)}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {isAffiliate ? (
              <a
                href={affiliateUrl}
                target="_blank"
                rel="noopener noreferrer sponsored"
                className="inline-flex items-center justify-center gap-2 h-11 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-sm font-medium text-white cursor-pointer transition"
              >
                <ExternalLink className="w-4 h-4" />
                Get Deal
              </a>
            ) : (
              <button
                type="button"
                onClick={() => addToCart(product)}
                className="inline-flex items-center justify-center gap-2 h-11 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-sm font-medium text-white cursor-pointer transition"
              >
                <ShoppingBag className="w-4 h-4" />
                Add to Cart
              </button>
            )}
            <button
              type="button"
              onClick={handleToggleWishlist}
              disabled={wishlistBusy}
              aria-busy={wishlistBusy}
              aria-pressed={wishlisted}
              className={`inline-flex items-center justify-center gap-2 h-11 rounded-xl border text-sm font-medium cursor-pointer transition disabled:opacity-60 ${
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
            {isAffiliate
              ? "Redirects to verified partner deal page."
              : "Instant secure download after checkout verification."}
          </div>
        </div>
      </div>

      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">Verified Customer Reviews</h2>
          <span className="text-xs text-[var(--text-muted)]">
            {reviews.length} shown
          </span>
        </div>

        {session?.user ? (
          <form
            onSubmit={handleSubmitReview}
            className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 space-y-3"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold">Write a Review</h3>
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setRating(n)}
                    aria-label={`Rate ${n} stars`}
                    className="p-0.5 cursor-pointer"
                  >
                    <Star
                      className={`w-4 h-4 ${
                        n <= rating
                          ? "text-amber-500 fill-amber-500"
                          : "text-[var(--text-muted)]"
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>
            <textarea
              rows={3}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Share your feedback about this product..."
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5 text-sm focus:outline-none focus:border-indigo-500"
            />
            <button
              type="submit"
              disabled={submittingReview}
              className="h-9 px-4 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-medium text-white disabled:opacity-60 cursor-pointer"
            >
              {submittingReview ? "Submitting..." : "Submit Review"}
            </button>
          </form>
        ) : (
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <p className="text-sm text-[var(--text-muted)]">
              Log in to write a verified review for this product.
            </p>
            <Link
              href={loginRedirectHref}
              className="inline-flex items-center justify-center h-9 px-4 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-medium text-white shrink-0 transition"
            >
              Log in to review
            </Link>
          </div>
        )}

        {reviews.length === 0 ? (
          <p className="text-sm text-[var(--text-muted)]">
            No reviews yet. Be the first to share a review.
          </p>
        ) : (
          <div className="space-y-3">
            {reviews.map((rev, idx) => (
              <div
                key={rev._id || idx}
                className="rounded-xl border border-[var(--border-subtle)] p-4 space-y-1.5"
              >
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium">
                    {rev.reviewerName || rev.buyerName || "Verified Buyer"}
                  </span>
                  <span className="inline-flex items-center gap-1 text-amber-500 font-semibold">
                    <Star className="w-3.5 h-3.5 fill-current" />
                    {toSafeNumber(rev.rating, 5).toFixed(1)}
                  </span>
                </div>
                <p className="text-sm text-[var(--text-muted)]">
                  {rev.comment || ""}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>

      {relatedProducts.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold">Related Deals</h2>
            <Link
              href="/explore"
              className="text-sm font-medium text-indigo-600 dark:text-indigo-400 hover:underline"
            >
              Browse all
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {relatedProducts.map((rel) => {
              const relRaw = rel as unknown as Record<string, unknown>;
              const relTitle =
                rel.title || rel.name || String(relRaw.title || "Deal");
              const relPrice = toSafeNumber(rel.discountPrice ?? rel.price, 0);
              const relImg = toSafeImageUrl(rel.thumbnail || rel.imageUrl);
              const relAff = String(relRaw.affiliateUrl || "").trim();

              return (
                <article
                  key={rel._id}
                  className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    <Link href={`/products/${rel._id}`}>
                      <img
                        src={relImg}
                        alt={relTitle}
                        onError={(e) => {
                          e.currentTarget.src = FALLBACK_IMAGE;
                        }}
                        className="w-full aspect-[16/10] object-cover"
                      />
                    </Link>
                    <div className="p-4 space-y-1">
                      <Link
                        href={`/products/${rel._id}`}
                        className="font-semibold text-sm line-clamp-2 hover:text-indigo-600"
                      >
                        {relTitle}
                      </Link>
                      <p className="text-sm font-bold text-[var(--text-primary)]">
                        ${relPrice.toFixed(2)}
                      </p>
                    </div>
                  </div>
                  <div className="px-4 pb-4">
                    {relAff ? (
                      <a
                        href={relAff}
                        target="_blank"
                        rel="noopener noreferrer sponsored"
                        className="inline-flex items-center justify-center gap-1.5 w-full h-9 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-xs font-medium text-white transition"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        Get Deal
                      </a>
                    ) : (
                      <Link
                        href={`/products/${rel._id}`}
                        className="inline-flex items-center justify-center w-full h-9 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-medium text-white transition"
                      >
                        View Product
                      </Link>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
