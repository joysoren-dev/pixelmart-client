import Link from "next/link";
import { ShieldAlert } from "lucide-react";

export default function UnauthorizedPage() {
  return (
    <div className="max-w-lg mx-auto px-4 py-20 text-center space-y-5">
      <div className="mx-auto w-14 h-14 rounded-2xl bg-rose-500/10 text-rose-600 dark:text-rose-400 flex items-center justify-center">
        <ShieldAlert className="w-7 h-7" />
      </div>
      <h1 className="text-2xl sm:text-3xl font-bold">Access Restricted</h1>
      <p className="text-sm text-[var(--text-muted)]">
        You don&apos;t have permission to view this page with your current
        account role.
      </p>
      <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
        <Link
          href="/"
          className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-sm font-medium text-white transition"
        >
          Back to Home
        </Link>
        <Link
          href="/login"
          className="px-5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-sm font-medium hover:bg-[var(--bg-tint)] transition"
        >
          Sign In
        </Link>
      </div>
    </div>
  );
}
