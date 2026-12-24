"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import { TableSkeleton } from "@/components/shared/Skeletons";
import EmptyState from "@/components/shared/EmptyState";

interface SaleRow {
  _id: string;
  title?: string;
  productTitle?: string;
  grossSale?: number;
  total?: number;
  amount?: number;
  commission?: number;
  netEarnings?: number;
  createdAt?: string;
}

type SalesResponse =
  | SaleRow[]
  | {
      sales?: SaleRow[];
      data?: SaleRow[] | { sales?: SaleRow[] };
    };

function extractSales(res: SalesResponse): SaleRow[] {
  if (Array.isArray(res)) return res;
  if (Array.isArray(res?.sales)) return res.sales;
  if (Array.isArray(res?.data)) return res.data;
  if (res?.data && !Array.isArray(res.data) && Array.isArray(res.data.sales)) {
    return res.data.sales;
  }
  return [];
}

export default function SellerSalesPage() {
  const [sales, setSales] = useState<SaleRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const res = await apiFetch<SalesResponse>("/api/orders/seller/sales");
        if (!active) return;
        setSales(extractSales(res));
      } catch {
        if (active) setSales([]);
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  if (loading) return <TableSkeleton rows={5} cols={4} />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold">Sales Ledger</h1>
        <p className="text-sm text-[var(--text-muted)]">
          Line-by-line breakdown of gross orders, 10% fee, and 90% net payout.
        </p>
      </div>

      {sales.length === 0 ? (
        <EmptyState
          title="No sales recorded yet"
          description="Completed buyer checkouts for your approved products will appear here."
        />
      ) : (
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-[var(--bg-tint)] text-[var(--text-muted)] text-xs uppercase">
                <tr>
                  <th className="px-5 py-3">Item</th>
                  <th className="px-5 py-3">Gross</th>
                  <th className="px-5 py-3">Fee (10%)</th>
                  <th className="px-5 py-3">Net (90%)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {sales.map((row) => {
                  const gross =
                    Number(row.grossSale ?? row.total ?? row.amount) || 0;
                  const fee =
                    typeof row.commission === "number"
                      ? row.commission
                      : gross * 0.1;
                  const net =
                    typeof row.netEarnings === "number"
                      ? row.netEarnings
                      : gross - fee;
                  return (
                    <tr key={row._id}>
                      <td className="px-5 py-4 font-medium">
                        {row.title || row.productTitle || row._id}
                      </td>
                      <td className="px-5 py-4">${gross.toFixed(2)}</td>
                      <td className="px-5 py-4 text-[var(--text-muted)]">
                        -${fee.toFixed(2)}
                      </td>
                      <td className="px-5 py-4 font-semibold text-emerald-600 dark:text-emerald-400">
                        ${net.toFixed(2)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
