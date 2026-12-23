import Link from "next/link";
import { Layers, ShieldCheck, Sparkles, ArrowRight } from "lucide-react";

export default function AboutPage() {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 space-y-10">
      <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-8 sm:p-12 space-y-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
          About PixelMart
        </p>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">
          A calmer, fairer marketplace for digital creators
        </h1>
        <p className="max-w-3xl text-sm sm:text-base text-[var(--text-muted)] leading-relaxed">
          PixelMart brings together UI kits, Next.js starters, packaging
          templates, and AI-assisted discovery under a transparent 10% platform
          commission—so independent creators keep 90% net earnings.
        </p>
        <div className="pt-2 flex flex-wrap gap-3">
          <Link
            href="/explore"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-sm font-medium text-white transition"
          >
            Explore Catalog <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            href="/become-a-seller"
            className="px-5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-tint)] text-sm font-medium hover:border-indigo-500/40 transition"
          >
            Become a Seller
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 space-y-2">
          <Layers className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
          <h2 className="font-semibold text-lg">Curated Quality</h2>
          <p className="text-sm text-[var(--text-muted)]">
            Every submitted asset goes through moderation before appearing in
            public discovery.
          </p>
        </div>
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 space-y-2">
          <ShieldCheck className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
          <h2 className="font-semibold text-lg">Verified Checkout</h2>
          <p className="text-sm text-[var(--text-muted)]">
            Server-side Stripe verification unlocks purchases and protects buyer
            downloads.
          </p>
        </div>
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 space-y-2">
          <Sparkles className="w-6 h-6 text-cyan-600 dark:text-cyan-400" />
          <h2 className="font-semibold text-lg">AI Discovery</h2>
          <p className="text-sm text-[var(--text-muted)]">
            Describe your project and get matched assets with clear reasoning.
          </p>
        </div>
      </div>
    </div>
  );
}
