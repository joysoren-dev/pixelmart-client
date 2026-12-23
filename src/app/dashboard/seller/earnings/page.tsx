// src/app/dashboard/seller/earnings/page.tsx
"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import { TableSkeleton } from "@/components/shared/Skeletons";

interface EarningsData {
  grossSales?: number;
  commission?: number;
  netEarnings?: number;
}

export default function SellerEarningsPage() {
  const [data, setData] = useState<EarningsData>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    apiFetch<EarningsData>("/api/orders/seller/earnings")
      .then((res) => active && setData(res || {}))
      .catch(() => active && setData({}))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  if (loading) return <TableSkeleton rows={3} cols={3} />;

  const gross = Number(data.grossSales) || 0;
  const commission =
    typeof data.commission === "number" ? data.commission : gross * 0.1;
  const net =
    typeof data.netEarnings === "number"
      ? data.netEarnings
      : gross - commission;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold">Earnings Summary</h1>
        <p className="text-sm text-[var(--text-muted)]">
          Aggregated revenue totals synced from verified Stripe orders.
        </p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
          <p className="text-xs text-[var(--text-muted)]">Gross Sales</p>
          <p className="text-2xl font-bold mt-1">${gross.toFixed(2)}</p>
        </div>
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
          <p className="text-xs text-[var(--text-muted)]">
            Platform Commission (10%)
          </p>
          <p className="text-2xl font-bold mt-1">${commission.toFixed(2)}</p>
        </div>
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
          <p className="text-xs text-[var(--text-muted)]">Net Payout (90%)</p>
          <p className="text-2xl font-bold mt-1 text-emerald-600 dark:text-emerald-400">
            ${net.toFixed(2)}
          </p>
        </div>
      </div>
    </div>
  );
}
