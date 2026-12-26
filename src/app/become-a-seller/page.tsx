"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  Store,
  Loader2,
  CheckCircle2,
  Sparkles,
  TrendingUp,
  ShieldCheck,
  Zap,
  Globe2,
  ArrowRight,
  Clock,
} from "lucide-react";
import { toast } from "sonner";
import { useSession } from "@/lib/auth-client";
import { apiFetch } from "@/lib/api";

const BENEFITS = [
  {
    icon: TrendingUp,
    title: "Keep 90% of Every Sale",
    desc: "Only a flat 10% platform fee—no hidden listing charges or monthly subscriptions.",
  },
  {
    icon: Globe2,
    title: "Reach Global Buyers Instantly",
    desc: "Your UI kits, templates, source code, and packaging assets are discoverable 24/7.",
  },
  {
    icon: ShieldCheck,
    title: "Admin-Verified Trust",
    desc: "Quality review builds buyer confidence so your products sell faster at fair prices.",
  },
  {
    icon: Zap,
    title: "Automated Delivery & Tracking",
    desc: "We handle secure checkout, download access, and real-time earnings analytics.",
  },
];

const STEPS = [
  {
    step: "01",
    title: "Submit Application",
    desc: "Tell us about your store and digital products.",
  },
  {
    step: "02",
    title: "Admin Review",
    desc: "Our team verifies your profile (usually fast).",
  },
  {
    step: "03",
    title: "Publish & Earn",
    desc: "Unlock the Seller Dashboard and upload assets.",
  },
];

