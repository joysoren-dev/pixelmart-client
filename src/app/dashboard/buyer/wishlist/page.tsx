"use client";

import { useEffect, useState } from "react";
import { apiFetch, type ProductItem } from "@/lib/api";
import ProductCard from "@/components/shared/ProductCard";
import { SkeletonGrid } from "@/components/shared/Skeletons";
import EmptyState from "@/components/shared/EmptyState";

export default function BuyerWishlistPage() {
  const [items, setItems] = useState<ProductItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    apiFetch<{ products?: ProductItem[]; wishlist?: ProductItem[] }>(
      "/api/users/wishlist",
    )
      .then((res) => {
        if (!active) return;
        setItems(res.products || res.wishlist || []);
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
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
