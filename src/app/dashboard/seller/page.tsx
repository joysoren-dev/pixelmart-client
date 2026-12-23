"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Plus, Trash2, Archive, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import { apiFetch, type ProductItem } from "@/lib/api";
import { TableSkeleton } from "@/components/shared/Skeletons";
import EmptyState from "@/components/shared/EmptyState";
import ConfirmDialog from "@/components/shared/ConfirmDialog";

interface SellerProduct extends ProductItem {
  status?: string;
  rejectionReason?: string;
}

export default function SellerProductsPage() {
  const [products, setProducts] = useState<SellerProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [target, setTarget] = useState<SellerProduct | null>(null);
  const [busy, setBusy] = useState(false);

  async function loadProducts() {
    try {
      const data = await apiFetch<
        { products?: SellerProduct[] } | SellerProduct[]
      >("/api/products/seller/my-products");
      setProducts(Array.isArray(data) ? data : data.products || []);
    } catch {
      setProducts([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadProducts();
  }, []);

  async function handleArchiveOrDelete() {
    if (!target || busy) return;
    setBusy(true);
    toast.loading("Removing product...", { id: `delete-${target._id}` });
    try {
      await apiFetch(`/api/products/${target._id}`, { method: "DELETE" });
      setProducts((prev) => prev.filter((p) => p._id !== target._id));
      toast.success("Product removed/archived.", {
        id: `delete-${target._id}`,
      });
      setTarget(null);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to remove product.",
        { id: `delete-${target._id}` },
      );
    } finally {
      setBusy(false);
    }
  }

  if (loading) return <TableSkeleton rows={5} cols={4} />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold">My Products</h1>
          <p className="text-sm text-[var(--text-muted)]">
            Review approval status, rejection notes, and manage your catalog.
          </p>
        </div>
        <Link
          href="/dashboard/seller/products/add"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-sm font-medium text-white transition"
        >
          <Plus className="w-4 h-4" />
          Add Product
        </Link>
      </div>

      {products.length === 0 ? (
        <EmptyState
          title="No products yet"
          description="Submit your first UI kit, template, or packaging pack for moderation."
          action={
            <Link
              href="/dashboard/seller/products/add"
              className="px-4 py-2 rounded-xl bg-indigo-600 text-sm font-medium text-white"
            >
              Add Product
            </Link>
          }
        />
      ) : (
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-[var(--bg-tint)] text-[var(--text-muted)] text-xs uppercase">
                <tr>
                  <th className="px-5 py-3">Asset</th>
                  <th className="px-5 py-3">Price</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Sales</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {products.map((item) => (
                  <tr key={item._id}>
                    <td className="px-5 py-4">
                      <p className="font-semibold">{item.name}</p>
                      {item.rejectionReason && (
                        <p className="mt-1 inline-flex items-center gap-1 text-xs text-rose-600 dark:text-rose-400">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                          {item.rejectionReason}
                        </p>
                      )}
                    </td>
                    <td className="px-5 py-4 font-semibold">
                      ${Number(item.discountPrice || item.price).toFixed(2)}
                    </td>
                    <td className="px-5 py-4 capitalize">
                      <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-[var(--bg-tint)]">
                        {item.status || "pending"}
                      </span>
                    </td>
                    <td className="px-5 py-4">{item.totalSales ?? 0}</td>
                    <td className="px-5 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => setTarget(item)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-rose-500/30 text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 text-xs font-medium cursor-pointer transition"
                      >
                        <Archive className="w-3.5 h-3.5" />
                        Archive
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(target)}
        title="Archive / Remove Product?"
        description={
          target
            ? `This will remove "${target.name}" from active seller listings.`
            : ""
        }
        confirmLabel="Confirm Remove"
        loading={busy}
        onCancel={() => setTarget(null)}
        onConfirm={handleArchiveOrDelete}
      />
    </div>
  );
}
