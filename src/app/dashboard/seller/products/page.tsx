"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Archive,
  ExternalLink,
  PackagePlus,
  Pencil,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import { TableSkeleton } from "@/components/shared/Skeletons";
import EmptyState from "@/components/shared/EmptyState";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";

interface SellerProduct {
  _id?: string;
  id?: string;
  title?: string;
  name?: string;
  category?: string;
  categoryName?: string;
  fileType?: string;
  fileStorageKey?: string;
  price?: number;
  discountPrice?: number;
  status?: string;
  moderationStatus?: string;
  rejectionReason?: string;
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

function toSafeNumber(value: unknown, fallback = 0): number {
  const num = Number(value);
  return Number.isFinite(num) ? num : fallback;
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
  const [deleteTarget, setDeleteTarget] = useState<{
    id: string;
    title: string;
  } | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [archivingId, setArchivingId] = useState<string | null>(null);

  const loadProducts = useCallback(async (activeRef?: { current: boolean }) => {
    try {
      const res = await apiFetch<ProductsResponse>(
        "/api/products/seller/my-products",
      );
      if (activeRef && !activeRef.current) return;
      setProducts(extractProducts(res));
    } catch {
      if (!activeRef || activeRef.current) setProducts([]);
    } finally {
      if (!activeRef || activeRef.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    const activeRef = { current: true };
    loadProducts(activeRef);
    return () => {
      activeRef.current = false;
    };
  }, [loadProducts]);

  async function handleArchive(productId: string, currentStatus: string) {
    if (archivingId) return;
    const nextStatus =
      currentStatus.toLowerCase() === "archived" ? "pending" : "archived";
    setArchivingId(productId);
    const toastId = `arch-prod-${productId}`;
    toast.loading(
      nextStatus === "archived"
        ? "Archiving product..."
        : "Restoring product...",
      { id: toastId },
    );
    try {
      await apiFetch(`/api/products/${productId}/archive`, {
        method: "PATCH",
        body: JSON.stringify({ status: nextStatus }),
      });
      setProducts((prev) =>
        prev.map((p, i) => {
          const pid = p._id || p.id || String(i);
          return pid === productId ? { ...p, status: nextStatus } : p;
        }),
      );
      toast.success(
        nextStatus === "archived"
          ? "Product archived."
          : "Product moved to pending review.",
        { id: toastId },
      );
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not update status.",
        { id: toastId },
      );
    } finally {
      setArchivingId(null);
    }
  }

  async function handleDelete() {
    if (!deleteTarget || deleting) return;
    setDeleting(true);
    const toastId = `del-prod-${deleteTarget.id}`;
    toast.loading("Deleting product...", { id: toastId });
    try {
      await apiFetch(`/api/products/${deleteTarget.id}`, { method: "DELETE" });
      setProducts((prev) =>
        prev.filter((p, i) => (p._id || p.id || String(i)) !== deleteTarget.id),
      );
      toast.success("Product deleted.", { id: toastId });
      setDeleteTarget(null);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Delete failed.", {
        id: toastId,
      });
    } finally {
      setDeleting(false);
    }
  }

  if (loading) return <TableSkeleton rows={5} cols={6} />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold">My Products</h1>
          <p className="text-sm text-[var(--text-muted)]">
            Manage submitted digital assets, archive status, and review
            feedback.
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
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {products.map((item, idx) => {
                  const id = item._id || item.id || String(idx);
                  const title = item.title || item.name || id;
                  const basePrice = toSafeNumber(item.price, 0);
                  const discPrice = toSafeNumber(item.discountPrice, 0);
                  const displayPrice =
                    discPrice > 0 && discPrice < basePrice
                      ? discPrice
                      : basePrice;
                  const status =
                    item.status || item.moderationStatus || "pending";
                  const isArchived = status.toLowerCase() === "archived";

                  return (
                    <tr key={id}>
                      <td className="px-5 py-4">
                        <p className="font-medium">{title}</p>
                        {status.toLowerCase() === "rejected" &&
                          item.rejectionReason && (
                            <p className="text-xs text-rose-600 dark:text-rose-400 mt-0.5">
                              Reason: {item.rejectionReason}
                            </p>
                          )}
                      </td>
                      <td className="px-5 py-4 text-[var(--text-muted)]">
                        {item.category || item.categoryName || "—"}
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
                        {item.fileStorageKey ? (
                          <span className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">
                            Private Key
                          </span>
                        ) : item.downloadUrl ? (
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
                      <td className="px-5 py-4">
                        <div className="flex items-center justify-end gap-2">
                          <Link
                            href={`/dashboard/seller/products/${id}/edit`}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[var(--border-subtle)] hover:bg-[var(--bg-tint)] text-xs font-medium"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                            Edit
                          </Link>
                          <button
                            type="button"
                            disabled={archivingId === id}
                            onClick={() => handleArchive(id, status)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[var(--border-subtle)] hover:bg-[var(--bg-tint)] text-xs font-medium cursor-pointer disabled:opacity-60"
                          >
                            <Archive className="w-3.5 h-3.5" />
                            {isArchived ? "Restore" : "Archive"}
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget({ id, title })}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-rose-500/30 text-rose-600 hover:bg-rose-500/10 text-xs font-medium cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete product?"
        description={
          deleteTarget
            ? `Permanently remove "${deleteTarget.title}" from your catalog?`
            : ""
        }
        confirmLabel="Delete Product"
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
