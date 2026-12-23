"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { ShieldCheck, Store } from "lucide-react";
import { apiFetch, type ProductItem } from "@/lib/api";
import ProductCard from "@/components/shared/ProductCard";
import { SkeletonGrid } from "@/components/shared/Skeletons";
import EmptyState from "@/components/shared/EmptyState";

interface SellerProfileResponse {
  seller?: {
    _id: string;
    name: string;
    bio?: string;
    image?: string;
    storeName?: string;
    verified?: boolean;
  };
  products?: ProductItem[];
}

export default function PublicSellerPage() {
  const params = useParams<{ id: string }>();
  const id = params?.id || "";
  const [loading, setLoading] = useState(true);
  const [seller, setSeller] =
    useState<SellerProfileResponse["seller"]>(undefined);
  const [products, setProducts] = useState<ProductItem[]>([]);

  useEffect(() => {
    if (!id) return;
    let active = true;
    async function load() {
      try {
        const [prodRes, creatorsRes] = await Promise.allSettled([
          apiFetch<{ products?: ProductItem[] } | ProductItem[]>(
            `/api/products?sellerId=${encodeURIComponent(id)}`,
          ),
          apiFetch<{ creators?: SellerProfileResponse["seller"][] }>(
            "/api/users/featured-creators",
          ),
        ]);
        if (!active) return;

        if (prodRes.status === "fulfilled") {
          const val = prodRes.value;
          setProducts(Array.isArray(val) ? val : val.products || []);
        }
        if (creatorsRes.status === "fulfilled") {
          const found = (creatorsRes.value.creators || []).find(
            (c) => c?._id === id,
          );
          if (found) setSeller(found);
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <SkeletonGrid count={3} />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-8">
      <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-8 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
            <Store className="w-7 h-7" />
          </div>
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <h1 className="text-2xl sm:text-3xl font-bold">
                {seller?.storeName || seller?.name || "Creator Storefront"}
              </h1>
              {seller?.verified && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Verified
                </span>
              )}
            </div>
            <p className="text-sm text-[var(--text-muted)] max-w-2xl">
              {seller?.bio || "Approved digital assets published on PixelMart."}
            </p>
          </div>
        </div>
      </div>

      {products.length === 0 ? (
        <EmptyState
          title="No approved assets yet"
          description="Published items from this creator will appear here."
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
