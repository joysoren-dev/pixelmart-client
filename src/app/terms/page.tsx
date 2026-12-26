import Link from "next/link";
import {
  ArrowLeft,
  FileText,
  Scale,
  Percent,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";

const TERMS = [
  {
    icon: Scale,
    title: "Digital Asset Licensing",
    body: "Purchases on PixelMart grant a non-exclusive license to use digital assets in personal or client projects unless stated otherwise by the creator.",
  },
  {
    icon: Percent,
    title: "Commission & Seller Allocation",
    body: "Completed marketplace sales apply a 10% platform commission and a 90% net allocation to the seller. Affiliate partner links redirect to external deal pages.",
  },
  {
    icon: ShieldAlert,
    title: "Moderation & Account Conduct",
    body: "Submitted assets are reviewed before public listing. Accounts that repeatedly violate moderation guidelines, attempt unauthorized access, or distribute malicious files may be suspended.",
  },
];

export default function TermsPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-8">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--text-muted)] hover:text-indigo-600 transition"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Home
      </Link>

      <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-10 space-y-4">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 text-xs font-semibold">
          <FileText className="w-3.5 h-3.5" />
          Marketplace Agreement
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">
          Terms &amp; Conditions
        </h1>
        <p className="text-sm sm:text-base text-[var(--text-muted)] leading-relaxed max-w-2xl">
          These terms govern how buyers, creators, and visitors browse,
          purchase, and publish digital assets across PixelMart.
        </p>
        <p className="text-xs text-[var(--text-muted)]">
          Last updated: December 2026
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {TERMS.map((item) => {
          const Icon = item.icon;
          return (
            <section
              key={item.title}
              className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 flex items-start gap-4"
            >
              <div className="h-10 w-10 rounded-xl bg-[var(--bg-tint)] flex items-center justify-center shrink-0">
                <Icon className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              </div>
              <div className="space-y-1.5">
                <h2 className="text-lg font-semibold">{item.title}</h2>
                <p className="text-sm text-[var(--text-muted)] leading-relaxed">
                  {item.body}
                </p>
              </div>
            </section>
          );
        })}
      </div>

      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-tint)] p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-indigo-600 dark:text-indigo-400 mt-0.5 shrink-0" />
          <div className="space-y-0.5">
            <h3 className="text-sm font-semibold">
              Questions about these terms?
            </h3>
            <p className="text-sm text-[var(--text-muted)]">
              Review our Privacy Policy or email{" "}
              <a
                href="mailto:joysoren4@gmail.com"
                className="font-medium text-indigo-600 dark:text-indigo-400 hover:underline"
              >
                joysoren4@gmail.com
              </a>
              .
            </p>
          </div>
        </div>
        <Link
          href="/privacy-policy"
          className="inline-flex items-center justify-center px-4 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs font-medium hover:bg-[var(--bg-canvas)] transition shrink-0"
        >
          View Privacy Policy
        </Link>
      </div>
    </div>
  );
}
