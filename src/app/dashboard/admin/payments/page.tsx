"use client";

import { useEffect, useMemo, useState } from "react";
import { apiFetch } from "@/lib/api";
import { TableSkeleton } from "@/components/shared/Skeletons";
import EmptyState from "@/components/shared/EmptyState";

interface PaymentRow {
  _id: string;
  transactionId?: string;
  amount: number;
  currency?: string;
  paymentStatus?: string;
  status?: string;
}

export default function AdminPaymentsPage() {
  const [payments, setPayments] = useState<PaymentRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");

  useEffect(() => {
    let active = true;
    apiFetch<{ data?: PaymentRow[]; payments?: PaymentRow[] } | PaymentRow[]>(
      "/api/admin/payments",
    )
      .then((res) => {
        if (!active) return;
        const list = Array.isArray(res)
          ? res
          : res?.data || res?.payments || [];
        setPayments(list);
      })
      .catch(() => active && setPayments([]))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return payments;
    return payments.filter((p) =>
      (p.transactionId || "").toLowerCase().includes(q),
    );
  }, [payments, query]);

  if (loading) return <TableSkeleton rows={5} cols={4} />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold">Payments Audit</h1>
          <p className="text-sm text-[var(--text-muted)]">
            Verify Stripe session IDs and settlement statuses.
          </p>
        </div>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search transaction ID..."
          className="h-10 px-3.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-sm w-full sm:w-64"
        />
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="No payment records"
          description="Stripe payment audit entries will show up here."
        />
      ) : (
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-[var(--bg-tint)] text-[var(--text-muted)] text-xs uppercase">
                <tr>
                  <th className="px-5 py-3">Transaction ID</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {filtered.map((p) => (
                  <tr key={p._id}>
                    <td className="px-5 py-4 font-mono text-xs">
                      {p.transactionId || "—"}
                    </td>
                    <td className="px-5 py-4 capitalize">
                      {p.paymentStatus || p.status || "pending"}
                    </td>
                    <td className="px-5 py-4 font-semibold">
                      ${(Number(p.amount) || 0).toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
