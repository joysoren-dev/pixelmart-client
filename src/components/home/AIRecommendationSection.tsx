"use client";

import { useState, type FormEvent } from "react";
import { Sparkles, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { apiFetch, type ProductItem } from "@/lib/api";
import ProductCard from "@/components/shared/ProductCard";

interface AiPick {
  productId?: string;
  _id?: string;
  reason?: string;
  product?: ProductItem;
}

interface AiPayload {
  source?: "gemini" | "fallback";
  summary?: string;
  reasoning?: string;
  recommendations?: AiPick[];
  products?: ProductItem[];
}

interface AiApiResponse {
  data?: AiPayload;
}

interface RecommendationCardItem {
  product: ProductItem;
  reason: string;
}

const SAMPLE_PROMPTS = [
  "Next.js SaaS dashboard kit with clean charts",
  "Packaging layout and label design",
  "AI video & marketing tool",
];

export default function AIRecommendationSection() {
  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [source, setSource] = useState<"gemini" | "fallback" | null>(null);
  const [reasoning, setReasoning] = useState("");
  const [picks, setPicks] = useState<RecommendationCardItem[]>([]);

  async function runRecommend(text: string) {
    const clean = text.trim();
    if (!clean || loading) return;
    setLoading(true);
    setSubmitted(true);
    toast.loading("Finding matching assets...", { id: "ai-recommend" });

    try {
      const raw = await apiFetch<AiApiResponse & AiPayload>(
        "/api/ai/recommend",
        {
          method: "POST",
          body: JSON.stringify({ query: clean, prompt: clean }),
        },
      );

      const payload: AiPayload = raw?.data ?? raw ?? {};
      setSource(payload.source ?? null);
      setReasoning(
        payload.summary ||
          payload.reasoning ||
          "Matched to your project requirements.",
      );

      const normalized: RecommendationCardItem[] = [];
      if (Array.isArray(payload.recommendations)) {
        for (const entry of payload.recommendations) {
          if (entry.product && entry.product._id) {
            normalized.push({
              product: entry.product,
              reason: entry.reason || "Recommended for your request.",
            });
          }
        }
      }

      if (normalized.length === 0 && Array.isArray(payload.products)) {
        for (const prod of payload.products) {
          normalized.push({
            product: prod,
            reason: "Matched from PixelMart catalog.",
          });
        }
      }

      setPicks(normalized);
      toast.success("AI recommendations ready.", { id: "ai-recommend" });
    } catch (err) {
      setPicks([]);
      toast.error(
        err instanceof Error ? err.message : "AI recommender unavailable.",
        { id: "ai-recommend" },
      );
    } finally {
      setLoading(false);
    }
  }

  function handleRecommend(e: FormEvent) {
    e.preventDefault();
    runRecommend(prompt);
  }

  return (
    <section
      id="ai-finder"
      className="scroll-mt-24 py-16 bg-[var(--bg-tint)] border-y border-[var(--border-subtle)]"
    >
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

        <div className="flex flex-wrap gap-2">
          {SAMPLE_PROMPTS.map((sample) => (
            <button
              key={sample}
              type="button"
              onClick={() => {
                setPrompt(sample);
                runRecommend(sample);
              }}
              className="px-3 py-1.5 rounded-full text-xs border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-indigo-500 text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer transition"
            >
              {sample}
            </button>
          ))}
        </div>

        {reasoning && (
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 text-sm text-[var(--text-muted)] flex flex-wrap items-center justify-between gap-2">
            <div>
              <strong className="text-[var(--text-primary)]">AI Note:</strong>{" "}
              {reasoning}
            </div>
            {source && (
              <span className="text-[11px] px-2.5 py-0.5 rounded-full border border-[var(--border-subtle)] uppercase tracking-wide">
                {source === "gemini" ? "Gemini Live" : "Catalog Match"}
              </span>
            )}
          </div>
        )}

        {picks.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {picks.map(({ product, reason }) => (
              <div key={product._id} className="space-y-2">
                <ProductCard product={product} />
                <p className="text-xs text-[var(--text-muted)] px-1">
                  {reason}
                </p>
              </div>
            ))}
          </div>
        ) : (
          submitted &&
          !loading && (
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 text-sm text-[var(--text-muted)]">
              No matching catalog cards were returned for this prompt. Try one
              of the quick prompts above or browse `/explore`.
            </div>
          )
        )}
      </div>
    </section>
  );
}
