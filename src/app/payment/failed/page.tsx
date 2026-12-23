import Link from "next/link";
import { XCircle } from "lucide-react";

export default function PaymentFailedPage() {
  return (
    <div className="max-w-lg mx-auto px-4 py-20 text-center space-y-5">
      <div className="mx-auto w-14 h-14 rounded-2xl bg-rose-500/10 text-rose-600 dark:text-rose-400 flex items-center justify-center">
        <XCircle className="w-7 h-7" />
      </div>
      <h1 className="text-2xl sm:text-3xl font-bold">Payment Failed</h1>
      <p className="text-sm text-[var(--text-muted)]">
        We couldn&apos;t complete your transaction. No charge was
        finalized—please try again.
      </p>
      <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
        <Link
          href="/checkout"
          className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-sm font-medium text-white transition"
        >
          Retry Checkout
        </Link>
        <Link
          href="/explore"
          className="px-5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-sm font-medium hover:bg-[var(--bg-tint)] transition"
        >
          Back to Catalog
        </Link>
      </div>
    </div>
  );
}
