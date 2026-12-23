"use client";

export function ProductCardSkeleton() {
  return (
    <div className="flex flex-col h-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden animate-pulse">
      <div className="aspect-[16/10] w-full bg-[var(--bg-tint)]" />
      <div className="flex flex-col flex-1 p-4 sm:p-5 gap-3">
        <div className="h-5 w-3/4 rounded-lg bg-[var(--bg-tint)]" />
        <div className="h-3.5 w-1/2 rounded-md bg-[var(--bg-tint)]" />
        <div className="mt-auto pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between">
          <div className="h-4 w-16 rounded-md bg-[var(--bg-tint)]" />
          <div className="h-5 w-20 rounded-md bg-[var(--bg-tint)]" />
        </div>
        <div className="h-10 w-full rounded-xl bg-[var(--bg-tint)]" />
      </div>
    </div>
  );
}

export function SkeletonGrid({ count = 6 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {Array.from({ length: count }).map((_, idx) => (
        <ProductCardSkeleton key={idx} />
      ))}
    </div>
  );
}

export function TableSkeleton({
  rows = 5,
  cols = 4,
}: {
  rows?: number;
  cols?: number;
}) {
  return (
    <div className="w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-3 animate-pulse">
      <div className="h-9 w-full rounded-xl bg-[var(--bg-tint)]" />
      {Array.from({ length: rows }).map((_, r) => (
        <div
          key={r}
          className="grid gap-3"
          style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
        >
          {Array.from({ length: cols }).map((__, c) => (
            <div key={c} className="h-8 rounded-lg bg-[var(--bg-tint)]" />
          ))}
        </div>
      ))}
    </div>
  );
}
