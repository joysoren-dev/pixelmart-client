"use client";

import { useEffect, useState } from "react";
import { apiFetch, type ProductItem } from "@/lib/api";
import ProductCard from "@/components/shared/ProductCard";
import { SkeletonGrid } from "@/components/shared/Skeletons";
import EmptyState from "@/components/shared/EmptyState";

type WishlistResponse =
  | ProductItem[]
  | {
      items?: ProductItem[];
      products?: ProductItem[];
      wishlist?: ProductItem[];
      data?:
        | ProductItem[]
        | {
            items?: ProductItem[];
            products?: ProductItem[];
            wishlist?: ProductItem[];
          };
    };

function extractWishlist(
  res: WishlistResponse | null | undefined,
): ProductItem[] {
  if (Array.isArray(res)) return res;
  if (!res || typeof res !== "object") return [];

  if (Array.isArray(res.items)) return res.items;
  if (Array.isArray(res.products)) return res.products;
  if (Array.isArray(res.wishlist)) return res.wishlist;

  if (res.data) {
    if (Array.isArray(res.data)) return res.data;
    if (typeof res.data === "object") {
      if (Array.isArray(res.data.items)) return res.data.items;
      if (Array.isArray(res.data.products)) return res.data.products;
      if (Array.isArray(res.data.wishlist)) return res.data.wishlist;
    }
  }

  return [];
}

export default function BuyerWishlistPage() {
  const [items, setItems] = useState<ProductItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    apiFetch<WishlistResponse>("/api/users/wishlist")
      .then((res) => {
        if (!active) return;
        setItems(extractWishlist(res));
      })
      .catch(() => active && setItems([]))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  if (loading) return <SkeletonGrid count={3} />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold">Wishlist</h1>
        <p className="text-sm text-[var(--text-muted)]">
          Saved templates, UI kits, and packaging assets.
        </p>
      </div>

      {items.length === 0 ? (
        <EmptyState
          title="Your wishlist is empty"
          description="Save assets from Explore or Product Details to revisit them later."
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map((product) => (
            <ProductCard
              key={product._id}
              product={product}
              initialWishlisted={true}
            />
          ))}
        </div>
      )}
    </div>
  );
}
