"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Loader2, PackagePlus } from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";

export default function AddSellerProductPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [categoryName, setCategoryName] = useState("UI Kits");
  const [fileType, setFileType] = useState("Figma + Tailwind");
  const [price, setPrice] = useState("");
  const [discountPrice, setDiscountPrice] = useState("");
  const [thumbnail, setThumbnail] = useState("");
  const [shortDescription, setShortDescription] = useState("");
  const [fullDescription, setFullDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!name.trim() || !price || submitting) return;
    setSubmitting(true);
    toast.loading("Submitting product for review...", { id: "add-product" });

    try {
      await apiFetch("/api/products", {
        method: "POST",
        body: JSON.stringify({
          name: name.trim(),
          categoryName,
          fileType: fileType.trim(),
          price: Number(price),
          discountPrice: discountPrice ? Number(discountPrice) : undefined,
          thumbnail: thumbnail.trim(),
          shortDescription: shortDescription.trim(),
          fullDescription: fullDescription.trim() || shortDescription.trim(),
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
            Product Name
          </label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Aurora Design System"
            className="w-full h-11 px-3.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-medium text-[var(--text-muted)]">
            Category
          </label>
          <select
            value={categoryName}
            onChange={(e) => setCategoryName(e.target.value)}
            className="w-full h-11 px-3.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm"
          >
            <option value="UI Kits">UI Kits</option>
            <option value="Templates">Templates</option>
            <option value="Packaging">Packaging</option>
            <option value="Icons">Icons</option>
            <option value="Prompts">Prompts</option>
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
            File Format
          </label>
          <input
            type="text"
            value={fileType}
            onChange={(e) => setFileType(e.target.value)}
            placeholder="Figma, ZIP, SVG"
            className="w-full h-11 px-3.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-medium text-[var(--text-muted)]">
            Thumbnail URL
          </label>
          <input
            type="url"
            required
            value={thumbnail}
            onChange={(e) => setThumbnail(e.target.value)}
            placeholder="https://res.cloudinary.com/..."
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
          value={fullDescription}
          onChange={(e) => setFullDescription(e.target.value)}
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
