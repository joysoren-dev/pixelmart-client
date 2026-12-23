import { SkeletonGrid } from "@/components/shared/Skeletons";

export default function GlobalLoading() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-8 animate-pulse">
      <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-8 sm:p-12 space-y-4">
        <div className="h-6 w-44 rounded-full bg-[var(--bg-tint)]" />
        <div className="h-11 w-3/4 rounded-xl bg-[var(--bg-tint)]" />
        <div className="h-12 w-full max-w-2xl rounded-2xl bg-[var(--bg-tint)]" />
      </div>
      <SkeletonGrid count={6} />
    </div>
  );
}
