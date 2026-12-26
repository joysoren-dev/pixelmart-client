"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Loader2, Save } from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import LoadingSpinner from "@/components/shared/LoadingSpinner";

interface EditableProduct {
  _id?: string;
  id?: string;
  title?: string;
  name?: string;
  category?: string;
  fileType?: string;
  price?: number;
  discountPrice?: number;
  stock?: number;
  imageUrl?: string;
  thumbnail?: string;
  downloadUrl?: string;
  shortDescription?: string;
  description?: string;
  fullDescription?: string;
}

export default function EditSellerProductPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("UI Kits");
  const [fileType, setFileType] = useState("");
  const [price, setPrice] = useState("");
  const [discountPrice, setDiscountPrice] = useState("");
  const [stock, setStock] = useState("100");
  const [imageUrl, setImageUrl] = useState("");
  const [downloadUrl, setDownloadUrl] = useState("");
  const [shortDescription, setShortDescription] = useState("");
  const [description, setDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    async function load() {
      if (!id) return;
      try {
        const res = await apiFetch<
          | { data?: EditableProduct; product?: EditableProduct }
          | EditableProduct
        >(`/api/products/${encodeURIComponent(id)}`);
        if (!active) return;

        const item =
          "data" in res && res.data
            ? res.data
            : "product" in res && res.product
              ? res.product
              : (res as EditableProduct);

        if (!item || (!item._id && !item.id && !item.title && !item.name)) {
          setNotFound(true);
          return;
        }

        setTitle(item.title || item.name || "");
        setCategory(item.category || "UI Kits");
        setFileType(item.fileType || "");
        setPrice(item.price !== undefined ? String(item.price) : "");
        setDiscountPrice(
          item.discountPrice !== undefined && item.discountPrice !== null
            ? String(item.discountPrice)
            : "",
        );
        setStock(item.stock !== undefined ? String(item.stock) : "100");
        setImageUrl(item.imageUrl || item.thumbnail || "");
        setDownloadUrl(item.downloadUrl || "");
        setShortDescription(item.shortDescription || "");
        setDescription(item.description || item.fullDescription || "");
      } catch {
        if (active) setNotFound(true);
      } finally {
        if (active) setLoading(false);
      }
    }

    load();
    return () => {
      active = false;
    };
  }, [id]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!id || submitting) return;

    const numericPrice = Number(price);
    const numericStock = Number(stock);
    const numericDiscount =
      discountPrice.trim() !== "" ? Number(discountPrice) : undefined;

    if (!title.trim()) {
      toast.error("Product title is required.", { id: "edit-product" });
      return;
    }
    if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
      toast.error("Enter a valid product price.", { id: "edit-product" });
      return;
    }
    if (
      numericDiscount !== undefined &&
      (!Number.isFinite(numericDiscount) ||
        numericDiscount < 0 ||
        numericDiscount >= numericPrice)
    ) {
      toast.error("Discount price must be lower than regular price.", {
        id: "edit-product",
      });
      return;
    }
    if (!Number.isFinite(numericStock) || numericStock < 0) {
      toast.error("Enter a valid stock quantity.", { id: "edit-product" });
      return;
    }

    setSubmitting(true);
    toast.loading("Saving changes...", { id: "edit-product" });

    try {
      await apiFetch(`/api/products/${encodeURIComponent(id)}`, {
        method: "PATCH",
        body: JSON.stringify({
          title: title.trim(),
          category,
          fileType: fileType.trim() || undefined,
          price: numericPrice,
          discountPrice: numericDiscount,
          stock: Math.floor(numericStock),
          imageUrl: imageUrl.trim() || undefined,
          downloadUrl: downloadUrl.trim() || undefined,
          shortDescription: shortDescription.trim() || undefined,
          description: description.trim() || shortDescription.trim(),
        }),
      });
      toast.success("Product updated and sent for pending review.", {
        id: "edit-product",
      });
      router.push("/dashboard/seller/products");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to update product.",
        { id: "edit-product" },
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) return <LoadingSpinner label="Loading product..." />;

  if (notFound) {
    return (
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 space-y-3">
        <h1 className="text-xl font-bold">Product not found</h1>
        <p className="text-sm text-[var(--text-muted)]">
          This product may have been deleted or does not belong to your store.
        </p>
        <Link
          href="/dashboard/seller/products"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-indigo-600 dark:text-indigo-400 hover:underline"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to My Products
        </Link>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-8 space-y-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Edit Product</h1>
          <p className="text-sm text-[var(--text-muted)]">
            Updating a product resets its moderation status to Pending.
          </p>
        </div>
        <Link
          href="/dashboard/seller/products"
          className="inline-flex items-center gap-1.5 text-sm text-[var(--text-muted)] hover:text-indigo-600"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-[var(--text-muted)]">
            Product Title
          </label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full h-11 px-3.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-medium text-[var(--text-muted)]">
            Category
          </label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full h-11 px-3.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm"
          >
            <option value="UI Kits">UI Kits</option>
            <option value="Templates">Templates</option>
            <option value="Packaging">Packaging</option>
            <option value="Icons">Icons</option>
            <option value="Prompts">Prompts</option>
            <option value="Accessories">Accessories</option>
          </select>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-medium text-[var(--text-muted)]">
            Price (USD)
          </label>
          <input
            type="number"
            min="0.01"
            step="0.01"
            required
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            className="w-full h-11 px-3.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-medium text-[var(--text-muted)]">
            Discount Price (Optional)
          </label>
          <input
            type="number"
            min="0"
            step="0.01"
            value={discountPrice}
            onChange={(e) => setDiscountPrice(e.target.value)}
            className="w-full h-11 px-3.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-medium text-[var(--text-muted)]">
            Stock / License Qty
          </label>
          <input
            type="number"
            min="0"
            step="1"
            required
            value={stock}
            onChange={(e) => setStock(e.target.value)}
            className="w-full h-11 px-3.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-medium text-[var(--text-muted)]">
            File Format
          </label>
          <input
            type="text"
            value={fileType}
            onChange={(e) => setFileType(e.target.value)}
            className="w-full h-11 px-3.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-medium text-[var(--text-muted)]">
            Preview Image URL
          </label>
          <input
            type="url"
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
            className="w-full h-11 px-3.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-medium text-[var(--text-muted)]">
            Download / Asset URL
          </label>
          <input
            type="url"
            value={downloadUrl}
            onChange={(e) => setDownloadUrl(e.target.value)}
            className="w-full h-11 px-3.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-medium text-[var(--text-muted)]">
          Short Summary
        </label>
        <input
          type="text"
          value={shortDescription}
          onChange={(e) => setShortDescription(e.target.value)}
          className="w-full h-11 px-3.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm"
        />
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-medium text-[var(--text-muted)]">
          Full Description
        </label>
        <textarea
          rows={4}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="w-full p-3.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm"
        />
      </div>

      <button
        type="submit"
        disabled={submitting}
        aria-busy={submitting}
        className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-sm font-medium text-white disabled:opacity-60 cursor-pointer transition"
      >
        {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
        {submitting ? "Saving..." : "Save Changes"}
        {!submitting && <Save className="w-4 h-4" />}
      </button>
    </form>
  );
}
