"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  Check,
  X,
  Archive,
  Trash2,
  Link2,
  Eraser,
  Plus,
  Pencil,
} from "lucide-react";
import { toast } from "sonner";
import { apiFetch, type ProductItem } from "@/lib/api";
import { TableSkeleton } from "@/components/shared/Skeletons";
import EmptyState from "@/components/shared/EmptyState";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";

const FALLBACK_AFFILIATE_IMAGE = "/images/affiliate-placeholder.svg";

interface AdminProduct extends ProductItem {
  title?: string;
  status?: "pending" | "approved" | "rejected" | "archived";
  rejectionReason?: string;
  productType?: "native" | "affiliate" | string;
  affiliateUrl?: string;
}

interface ProductFormState {
  title: string;
  category: string;
  price: string;
  discountPrice: string;
  thumbnail: string;
  affiliateUrl: string;
  description: string;
}

const EMPTY_AFFILIATE_FORM: ProductFormState = {
  title: "",
  category: "AI Tools",
  price: "0",
  discountPrice: "",
  thumbnail: "",
  affiliateUrl: "",
  description: "",
};

function getProductTitle(p: AdminProduct): string {
  return p.title || p.name || p._id;
}

function getDisplayPrice(p: AdminProduct): number {
  const base = Number(p.price) || 0;
  const disc = Number(p.discountPrice) || 0;
  if (disc > 0 && disc < base) return disc;
  return base;
}

function isAffiliateProduct(p: AdminProduct): boolean {
  return p.productType === "affiliate" || Boolean(p.affiliateUrl?.trim());
}

async function resolveOgImage(targetUrl: string): Promise<string | null> {
  try {
    const res = await fetch(
      `/api/og-image?url=${encodeURIComponent(targetUrl)}`,
      { cache: "no-store" },
    );
    if (!res.ok) return null;
    const data = (await res.json()) as { image?: string | null };
    if (data?.image && /^https?:\/\//i.test(data.image)) {
      return data.image.trim();
    }
    return null;
  } catch {
    return null;
  }
}

