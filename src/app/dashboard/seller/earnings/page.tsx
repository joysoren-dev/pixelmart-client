"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import { TableSkeleton } from "@/components/shared/Skeletons";

interface EarningsData {
  totalSalesCount?: number;
  grossEarnings?: number;
  commissionTotal?: number;
  grossSales?: number;
  gross?: number;
  commission?: number;
  fee?: number;
  netEarnings?: number;
  net?: number;
}

type EarningsResponse =
  | EarningsData
  | {
      earnings?: EarningsData;
      data?: EarningsData | { earnings?: EarningsData };
    };

function extractEarnings(
  res: EarningsResponse | null | undefined,
): EarningsData {
  if (!res || typeof res !== "object") return {};
  if ("earnings" in res && res.earnings && typeof res.earnings === "object") {
    return res.earnings;
  }
  if ("data" in res && res.data && typeof res.data === "object") {
    if (
      "earnings" in res.data &&
      res.data.earnings &&
      typeof res.data.earnings === "object"
    ) {
      return res.data.earnings;
    }
    return res.data as EarningsData;
  }
  return res as EarningsData;
}

function toSafeNumber(value: unknown): number | undefined {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string" && value.trim() !== "") {
    const parsed = Number(value);
    if (Number.isFinite(parsed)) return parsed;
  }
  return undefined;
}

export default function SellerEarningsPage() {
  const [data, setData] = useState<EarningsData>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    apiFetch<EarningsResponse>("/api/orders/seller/earnings")
      .then((res) => active && setData(extractEarnings(res)))
      .catch(() => active && setData({}))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  if (loading) return <TableSkeleton rows={3} cols={3} />;

  const gross =
    toSafeNumber(data.grossEarnings) ??
    toSafeNumber(data.grossSales) ??
    toSafeNumber(data.gross) ??
    0;

  const rawCommission =
    toSafeNumber(data.commissionTotal) ??
    toSafeNumber(data.commission) ??
    toSafeNumber(data.fee);
  const commission = rawCommission ?? gross * 0.1;

  const rawNet = toSafeNumber(data.netEarnings) ?? toSafeNumber(data.net);
  const net = rawNet ?? gross - commission;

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
