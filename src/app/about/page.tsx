import Link from "next/link";
import {
  Layers,
  ShieldCheck,
  Sparkles,
  ArrowRight,
  Users,
  Store,
  Headphones,
  CheckCircle2,
  TrendingUp,
} from "lucide-react";

const METRICS = [
  { label: "Creator Net Share", value: "90%" },
  { label: "Platform Fee", value: "10%" },
  { label: "Asset Quality", value: "Verified" },
  { label: "Support Response", value: "Fast" },
];

const PILLARS = [
  {
    icon: Layers,
    title: "Curated Quality",
    desc: "Every submitted asset goes through review before appearing in the catalog, so buyers always get ready-to-use files.",
    accent: "text-indigo-600 dark:text-indigo-400 bg-indigo-500/10",
  },
  {
    icon: ShieldCheck,
    title: "Safe Checkout & Downloads",
    desc: "Verified payments and protected download links keep both buyers and creators safe on every transaction.",
    accent: "text-emerald-600 dark:text-emerald-400 bg-emerald-500/10",
  },
  {
    icon: Sparkles,
    title: "Smarter Discovery",
    desc: "Describe what you are building and get matched digital assets faster with tailored recommendations.",
    accent: "text-cyan-600 dark:text-cyan-400 bg-cyan-500/10",
  },
];

const AUDIENCES = [
  {
    icon: Users,
    role: "For Buyers",
    points: [
      "Instant access to verified templates, UI kits, and codebases",
      "Transparent pricing, ratings, and genuine purchaser reviews",
      "Quick support if a file or order needs attention",
    ],
  },
  {
    icon: Store,
    role: "For Sellers",
    points: [
      "Keep 90% net earnings with no hidden listing fees",
      "Reach buyers searching for production-ready digital assets",
      "Clear sales tracking, earnings breakdown, and creator support",
    ],
  },
];

export default function AboutPage() {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 space-y-12">
      {/* Hero Card */}
      <section className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-8 sm:p-12 space-y-6 shadow-sm">
        <div className="space-y-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
            About PixelMart
          </p>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight">
            Built to help creators sell more and buyers ship faster
          </h1>
          <p className="max-w-3xl text-sm sm:text-base text-[var(--text-muted)] leading-relaxed">
            PixelMart connects independent designers and developers with buyers
            who need reliable digital assets—UI kits, website templates, code
            starters, and packaging mockups—backed by fair 90% creator payouts
            and responsive marketplace support.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
          {METRICS.map((item) => (
            <div
              key={item.label}
              className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4"
            >
              <p className="text-2xl font-bold text-[var(--text-primary)]">
                {item.value}
              </p>
              <p className="text-xs text-[var(--text-muted)] mt-0.5">
                {item.label}
              </p>
            </div>
          ))}
        </div>

        <div className="pt-2 flex flex-wrap gap-3">
          <Link
            href="/explore"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-sm font-medium text-white transition"
          >
            Explore Catalog <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            href="/become-a-seller"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-tint)] text-sm font-medium hover:border-indigo-500/40 transition"
          >
            <TrendingUp className="w-4 h-4" />
            Start Selling
          </Link>
          <Link
            href="/contact"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-[var(--border-subtle)] text-sm font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)] transition"
          >
            <Headphones className="w-4 h-4" />
            Contact Support
          </Link>
        </div>
      </section>

      {/* Core Pillars */}
      <section className="space-y-4">
        <div className="space-y-1">
          <h2 className="text-2xl font-bold tracking-tight">
            Why People Trust PixelMart
          </h2>
          <p className="text-sm text-[var(--text-muted)]">
            Simple rules, verified listings, and dependable support for every
            order.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div
                key={pillar.title}
                className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 space-y-3"
              >
                <div className={`w-fit p-2.5 rounded-xl ${pillar.accent}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="font-semibold text-lg">{pillar.title}</h3>
                <p className="text-sm text-[var(--text-muted)] leading-relaxed">
                  {pillar.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Buyer & Seller Value Split */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {AUDIENCES.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.role}
              className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-8 space-y-4"
            >
              <div className="flex items-center gap-2.5">
                <Icon className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                <h2 className="text-xl font-bold">{item.role}</h2>
              </div>
              <ul className="space-y-3 text-sm text-[var(--text-muted)]">
                {item.points.map((point) => (
                  <li key={point} className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </section>
    </div>
  );
}