export default function AdminProductsPage() {
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | "affiliate">("all");
  const [rejectTarget, setRejectTarget] = useState<AdminProduct | null>(null);
  const [rejectionReason, setRejectionReason] = useState("");
  const [affiliateTarget, setAffiliateTarget] = useState<AdminProduct | null>(
    null,
  );
  const [affiliateUrlInput, setAffiliateUrlInput] = useState("");
  const [editTarget, setEditTarget] = useState<AdminProduct | null>(null);
  const [editForm, setEditForm] =
    useState<ProductFormState>(EMPTY_AFFILIATE_FORM);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [newAffiliate, setNewAffiliate] =
    useState<ProductFormState>(EMPTY_AFFILIATE_FORM);
  const [deleteTarget, setDeleteTarget] = useState<AdminProduct | null>(null);
  const [busy, setBusy] = useState(false);

  async function fetchAdminProducts() {
    const res = await apiFetch<
      { data?: AdminProduct[]; products?: AdminProduct[] } | AdminProduct[]
    >("/api/admin/products");
    return Array.isArray(res) ? res : res?.data || res?.products || [];
  }

  useEffect(() => {
    let active = true;
    fetchAdminProducts()
      .then((list) => {
        if (active) setProducts(list);
      })
      .catch(() => active && setProducts([]))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  function openEditModal(p: AdminProduct) {
    const raw = p as unknown as Record<string, unknown>;
    setEditTarget(p);
    setEditForm({
      title: getProductTitle(p),
      category: String(p.categoryName || p.category || "AI Tools"),
      price: String(p.price ?? 0),
      discountPrice:
        p.discountPrice !== undefined && p.discountPrice !== null
          ? String(p.discountPrice)
          : "",
      thumbnail: String(p.thumbnail || p.imageUrl || ""),
      affiliateUrl: String(p.affiliateUrl || ""),
      description: String(
        p.fullDescription || raw.description || p.shortDescription || "",
      ),
    });
  }

  async function handleSaveEdit(e: FormEvent) {
    e.preventDefault();
    if (!editTarget || busy) return;

    const title = editForm.title.trim();
    const affiliateUrl = editForm.affiliateUrl.trim();
    if (!title) {
      toast.error("Product title is required.");
      return;
    }
    if (affiliateUrl && !/^https?:\/\//i.test(affiliateUrl)) {
      toast.error("Enter a valid http:// or https:// Affiliate URL.");
      return;
    }

    setBusy(true);
    const toastId = `prod-edit-${editTarget._id}`;
    toast.loading("Saving product changes...", { id: toastId });

    try {
      const payload: Record<string, unknown> = {
        name: title,
        title,
        categoryName: editForm.category.trim() || "AI Tools",
        category: editForm.category.trim() || "AI Tools",
        price: Number(editForm.price) || 0,
        thumbnail: editForm.thumbnail.trim(),
        imageUrl: editForm.thumbnail.trim(),
        shortDescription: editForm.description.trim().slice(0, 180),
        fullDescription: editForm.description.trim(),
        description: editForm.description.trim(),
        affiliateUrl,
      };
      if (editForm.discountPrice.trim() !== "") {
        payload.discountPrice = Number(editForm.discountPrice) || 0;
      }

      const res = await apiFetch<{
        data?: AdminProduct;
        product?: AdminProduct;
      }>(`/api/products/${editTarget._id}`, {
        method: "PATCH",
        body: JSON.stringify(payload),
      });

      const updatedItem = res?.data || res?.product;
      setProducts((prev) =>
        prev.map((p) =>
          p._id === editTarget._id
            ? { ...p, ...payload, ...(updatedItem || {}) }
            : p,
        ),
      );
      toast.success("Product updated.", { id: toastId });
      setEditTarget(null);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Product update failed.",
        { id: toastId },
      );
    } finally {
      setBusy(false);
    }
  }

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

  async function saveAffiliateUrl(productId: string, nextUrl: string) {
    const trimmed = nextUrl.trim();
    if (trimmed && !/^https?:\/\//i.test(trimmed)) {
      toast.error("Enter a valid http:// or https:// URL.");
      return;
    }

    setBusy(true);
    toast.loading(
      trimmed ? "Saving affiliate URL..." : "Removing affiliate URL...",
      { id: `prod-aff-${productId}` },
    );

    try {
      const res = await apiFetch<{
        data?: AdminProduct;
        product?: AdminProduct;
        affiliateUrl?: string;
      }>(`/api/products/${productId}`, {
        method: "PATCH",
        body: JSON.stringify({ affiliateUrl: trimmed }),
      });
      const updatedItem = res?.data || res?.product;
      const savedUrl =
        typeof updatedItem?.affiliateUrl === "string"
          ? updatedItem.affiliateUrl
          : typeof res?.affiliateUrl === "string"
            ? res.affiliateUrl
            : trimmed;

      setProducts((prev) =>
        prev.map((p) =>
          p._id === productId
            ? { ...(updatedItem || p), affiliateUrl: savedUrl }
            : p,
        ),
      );
      toast.success(
        savedUrl ? "Affiliate URL updated." : "Affiliate URL removed.",
        { id: `prod-aff-${productId}` },
      );
      setAffiliateTarget(null);
      setAffiliateUrlInput("");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Affiliate URL update failed.",
        { id: `prod-aff-${productId}` },
      );
    } finally {
      setBusy(false);
    }
  }

  async function handleAddAffiliateProduct(e: FormEvent) {
    e.preventDefault();
    if (busy) return;

    const title = newAffiliate.title.trim();
    const affiliateUrl = newAffiliate.affiliateUrl.trim();
    const thumbnail = newAffiliate.thumbnail.trim();
    const description = newAffiliate.description.trim();
    const price = Number(newAffiliate.price) || 0;

    if (!title || !affiliateUrl) {
      toast.error("Title and Affiliate URL are required.");
      return;
    }
    if (!/^https?:\/\//i.test(affiliateUrl)) {
      toast.error("Enter a valid http:// or https:// Affiliate URL.");
      return;
    }

    setBusy(true);
    toast.loading(
      thumbnail
        ? "Adding affiliate product..."
        : "Fetching product image & adding deal...",
      { id: "prod-aff-add" },
    );

    try {
      let resolvedThumbnail = thumbnail;
      if (!resolvedThumbnail) {
        const fetched = await resolveOgImage(affiliateUrl);
        resolvedThumbnail = fetched || FALLBACK_AFFILIATE_IMAGE;
      }

      await apiFetch("/api/products", {
        method: "POST",
        body: JSON.stringify({
          name: title,
          title,
          categoryName: newAffiliate.category.trim() || "AI Tools",
          category: newAffiliate.category.trim() || "AI Tools",
          price,
          stock: 999,
          thumbnail: resolvedThumbnail,
          imageUrl: resolvedThumbnail,
          shortDescription: description || "Curated partner affiliate deal.",
          fullDescription: description || "Curated partner affiliate deal.",
          description: description || "Curated partner affiliate deal.",
          productType: "affiliate",
          affiliateUrl,
          fileType: "External Link",
          fileSize: "Web",
          status: "approved",
        }),
      });

      const refreshed = await fetchAdminProducts();
      setProducts(refreshed);
      setAddModalOpen(false);
      setNewAffiliate(EMPTY_AFFILIATE_FORM);
      setFilter("affiliate");
      toast.success(
        resolvedThumbnail === FALLBACK_AFFILIATE_IMAGE
          ? "Affiliate product added (using placeholder image)."
          : "Affiliate product added with auto-fetched image.",
        { id: "prod-aff-add" },
      );
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to add affiliate product.",
        { id: "prod-aff-add" },
      );
    } finally {
      setBusy(false);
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

  const visibleProducts =
    filter === "affiliate"
      ? products.filter((p) => isAffiliateProduct(p))
      : products;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold">
            Products Moderation
          </h1>
          <p className="text-sm text-[var(--text-muted)]">
            Approve, edit details &amp; Markdown descriptions, manage affiliate
            URLs, or add new deals.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start">
          <button
            type="button"
            onClick={() => setAddModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium cursor-pointer transition"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Affiliate Product
          </button>

          <div className="inline-flex rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1">
            <button
              type="button"
              onClick={() => setFilter("all")}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
                filter === "all"
                  ? "bg-indigo-600 text-white"
                  : "text-[var(--text-muted)]"
              }`}
            >
              All ({products.length})
            </button>
            <button
              type="button"
              onClick={() => setFilter("affiliate")}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
                filter === "affiliate"
                  ? "bg-indigo-600 text-white"
                  : "text-[var(--text-muted)]"
              }`}
            >
              Affiliate ({products.filter((p) => isAffiliateProduct(p)).length})
            </button>
          </div>
        </div>
      </div>

      {visibleProducts.length === 0 ? (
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
                {visibleProducts.map((p) => {
                  const title = getProductTitle(p);
                  const isAffiliate = isAffiliateProduct(p);
                  return (
                    <tr key={p._id}>
                      <td className="px-5 py-4">
                        <div className="font-semibold">{title}</div>
                        {isAffiliate && (
                          <div className="mt-1 text-xs text-[var(--text-muted)] truncate max-w-xs">
                            Affiliate:{" "}
                            {p.affiliateUrl ? p.affiliateUrl : "Not set"}
                          </div>
                        )}
                      </td>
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
                            onClick={() => openEditModal(p)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-indigo-500/30 text-indigo-700 dark:text-indigo-300 text-xs disabled:opacity-50 cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                            Edit
                          </button>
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
                          {isAffiliate && (
                            <>
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() => {
                                  setAffiliateTarget(p);
                                  setAffiliateUrlInput(p.affiliateUrl || "");
                                }}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-cyan-500/30 text-cyan-700 dark:text-cyan-300 text-xs disabled:opacity-50 cursor-pointer"
                              >
                                <Link2 className="w-3.5 h-3.5" />
                                Edit URL
                              </button>
                              {p.affiliateUrl && (
                                <button
                                  type="button"
                                  disabled={busy}
                                  onClick={() => saveAffiliateUrl(p._id, "")}
                                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-amber-500/30 text-amber-700 dark:text-amber-300 text-xs disabled:opacity-50 cursor-pointer"
                                >
                                  <Eraser className="w-3.5 h-3.5" />
                                  Remove URL
                                </button>
                              )}
                            </>
                          )}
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

      {editTarget && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveEdit}
            className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 space-y-4"
          >
            <h2 className="text-lg font-bold">
              Edit Product — &ldquo;{getProductTitle(editTarget)}&rdquo;
            </h2>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium mb-1">
                  Product Title *
                </label>
                <input
                  type="text"
                  required
                  value={editForm.title}
                  onChange={(e) =>
                    setEditForm((prev) => ({ ...prev, title: e.target.value }))
                  }
                  className="w-full h-10 px-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium mb-1">
                    Category
                  </label>
                  <input
                    type="text"
                    value={editForm.category}
                    onChange={(e) =>
                      setEditForm((prev) => ({
                        ...prev,
                        category: e.target.value,
                      }))
                    }
                    className="w-full h-10 px-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">
                    Price (USD)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={editForm.price}
                    onChange={(e) =>
                      setEditForm((prev) => ({
                        ...prev,
                        price: e.target.value,
                      }))
                    }
                    className="w-full h-10 px-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">
                    Discount Price
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={editForm.discountPrice}
                    onChange={(e) =>
                      setEditForm((prev) => ({
                        ...prev,
                        discountPrice: e.target.value,
                      }))
                    }
                    placeholder="Optional"
                    className="w-full h-10 px-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">
                  Thumbnail URL
                </label>
                <input
                  type="url"
                  value={editForm.thumbnail}
                  onChange={(e) =>
                    setEditForm((prev) => ({
                      ...prev,
                      thumbnail: e.target.value,
                    }))
                  }
                  className="w-full h-10 px-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">
                  Affiliate URL
                </label>
                <input
                  type="url"
                  value={editForm.affiliateUrl}
                  onChange={(e) =>
                    setEditForm((prev) => ({
                      ...prev,
                      affiliateUrl: e.target.value,
                    }))
                  }
                  placeholder="https://..."
                  className="w-full h-10 px-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">
                  Description (supports ## headings, - bullet lists, **bold**,
                  [link](url))
                </label>
                <textarea
                  rows={8}
                  value={editForm.description}
                  onChange={(e) =>
                    setEditForm((prev) => ({
                      ...prev,
                      description: e.target.value,
                    }))
                  }
                  className="w-full p-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm font-mono"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditTarget(null)}
                className="px-4 py-2 rounded-xl border border-[var(--border-subtle)] text-sm cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={busy}
                className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm disabled:opacity-60 cursor-pointer"
              >
                Save Changes
              </button>
            </div>
          </form>
        </div>
      )}

      {addModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <form
            onSubmit={handleAddAffiliateProduct}
            className="w-full max-w-lg rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 space-y-4"
          >
            <h2 className="text-lg font-bold">Add Affiliate Product</h2>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium mb-1">
                  Product Title *
                </label>
                <input
                  type="text"
                  required
                  value={newAffiliate.title}
                  onChange={(e) =>
                    setNewAffiliate((prev) => ({
                      ...prev,
                      title: e.target.value,
                    }))
                  }
                  placeholder="e.g., vidBoard AI"
                  className="w-full h-10 px-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium mb-1">
                    Category
                  </label>
                  <input
                    type="text"
                    value={newAffiliate.category}
                    onChange={(e) =>
                      setNewAffiliate((prev) => ({
                        ...prev,
                        category: e.target.value,
                      }))
                    }
                    placeholder="AI Tools"
                    className="w-full h-10 px-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">
                    Price (USD)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={newAffiliate.price}
                    onChange={(e) =>
                      setNewAffiliate((prev) => ({
                        ...prev,
                        price: e.target.value,
                      }))
                    }
                    className="w-full h-10 px-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">
                  Affiliate URL *
                </label>
                <input
                  type="url"
                  required
                  value={newAffiliate.affiliateUrl}
                  onChange={(e) =>
                    setNewAffiliate((prev) => ({
                      ...prev,
                      affiliateUrl: e.target.value,
                    }))
                  }
                  placeholder="https://appsumo.com/..."
                  className="w-full h-10 px-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">
                  Thumbnail URL (auto-fetched from URL if empty)
                </label>
                <input
                  type="url"
                  value={newAffiliate.thumbnail}
                  onChange={(e) =>
                    setNewAffiliate((prev) => ({
                      ...prev,
                      thumbnail: e.target.value,
                    }))
                  }
                  placeholder="Leave empty to auto-fetch og:image"
                  className="w-full h-10 px-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">
                  Description (Markdown supported)
                </label>
                <textarea
                  rows={4}
                  value={newAffiliate.description}
                  onChange={(e) =>
                    setNewAffiliate((prev) => ({
                      ...prev,
                      description: e.target.value,
                    }))
                  }
                  placeholder="## Why buy?&#10;- Feature one&#10;- Feature two"
                  className="w-full p-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  setAddModalOpen(false);
                  setNewAffiliate(EMPTY_AFFILIATE_FORM);
                }}
                className="px-4 py-2 rounded-xl border border-[var(--border-subtle)] text-sm cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={busy}
                className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm disabled:opacity-60 cursor-pointer"
              >
                Add Product
              </button>
            </div>
          </form>
        </div>
      )}

      {affiliateTarget && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 space-y-4">
            <h2 className="text-lg font-bold">
              Affiliate URL — &ldquo;{getProductTitle(affiliateTarget)}&rdquo;
            </h2>
            <input
              type="url"
              value={affiliateUrlInput}
              onChange={(e) => setAffiliateUrlInput(e.target.value)}
              placeholder="https://appsumo.com/..."
              className="w-full h-11 px-3.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setAffiliateTarget(null);
                  setAffiliateUrlInput("");
                }}
                className="px-4 py-2 rounded-xl border border-[var(--border-subtle)] text-sm cursor-pointer"
              >
                Cancel
              </button>
              {affiliateUrlInput.trim() && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => saveAffiliateUrl(affiliateTarget._id, "")}
                  className="px-4 py-2 rounded-xl border border-amber-500/30 text-amber-700 dark:text-amber-300 text-sm disabled:opacity-60 cursor-pointer"
                >
                  Clear URL
                </button>
              )}
              <button
                type="button"
                disabled={busy}
                onClick={() =>
                  saveAffiliateUrl(affiliateTarget._id, affiliateUrlInput)
                }
                className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm disabled:opacity-60 cursor-pointer"
              >
                Save URL
              </button>
            </div>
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
