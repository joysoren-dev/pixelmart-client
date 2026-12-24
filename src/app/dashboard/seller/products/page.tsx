"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { PackagePlus, ExternalLink } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { TableSkeleton } from "@/components/shared/Skeletons";
import EmptyState from "@/components/shared/EmptyState";

interface SellerProduct {
  _id?: string;
  id?: string;
  title?: string;
  category?: string;
  fileType?: string;
  price?: number;
  discountPrice?: number;
  status?: string;
  moderationStatus?: string;
  downloadUrl?: string;
  imageUrl?: string;
  createdAt?: string;
}

type ProductsResponse =
  | SellerProduct[]
  | {
      data?: SellerProduct[] | { products?: SellerProduct[] };
      products?: SellerProduct[];
    };

function extractProducts(
  res: ProductsResponse | null | undefined,
): SellerProduct[] {
  if (Array.isArray(res)) return res;
  if (Array.isArray(res?.products)) return res.products;
  if (Array.isArray(res?.data)) return res.data;
  if (
    res?.data &&
    !Array.isArray(res.data) &&
    Array.isArray(res.data.products)
  ) {
    return res.data.products;
  }
  return [];
}

function getStatusBadgeClass(status: string) {
  switch (status.toLowerCase()) {
    case "approved":
      return "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400";
    case "rejected":
      return "bg-rose-500/10 text-rose-600 dark:text-rose-400";
    case "archived":
      return "bg-slate-500/10 text-slate-600 dark:text-slate-400";
    default:
      return "bg-amber-500/10 text-amber-600 dark:text-amber-400";
  }
}

export default function SellerProductsPage() {
  const [products, setProducts] = useState<SellerProduct[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const res = await apiFetch<ProductsResponse>(
          "/api/products/seller/my-products",
        );
        if (!active) return;
        setProducts(extractProducts(res));
      } catch {
        if (active) setProducts([]);
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  if (loading) return <TableSkeleton rows={5} cols={5} />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold">My Products</h1>
          <p className="text-sm text-[var(--text-muted)]">
            Manage submitted digital assets and review moderation status.
          </p>
        </div>
        <Link
          href="/dashboard/seller/products/add"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-sm font-medium text-white transition"
        >
          <PackagePlus className="w-4 h-4" />
          Add Product
        </Link>
      </div>

      {products.length === 0 ? (
        <EmptyState
          title="No products submitted yet"
          description="Add your first digital asset to send it for admin review."
        />
      ) : (
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-[var(--bg-tint)] text-[var(--text-muted)] text-xs uppercase">
                <tr>
                  <th className="px-5 py-3">Product</th>
                  <th className="px-5 py-3">Category</th>
                  <th className="px-5 py-3">Price</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Asset</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {products.map((item, idx) => {
                  const id = item._id || item.id || String(idx);
                  const displayPrice =
                    typeof item.discountPrice === "number" &&
                    item.discountPrice > 0
                      ? item.discountPrice
                      : Number(item.price) || 0;
                  const status =
                    item.status || item.moderationStatus || "pending";

                  return (
                    <tr key={id}>
                      <td className="px-5 py-4 font-medium">
                        {item.title || id}
                      </td>
                      <td className="px-5 py-4 text-[var(--text-muted)]">
                        {item.category || "—"}
                      </td>
                      <td className="px-5 py-4">${displayPrice.toFixed(2)}</td>
                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex px-2.5 py-1 rounded-full text-xs font-medium capitalize ${getStatusBadgeClass(status)}`}
                        >
                          {status}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        {item.downloadUrl ? (
                          <a
                            href={item.downloadUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-indigo-600 dark:text-indigo-400 hover:underline text-xs font-medium"
                          >
                            Link
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        ) : (
                          <span className="text-xs text-[var(--text-muted)]">
                            —
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
