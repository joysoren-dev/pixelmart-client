"use client";

import { useEffect, useState } from "react";
import { Check, X, Archive, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { apiFetch, type ProductItem } from "@/lib/api";
import { TableSkeleton } from "@/components/shared/Skeletons";
import EmptyState from "@/components/shared/EmptyState";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";

interface AdminProduct extends ProductItem {
  title?: string;
  status?: "pending" | "approved" | "rejected" | "archived";
  rejectionReason?: string;
}

function getProductTitle(p: AdminProduct): string {
  return p.title || p.name || p._id;
}

function getDisplayPrice(p: AdminProduct): number {
  const base = Number(p.price) || 0;
  const disc = Number(p.discountPrice) || 0;
  if (disc > 0 && disc < base) return disc;
  return base;
}

export default function AdminProductsPage() {
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [rejectTarget, setRejectTarget] = useState<AdminProduct | null>(null);
  const [rejectionReason, setRejectionReason] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<AdminProduct | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    apiFetch<
      { data?: AdminProduct[]; products?: AdminProduct[] } | AdminProduct[]
    >("/api/admin/products")
      .then((res) => {
        if (!active) return;
        const list = Array.isArray(res)
          ? res
          : res?.data || res?.products || [];
        setProducts(list);
      })
      .catch(() => active && setProducts([]))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  async function updateStatus(
    productId: string,
    status: "approved" | "rejected" | "archived",
    reason?: string,
  ) {
    toast.loading(`Updating product to ${status}...`, {
      id: `prod-status-${productId}`,
    });
    try {
      await apiFetch(`/api/admin/products/${productId}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status, rejectionReason: reason }),
      });
      setProducts((prev) =>
        prev.map((p) =>
          p._id === productId ? { ...p, status, rejectionReason: reason } : p,
        ),
      );
      toast.success(`Product marked as ${status}.`, {
        id: `prod-status-${productId}`,
      });
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Status update failed.",
        {
          id: `prod-status-${productId}`,
        },
      );
    }
  }

  async function handleConfirmReject() {
    if (!rejectTarget || !rejectionReason.trim() || busy) return;
    setBusy(true);
    try {
      await updateStatus(rejectTarget._id, "rejected", rejectionReason.trim());
      setRejectTarget(null);
      setRejectionReason("");
    } finally {
      setBusy(false);
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget || busy) return;
    setBusy(true);
    toast.loading("Deleting product...", {
      id: `prod-del-${deleteTarget._id}`,
    });
    try {
      await apiFetch(`/api/admin/products/${deleteTarget._id}`, {
        method: "DELETE",
      });
      setProducts((prev) => prev.filter((p) => p._id !== deleteTarget._id));
      toast.success("Product deleted.", { id: `prod-del-${deleteTarget._id}` });
      setDeleteTarget(null);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Delete failed.", {
        id: `prod-del-${deleteTarget._id}`,
      });
    } finally {
      setBusy(false);
    }
  }

  if (loading) return <TableSkeleton rows={5} cols={4} />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold">Products Moderation</h1>
        <p className="text-sm text-[var(--text-muted)]">
          Approve pending submissions, reject with a reason, or archive items.
        </p>
      </div>

      {products.length === 0 ? (
        <EmptyState
          title="No products to moderate"
          description="Seller submissions across all statuses will appear here."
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
                  <th className="px-5 py-3 text-right">Moderation</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {products.map((p) => {
                  const title = getProductTitle(p);
                  return (
                    <tr key={p._id}>
                      <td className="px-5 py-4 font-semibold">{title}</td>
                      <td className="px-5 py-4">
                        ${getDisplayPrice(p).toFixed(2)}
                      </td>
                      <td className="px-5 py-4 capitalize">
                        <span className="px-2.5 py-1 rounded-full text-xs bg-[var(--bg-tint)]">
                          {p.status || "pending"}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-right">
                        <div className="inline-flex flex-wrap justify-end gap-1.5">
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => updateStatus(p._id, "approved")}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-600 text-white text-xs disabled:opacity-50 cursor-pointer"
                          >
                            <Check className="w-3.5 h-3.5" />
                            Approve
                          </button>
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => {
                              setRejectTarget(p);
                              setRejectionReason(p.rejectionReason || "");
                            }}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-rose-500/30 text-rose-600 text-xs disabled:opacity-50 cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" />
                            Reject
                          </button>
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => updateStatus(p._id, "archived")}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[var(--border-subtle)] text-xs disabled:opacity-50 cursor-pointer"
                          >
                            <Archive className="w-3.5 h-3.5" />
                            Archive
                          </button>
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => setDeleteTarget(p)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-rose-500/30 text-rose-600 text-xs disabled:opacity-50 cursor-pointer"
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

      {rejectTarget && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 space-y-4">
            <h2 className="text-lg font-bold">
              Reject &ldquo;{getProductTitle(rejectTarget)}&rdquo;
            </h2>
            <textarea
              rows={3}
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              placeholder="Provide a clear reason for the seller..."
              className="w-full p-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setRejectTarget(null)}
                className="px-4 py-2 rounded-xl border border-[var(--border-subtle)] text-sm cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={!rejectionReason.trim() || busy}
                onClick={handleConfirmReject}
                className="px-4 py-2 rounded-xl bg-rose-600 text-white text-sm disabled:opacity-60 cursor-pointer"
              >
                Confirm Reject
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete product permanently?"
        description={
          deleteTarget
            ? `Remove "${getProductTitle(deleteTarget)}" from the database?`
            : ""
        }
        confirmLabel="Delete"
        loading={busy}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
