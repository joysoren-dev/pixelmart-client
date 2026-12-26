import Link from "next/link";
import {
  ArrowLeft,
  ShieldCheck,
  Database,
  CreditCard,
  Lock,
  Mail,
} from "lucide-react";

const SECTIONS = [
  {
    icon: Database,
    title: "Information We Collect",
    body: "PixelMart collects only the account, order, and audit information needed to authenticate sessions, verify purchases, and deliver digital assets reliably.",
  },
  {
    icon: CreditCard,
    title: "Payments & Stripe Processing",
    body: "All card and checkout transactions are processed directly by Stripe. PixelMart does not store raw payment card numbers or sensitive billing credentials on our servers.",
  },
  {
    icon: Lock,
    title: "Data Protection & Sharing",
    body: "We do not sell personal buyer or creator data to third-party brokers. Access to order history, wishlists, and downloads is restricted to authenticated account sessions.",
  },
];

export default function PrivacyPolicyPage() {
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
          <ShieldCheck className="w-3.5 h-3.5" />
          Legal &amp; Privacy
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">
          Privacy Policy
        </h1>
        <p className="text-sm sm:text-base text-[var(--text-muted)] leading-relaxed max-w-2xl">
          PixelMart collects only the essential data required to keep your
          account secure, process Stripe payments, and deliver purchased digital
          assets.
        </p>
        <p className="text-xs text-[var(--text-muted)]">
          Last updated: December 2026
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {SECTIONS.map((item) => {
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
          <Mail className="w-5 h-5 text-indigo-600 dark:text-indigo-400 mt-0.5 shrink-0" />
          <div className="space-y-0.5">
            <h3 className="text-sm font-semibold">
              Privacy &amp; Data Inquiries
            </h3>
            <p className="text-sm text-[var(--text-muted)]">
              Reach out anytime at{" "}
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
          href="/terms"
          className="inline-flex items-center justify-center px-4 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs font-medium hover:bg-[var(--bg-canvas)] transition shrink-0"
        >
          View Terms &amp; Conditions
        </Link>
      </div>
    </div>
  );
}
