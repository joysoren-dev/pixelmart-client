"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Layers, ShieldCheck, Sparkles, Zap } from "lucide-react";
import SearchBar from "@/components/shared/SearchBar";

export default function HeroSection() {
  return (
    <section className="relative overflow-hidden border-b border-[var(--border-subtle)]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/4 h-72 w-72 rounded-full bg-indigo-400/20 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-10 right-1/4 h-72 w-72 rounded-full bg-cyan-400/20 blur-3xl"
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-16 sm:py-22 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[var(--bg-tint)] border border-indigo-500/20 text-xs sm:text-sm font-medium text-indigo-700 dark:text-indigo-300"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Calm &amp; Vibrant Multi-Vendor Marketplace
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.06 }}
            className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.1]"
          >
            Crafted{" "}
            <span className="bg-gradient-to-r from-indigo-600 via-cyan-600 to-rose-600 dark:from-indigo-400 dark:via-cyan-300 dark:to-rose-400 bg-clip-text text-transparent">
              Digital Assets
            </span>{" "}
            for Modern Teams
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.12 }}
            className="max-w-2xl mx-auto lg:mx-0 text-sm sm:text-base lg:text-lg text-[var(--text-muted)]"
          >
            UI kits, Next.js starters, packaging mockups, and AI-matched
            creative files from verified independent sellers—with instant Stripe
            delivery.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.18 }}
            className="flex justify-center lg:justify-start"
          >
            <SearchBar />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.24 }}
            className="flex flex-wrap items-center justify-center lg:justify-start gap-3"
          >
            <Link
              href="/explore"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-sm font-medium text-white shadow-sm transition"
            >
              Explore Catalog
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/become-a-seller"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-sm font-medium hover:bg-[var(--bg-tint)] transition"
            >
              Become a Seller
            </Link>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.16 }}
          className="lg:col-span-5 grid grid-cols-2 gap-4"
        >
          <div className="col-span-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-sm space-y-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 dark:text-indigo-400">
              <Layers className="w-4 h-4" /> Curated Packs
            </span>
            <p className="text-lg font-bold">Design Systems &amp; Print Kits</p>
            <p className="text-xs text-[var(--text-muted)]">
              Clean Figma variables, multi-color packaging templates, and code
              starters.
            </p>
          </div>
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-sm space-y-1">
            <ShieldCheck className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            <p className="text-sm font-semibold">90% Seller Net</p>
            <p className="text-xs text-[var(--text-muted)]">
              Transparent 10% fee
            </p>
          </div>
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-sm space-y-1">
            <Zap className="w-5 h-5 text-cyan-600 dark:text-cyan-400" />
            <p className="text-sm font-semibold">Gemini Finder</p>
            <p className="text-xs text-[var(--text-muted)]">
              Smart asset matching
            </p>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
