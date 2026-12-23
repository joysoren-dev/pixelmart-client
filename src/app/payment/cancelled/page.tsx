import Link from "next/link";
import { Ban } from "lucide-react";

export default function PaymentCancelledPage() {
  return (
    <div className="max-w-lg mx-auto px-4 py-20 text-center space-y-5">
      <div className="mx-auto w-14 h-14 rounded-2xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center">
        <Ban className="w-7 h-7" />
      </div>
      <h1 className="text-2xl sm:text-3xl font-bold">Checkout Cancelled</h1>
      <p className="text-sm text-[var(--text-muted)]">
        Your payment was cancelled. Your items are still safe in your cart
        whenever you&apos;re ready.
      </p>
      <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
        <Link
          href="/checkout"
          className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-sm font-medium text-white transition"
        >
          Return to Checkout
        </Link>
        <Link
          href="/"
          className="px-5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-sm font-medium hover:bg-[var(--bg-tint)] transition"
        >
          Home
        </Link>
      </div>
    </div>
  );
}