export default function BecomeASellerPage() {
  const router = useRouter();
  const { data: session, isPending } = useSession();

  const [storeName, setStoreName] = useState("");
  const [portfolioUrl, setPortfolioUrl] = useState("");
  const [storeDescription, setStoreDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (!isPending && !session?.user) {
      toast.info("Please log in to apply as a seller.", {
        id: "seller-auth",
      });
      router.replace("/login?redirect=/become-a-seller");
    }
  }, [isPending, session, router]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!storeName.trim() || !storeDescription.trim() || submitting) return;

    if (!session?.user) {
      toast.info("Please log in to submit a seller application.", {
        id: "seller-auth",
      });
      router.push("/login?redirect=/become-a-seller");
      return;
    }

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
      const message =
        err instanceof Error ? err.message : "Sign in as a buyer to apply.";
      if (/401|unauthorized|unauthenticated|log in|sign in/i.test(message)) {
        toast.info("Session expired. Redirecting to login...", {
          id: "seller-apply",
        });
        router.push("/login?redirect=/become-a-seller");
        return;
      }
      toast.error(message, { id: "seller-apply" });
    } finally {
      setSubmitting(false);
    }
  }

  if (isPending || !session?.user) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 flex items-center justify-center gap-2 text-sm text-[var(--text-muted)]">
        <Loader2 className="w-4 h-4 animate-spin text-indigo-600" />
        Redirecting to login...
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-10">
      {/* Top Hero Header */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="text-center max-w-3xl mx-auto space-y-4"
      >
        <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20">
          <Sparkles className="w-3.5 h-3.5" />
          Creator Program
        </span>
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight">
          Turn Your Digital Work Into Recurring Income
        </h1>
        <p className="text-sm sm:text-base text-[var(--text-muted)] leading-relaxed">
          Join independent designers, developers, and creators selling
          high-craft templates, UI kits, codebases, and print-ready assets on
          PixelMart.
        </p>
      </motion.div>

      {/* Main Split Card */}
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.05 }}
        className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden shadow-xl grid grid-cols-1 lg:grid-cols-12"
      >
        {/* Left Motivation Panel */}
        <div className="lg:col-span-5 relative p-7 sm:p-10 text-white bg-gradient-to-br from-indigo-600 via-violet-600 to-cyan-600 flex flex-col justify-between gap-8 overflow-hidden">
          <div className="absolute -top-24 -left-24 h-64 w-64 rounded-full bg-white/10 blur-3xl pointer-events-none" />
          <div className="absolute -bottom-24 -right-24 h-64 w-64 rounded-full bg-cyan-300/20 blur-3xl pointer-events-none" />

          <div className="relative space-y-6">
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-indigo-100">
                Why sell on PixelMart?
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold leading-tight">
                Built for creators who value quality and ownership.
              </h2>
            </div>

            <div className="space-y-4">
              {BENEFITS.map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.title} className="flex items-start gap-3.5">
                    <div className="p-2 rounded-xl bg-white/15 backdrop-blur-sm shrink-0">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold">{item.title}</h3>
                      <p className="text-xs text-indigo-100/90 leading-relaxed mt-0.5">
                        {item.desc}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="relative pt-6 border-t border-white/15 grid grid-cols-3 gap-3 text-center">
            <div className="rounded-2xl bg-white/10 backdrop-blur-sm p-3">
              <p className="text-xl font-bold">90%</p>
              <p className="text-[11px] text-indigo-100">Net Earnings</p>
            </div>
            <div className="rounded-2xl bg-white/10 backdrop-blur-sm p-3">
              <p className="text-xl font-bold">10%</p>
              <p className="text-[11px] text-indigo-100">Platform Fee</p>
            </div>
            <div className="rounded-2xl bg-white/10 backdrop-blur-sm p-3">
              <p className="text-xl font-bold">$0</p>
              <p className="text-[11px] text-indigo-100">Listing Cost</p>
            </div>
          </div>
        </div>

        {/* Right Application Form */}
        <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-center space-y-6">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
              <Store className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-bold">
                Seller Application
              </h2>
              <p className="text-xs sm:text-sm text-[var(--text-muted)]">
                Fill out your store details below to apply for creator access.
              </p>
            </div>
          </div>

          {submitted ? (
            <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-6 space-y-4">
              <div className="flex items-start gap-3 text-emerald-700 dark:text-emerald-300">
                <CheckCircle2 className="w-6 h-6 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <h3 className="font-semibold text-base">
                    Application Submitted!
                  </h3>
                  <p className="text-sm opacity-90">
                    Your store request is currently{" "}
                    <span className="font-semibold">Pending</span> admin review.
                    Once approved, your role will automatically upgrade to
                    Seller.
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  href="/dashboard/buyer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-sm font-medium text-white transition"
                >
                  Go to Buyer Dashboard
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <span className="inline-flex items-center gap-1.5 text-xs text-[var(--text-muted)]">
                  <Clock className="w-3.5 h-3.5" />
                  Status: Pending Approval
                </span>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="store-name"
                  className="text-sm font-medium text-[var(--text-primary)]"
                >
                  Store Name <span className="text-rose-500">*</span>
                </label>
                <input
                  id="store-name"
                  type="text"
                  required
                  value={storeName}
                  onChange={(e) => setStoreName(e.target.value)}
                  placeholder="e.g., PixelCraft Studio"
                  className="w-full h-11 px-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 transition"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="portfolio-url"
                  className="text-sm font-medium text-[var(--text-primary)]"
                >
                  Portfolio / Behance / GitHub URL{" "}
                  <span className="text-xs text-[var(--text-muted)] font-normal">
                    (Optional)
                  </span>
                </label>
                <input
                  id="portfolio-url"
                  type="url"
                  value={portfolioUrl}
                  onChange={(e) => setPortfolioUrl(e.target.value)}
                  placeholder="https://joy-soren-portfolio.vercel.app"
                  className="w-full h-11 px-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 transition"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="store-desc"
                  className="text-sm font-medium text-[var(--text-primary)]"
                >
                  What digital products do you plan to sell?{" "}
                  <span className="text-rose-500">*</span>
                </label>
                <textarea
                  id="store-desc"
                  rows={4}
                  required
                  value={storeDescription}
                  onChange={(e) => setStoreDescription(e.target.value)}
                  placeholder="Describe your UI kits, Next.js templates, source code packages, or print/packaging files..."
                  className="w-full p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 transition"
                />
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
                <button
                  type="submit"
                  disabled={submitting}
                  aria-busy={submitting}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 text-sm font-semibold text-white shadow-md shadow-indigo-500/20 disabled:opacity-60 cursor-pointer transition"
                >
                  {submitting ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <ArrowRight className="w-4 h-4" />
                  )}
                  {submitting ? "Submitting..." : "Submit Application"}
                </button>
                <p className="text-xs text-[var(--text-muted)]">
                  Must be signed in as a Buyer to apply.
                </p>
              </div>
            </form>
          )}
        </div>
      </motion.div>

      {/* Bottom 3-Step Strip */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {STEPS.map((item) => (
          <div
            key={item.step}
            className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-1.5"
          >
            <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400">
              STEP {item.step}
            </span>
            <h3 className="font-semibold text-sm sm:text-base">{item.title}</h3>
            <p className="text-xs sm:text-sm text-[var(--text-muted)]">
              {item.desc}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
