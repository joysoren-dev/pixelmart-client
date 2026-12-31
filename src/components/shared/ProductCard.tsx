"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ExternalLink, Heart, ShoppingBag, Star } from "lucide-react";
import { toast } from "sonner";
import { apiFetch, type ProductItem } from "@/lib/api";
import { useApp } from "@/components/providers/AppProviders";
import { stripMarkdown } from "@/lib/markdown";

interface ProductCardProps {
  product: ProductItem & {
    imageUrl?: string;
    title?: string;
    images?: string[];
    productType?: "native" | "affiliate" | string;
    affiliateUrl?: string;
    category?: string;
    description?: string;
  };
  rank?: number;
  initialWishlisted?: boolean;
}

const FALLBACK_THUMBNAIL =
  "https://images.unsplash.com/photo-1558655146-9f40138edfeb?w=1200&q=80";

const isValidObjectId = (id: string) => /^[a-f\d]{24}$/i.test(id);

export default function ProductCard({
  product,
  rank,
  initialWishlisted = false,
}: ProductCardProps) {
  const { addToCart } = useApp();
  const [wishlisted, setWishlisted] = useState(initialWishlisted);
  const [toggling, setToggling] = useState(false);

  const imageSrc =
    product.thumbnail ||
    product.imageUrl ||
    (Array.isArray(product.images) ? product.images[0] : "") ||
    FALLBACK_THUMBNAIL;

  const displayName = product.name || product.title || "Untitled Asset";
  const isAffiliate =
    product.productType === "affiliate" && Boolean(product.affiliateUrl);

  const plainExcerpt = stripMarkdown(
    product.shortDescription ||
      product.description ||
      product.fullDescription ||
      "",
  );

  const [imgSrc, setImgSrc] = useState(imageSrc);

  const hasDiscount =
    typeof product.discountPrice === "number" &&
    product.discountPrice > 0 &&
    product.discountPrice < product.price;
  const price = hasDiscount ? product.discountPrice! : product.price;

  async function handleWishlist() {
    if (toggling) return;

    if (!isValidObjectId(product._id)) {
      toast.error("Demo items cannot be saved to wishlist", {
        id: `wishlist-${product._id}`,
      });
      return;
    }

    setToggling(true);
    const prev = wishlisted;
    const next = !prev;
    setWishlisted(next);

    try {
      await apiFetch(`/api/users/wishlist/${product._id}`, {
        method: "POST",
      });
      toast.success(next ? "Saved in Wishlist" : "Removed from Wishlist", {
        id: `wishlist-${product._id}`,
      });
    } catch (err) {
      setWishlisted(prev);
      const message =
        err instanceof Error ? err.message : "Failed to update wishlist";
      toast.error(message, { id: `wishlist-${product._id}` });
    } finally {
      setToggling(false);
    }
  }

  return (
    <motion.article
      whileHover={{ y: -5 }}
      transition={{ duration: 0.22 }}
      className="group flex flex-col h-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden shadow-xs hover:shadow-lg hover:border-indigo-500/40 transition"
    >
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-[var(--bg-tint)]">
        <Link href={`/products/${product._id}`} className="block w-full h-full">
          <img
            src={imgSrc}
            alt={displayName}
            onError={() => {
              if (imgSrc !== FALLBACK_THUMBNAIL) setImgSrc(FALLBACK_THUMBNAIL);
            }}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        </Link>

        {typeof rank === "number" && (
          <span className="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-rose-600 text-white text-xs font-semibold shadow-sm">
            #{rank} Trending
          </span>
        )}

        {!rank && isAffiliate && (
          <span className="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-[11px] font-semibold shadow-sm">
            Affiliate Deal
          </span>
        )}

        {!rank &&
          !isAffiliate &&
          (product.categoryName || product.category || product.fileType) && (
            <span className="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-[var(--bg-surface)]/90 backdrop-blur-md border border-[var(--border-subtle)] text-[11px] font-medium text-indigo-700 dark:text-indigo-300">
              {product.categoryName || product.category || product.fileType}
            </span>
          )}

        <motion.button
          type="button"
          whileTap={{ scale: 0.9 }}
          onClick={handleWishlist}
          disabled={toggling}
          aria-pressed={wishlisted}
          aria-label={wishlisted ? "Saved in Wishlist" : "Add to Wishlist"}
          className={`absolute top-3 right-3 p-2 rounded-xl border backdrop-blur-md cursor-pointer transition ${
            wishlisted
              ? "bg-rose-600 border-rose-500 text-white"
              : "bg-[var(--bg-surface)]/85 border-[var(--border-subtle)] text-[var(--text-muted)] hover:text-rose-600"
          }`}
        >
          <Heart className={`w-4 h-4 ${wishlisted ? "fill-current" : ""}`} />
        </motion.button>
      </div>

      <div className="flex flex-col flex-1 p-4 sm:p-5 gap-3">
        <div className="space-y-1">
          <Link
            href={`/products/${product._id}`}
            className="block text-base font-semibold text-[var(--text-primary)] group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition line-clamp-1"
          >
            {displayName}
          </Link>
          <p className="text-xs text-[var(--text-muted)] line-clamp-2">
            {plainExcerpt}
          </p>
        </div>

        <div className="mt-auto pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between">
          <div className="flex items-center gap-1 text-xs text-amber-500">
            <Star className="w-3.5 h-3.5 fill-current" />
            <span className="font-semibold text-[var(--text-primary)]">
              {(product.averageRating ?? 4.9).toFixed(1)}
            </span>
            <span className="text-[var(--text-muted)]">
              ({product.reviewCount ?? 0})
            </span>
          </div>

          <div className="flex items-baseline gap-1.5">
            {hasDiscount && (
              <span className="text-xs line-through text-[var(--text-muted)]">
                ${product.price.toFixed(2)}
              </span>
            )}
            <span className="text-lg font-bold text-[var(--text-primary)]">
              ${price.toFixed(2)}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 pt-1">
          <Link
            href={`/products/${product._id}`}
            className="inline-flex items-center justify-center h-10 rounded-xl border border-[var(--border-subtle)] text-xs sm:text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-tint)] transition"
          >
            Details
          </Link>

          {isAffiliate ? (
            <a
              href={product.affiliateUrl}
              target="_blank"
              rel="noopener noreferrer sponsored"
              className="inline-flex items-center justify-center gap-1.5 h-10 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-xs sm:text-sm font-medium text-white cursor-pointer transition"
            >
              Get Deal
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          ) : (
            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={() => addToCart(product)}
              className="inline-flex items-center justify-center gap-1.5 h-10 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs sm:text-sm font-medium text-white cursor-pointer transition"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              Add Cart
            </motion.button>
          )}
        </div>
      </div>
    </motion.article>
  );
}
