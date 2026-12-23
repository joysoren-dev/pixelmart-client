"use client";

import { useState, type FormEvent } from "react";
import { Sparkles, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { apiFetch, type ProductItem } from "@/lib/api";
import ProductCard from "@/components/shared/ProductCard";

interface AiResponse {
  reasoning?: string;
  products?: ProductItem[];
}

export default function AIRecommendationSection() {
  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [reasoning, setReasoning] = useState("");
  const [results, setResults] = useState<ProductItem[]>([]);

  async function handleRecommend(e: FormEvent) {
    e.preventDefault();
    if (!prompt.trim() || loading) return;
    setLoading(true);
    toast.loading("Finding matching assets...", { id: "ai-recommend" });

    try {
      const data = await apiFetch<AiResponse>("/api/ai/recommend", {
        method: "POST",
        body: JSON.stringify({ query: prompt.trim() }),
      });
      setReasoning(data.reasoning || "Matched to your project requirements.");
      setResults(Array.isArray(data.products) ? data.products : []);
      toast.success("AI recommendations ready.", { id: "ai-recommend" });
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "AI recommender unavailable.",
        { id: "ai-recommend" },
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="py-16 bg-[var(--bg-tint)] border-y border-[var(--border-subtle)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
        <div className="max-w-2xl space-y-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--bg-surface)] border border-cyan-500/30 text-xs font-semibold text-cyan-700 dark:text-cyan-300">
            <Sparkles className="w-3.5 h-3.5" /> Gemini AI Product Finder
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold">
            Describe what you&apos;re building
          </h2>
          <p className="text-sm text-[var(--text-muted)]">
            Ask for SaaS dashboards, packaging layouts, or landing templates.
          </p>
        </div>

        <form
          onSubmit={handleRecommend}
          className="flex flex-col sm:flex-row gap-3 max-w-3xl"
        >
          <input
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="e.g., Next.js SaaS dashboard kit with clean charts"
            className="flex-1 h-12 px-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-sm focus:outline-none focus:border-indigo-500"
          />
          <button
            type="submit"
            disabled={loading}
            aria-busy={loading}
            className="inline-flex items-center justify-center gap-2 h-12 px-6 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-sm font-medium text-white disabled:opacity-60 cursor-pointer transition"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            {loading ? "Thinking..." : "Recommend"}
          </button>
        </form>

        {reasoning && (
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 text-sm text-[var(--text-muted)]">
            <strong className="text-[var(--text-primary)]">AI Note:</strong>{" "}
            {reasoning}
          </div>
        )}

        {results.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {results.map((item) => (
              <ProductCard key={item._id} product={item} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
