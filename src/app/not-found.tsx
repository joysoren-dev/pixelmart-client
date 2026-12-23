import Link from "next/link";

export default function NotFound() {
  return (
    <div className="max-w-xl mx-auto px-4 py-24 text-center space-y-4">
      <p className="text-xs font-semibold uppercase tracking-widest text-indigo-600 dark:text-indigo-400">
        404
      </p>
      <h1 className="text-3xl font-bold text-[var(--text-primary)]">
        Page not found
      </h1>
      <p className="text-sm text-[var(--text-muted)]">
        The route or digital asset you are looking for doesn&apos;t exist.
      </p>
      <div className="pt-2 flex items-center justify-center gap-3">
        <Link
          href="/"
          className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-sm font-medium text-white transition"
        >
          Back to Home
        </Link>
        <Link
          href="/explore"
          className="px-5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-sm font-medium transition"
        >
          Explore Catalog
        </Link>
      </div>
    </div>
  );
}
