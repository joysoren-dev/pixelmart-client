"use client";

import { useEffect, useMemo, useState } from "react";
import { apiFetch } from "@/lib/api";
import { TableSkeleton } from "@/components/shared/Skeletons";
import EmptyState from "@/components/shared/EmptyState";

interface AdminOrder {
  _id: string;
  buyerEmail?: string;
  finalAmount: number;
  orderStatus: string;
  createdAt?: string;
}

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");

  useEffect(() => {
    let active = true;
    apiFetch<{ data?: AdminOrder[]; orders?: AdminOrder[] } | AdminOrder[]>(
      "/api/admin/orders",
    )
      .then((res) => {
        if (!active) return;
        const list = Array.isArray(res) ? res : res?.data || res?.orders || [];
        setOrders(list);
      })
      .catch(() => active && setOrders([]))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return orders;
    return orders.filter(
      (o) =>
        o._id.toLowerCase().includes(q) ||
        (o.buyerEmail || "").toLowerCase().includes(q),
    );
  }, [orders, query]);

  if (loading) return <TableSkeleton rows={5} cols={4} />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold">Orders</h1>
          <p className="text-sm text-[var(--text-muted)]">
            Search orders by ID or buyer email.
          </p>
        </div>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search ID or email..."
          className="h-10 px-3.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-sm w-full sm:w-64"
        />
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="No matching orders"
          description="Orders placed through Stripe checkout will appear here."
        />
      ) : (
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-[var(--bg-tint)] text-[var(--text-muted)] text-xs uppercase">
                <tr>
                  <th className="px-5 py-3">Order ID</th>
                  <th className="px-5 py-3">Buyer</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {filtered.map((o) => (
                  <tr key={o._id}>
                    <td className="px-5 py-4 font-mono text-xs">{o._id}</td>
                    <td className="px-5 py-4">{o.buyerEmail || "—"}</td>
                    <td className="px-5 py-4 capitalize">{o.orderStatus}</td>
                    <td className="px-5 py-4 font-semibold">
                      ${(Number(o.finalAmount) || 0).toFixed(2)}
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
