"use client";

import { useState, type FormEvent } from "react";
import { Store, Loader2, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";

export default function BecomeASellerPage() {
  const [storeName, setStoreName] = useState("");
  const [portfolioUrl, setPortfolioUrl] = useState("");
  const [storeDescription, setStoreDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!storeName.trim() || !storeDescription.trim() || submitting) return;
    setSubmitting(true);
    toast.loading("Submitting seller application...", { id: "seller-apply" });

    try {
      await apiFetch("/api/users/become-seller", {
        method: "POST",
        body: JSON.stringify({
          storeName: storeName.trim(),
          portfolioUrl: portfolioUrl.trim() || undefined,
          storeDescription: storeDescription.trim(),
        }),
      });
      setSubmitted(true);
      toast.success("Application submitted for admin review.", {
        id: "seller-apply",
      });
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Sign in as a buyer to apply.",
        { id: "seller-apply" },
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 space-y-6">
      <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-8 space-y-5">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
            <Store className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold">Become a Seller</h1>
            <p className="text-sm text-[var(--text-muted)]">
              Publish digital assets and keep 90% net earnings on every verified
              sale.
            </p>
          </div>
        </div>

        {submitted && (
          <div className="flex items-center gap-2.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-700 dark:text-emerald-300">
            <CheckCircle2 className="w-5 h-5 shrink-0" />
            <span>Your seller application is now pending admin approval.</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-[var(--text-muted)]">
              Store Name
            </label>
            <input
              type="text"
              required
              value={storeName}
              onChange={(e) => setStoreName(e.target.value)}
              placeholder="e.g., PixelCraft Studio"
              className="w-full h-11 px-3.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-[var(--text-muted)]">
              Portfolio / Behance / GitHub URL
            </label>
            <input
              type="url"
              value={portfolioUrl}
              onChange={(e) => setPortfolioUrl(e.target.value)}
              placeholder="https://joy-soren-portfolio.vercel.app"
              className="w-full h-11 px-3.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-[var(--text-muted)]">
              What digital products do you plan to sell?
            </label>
            <textarea
              rows={4}
              required
              value={storeDescription}
              onChange={(e) => setStoreDescription(e.target.value)}
              placeholder="Describe your UI kits, code templates, or print/packaging files..."
              className="w-full p-3.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm focus:outline-none focus:border-indigo-500"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            aria-busy={submitting}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-sm font-medium text-white disabled:opacity-60 cursor-pointer transition"
          >
            {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
            {submitting ? "Submitting..." : "Submit Application"}
          </button>
        </form>
      </div>
    </div>
  );
}
