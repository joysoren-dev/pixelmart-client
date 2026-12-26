"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Loader2, PackagePlus } from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";

export default function AddSellerProductPage() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("UI Kits");
  const [fileType, setFileType] = useState("Figma + Tailwind");
  const [price, setPrice] = useState("");
  const [discountPrice, setDiscountPrice] = useState("");
  const [stock, setStock] = useState("100");
  const [imageUrl, setImageUrl] = useState("");
  const [downloadUrl, setDownloadUrl] = useState("");
  const [shortDescription, setShortDescription] = useState("");
  const [description, setDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!title.trim() || !price || submitting) return;

    const numericPrice = Number(price);
    const numericDiscount = discountPrice ? Number(discountPrice) : undefined;
    const numericStock = Number(stock) || 100;

    if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
      toast.error("Enter a valid product price.", { id: "add-product" });
      return;
    }

    if (
      numericDiscount !== undefined &&
      (!Number.isFinite(numericDiscount) || numericDiscount >= numericPrice)
    ) {
      toast.error("Discount price must be lower than regular price.", {
        id: "add-product",
      });
      return;
    }

    setSubmitting(true);
    toast.loading("Submitting product for review...", { id: "add-product" });

    try {
      await apiFetch("/api/products", {
        method: "POST",
        body: JSON.stringify({
          title: title.trim(),
          category,
          fileType: fileType.trim() || undefined,
          price: numericPrice,
          discountPrice: numericDiscount,
          stock: numericStock,
          imageUrl: imageUrl.trim() || undefined,
          downloadUrl: downloadUrl.trim() || undefined,
          shortDescription: shortDescription.trim() || undefined,
          description: description.trim() || shortDescription.trim(),
        }),
      });
      toast.success("Product saved as Pending for admin approval.", {
        id: "add-product",
      });
      router.push("/dashboard/seller/products");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to create product.",
        { id: "add-product" },
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-8 space-y-5"
    >
      <div className="flex items-center gap-3">
        <div className="p-2.5 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
          <PackagePlus className="w-5 h-5" />
        </div>
        <div>
          <h1 className="text-2xl font-bold">Add New Product</h1>
          <p className="text-sm text-[var(--text-muted)]">
            New submissions start in Pending status until approved by an admin.
          </p>
        </div>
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
            placeholder="Aurora Design System"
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
            min="1"
            step="0.01"
            required
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            placeholder="49"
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
            placeholder="34"
            className="w-full h-11 px-3.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-medium text-[var(--text-muted)]">
            Stock / License Qty
          </label>
          <input
            type="number"
            min="1"
            step="1"
            required
            value={stock}
            onChange={(e) => setStock(e.target.value)}
            placeholder="100"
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
            placeholder="Figma, ZIP, PDF, SVG"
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
            placeholder="https://res.cloudinary.com/..."
            className="w-full h-11 px-3.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-medium text-[var(--text-muted)]">
            Download / Asset URL
          </label>
          <input
            type="url"
            required
            value={downloadUrl}
            onChange={(e) => setDownloadUrl(e.target.value)}
            placeholder="https://.../asset.zip or dummy.pdf"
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
          required
          value={shortDescription}
          onChange={(e) => setShortDescription(e.target.value)}
          placeholder="Concise 1-line pitch for cards and search results"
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
          placeholder="Included files, license details, and usage notes..."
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
        {submitting ? "Saving..." : "Submit for Approval"}
      </button>
    </form>
  );
}
