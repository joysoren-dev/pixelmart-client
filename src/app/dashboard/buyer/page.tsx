"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ShoppingBag, Heart, Star, Download, ArrowRight } from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { apiFetch } from "@/lib/api";
import { useApp } from "@/components/providers/AppProviders";
import { TableSkeleton } from "@/components/shared/Skeletons";
import EmptyState from "@/components/shared/EmptyState";

interface PurchaseOrder {
  _id: string;
  finalAmount?: number;
  totalAmount?: number;
  amount?: number;
  orderStatus?: string;
  status?: string;
  createdAt?: string;
  items?: Array<{ title?: string; price?: number }>;
}

type OrdersResponse =
  | PurchaseOrder[]
  | {
      orders?: PurchaseOrder[];
      purchases?: PurchaseOrder[];
      data?:
        | PurchaseOrder[]
        | { orders?: PurchaseOrder[]; purchases?: PurchaseOrder[] };
    };

type WishlistResponse =
  | unknown[]
  | {
      products?: unknown[];
      wishlist?: unknown[];
      data?: unknown[] | { products?: unknown[]; wishlist?: unknown[] };
    };

type ReviewsResponse =
  | unknown[]
  | {
      reviews?: unknown[];
      data?: unknown[] | { reviews?: unknown[] };
    };

function extractArray<T>(res: unknown, keys: string[]): T[] {
  if (Array.isArray(res)) return res as T[];
  if (!res || typeof res !== "object") return [];

  const obj = res as Record<string, unknown>;
  for (const key of keys) {
    if (Array.isArray(obj[key])) return obj[key] as T[];
  }

  if (obj.data) {
    if (Array.isArray(obj.data)) return obj.data as T[];
    if (typeof obj.data === "object") {
      const dataObj = obj.data as Record<string, unknown>;
      for (const key of keys) {
        if (Array.isArray(dataObj[key])) return dataObj[key] as T[];
      }
    }
  }

  return [];
}

export default function BuyerDashboardPage() {
  const { theme } = useApp();
  const [loading, setLoading] = useState(true);
  const [orders, setOrders] = useState<PurchaseOrder[]>([]);
  const [wishlistCount, setWishlistCount] = useState(0);
  const [reviewsCount, setReviewsCount] = useState(0);
  const [totalSpent, setTotalSpent] = useState(0);

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const [purchasesRes, wishlistRes, reviewsRes] =
          await Promise.allSettled([
            apiFetch<OrdersResponse>("/api/orders/buyer/my-purchases"),
            apiFetch<WishlistResponse>("/api/users/wishlist"),
            apiFetch<ReviewsResponse>("/api/reviews/buyer/my-reviews"),
          ]);

        if (!active) return;

        const orderList =
          purchasesRes.status === "fulfilled"
            ? extractArray<PurchaseOrder>(purchasesRes.value, [
                "orders",
                "purchases",
              ])
            : [];

        const wishList =
          wishlistRes.status === "fulfilled"
            ? extractArray<unknown>(wishlistRes.value, ["products", "wishlist"])
            : [];

        const revList =
          reviewsRes.status === "fulfilled"
            ? extractArray<unknown>(reviewsRes.value, ["reviews"])
            : [];

        const spent = orderList.reduce(
          (sum, o) =>
            sum + (Number(o.finalAmount ?? o.totalAmount ?? o.amount) || 0),
          0,
        );

        setOrders(orderList);
        setWishlistCount(wishList.length);
        setReviewsCount(revList.length);
        setTotalSpent(spent);
      } finally {
        if (active) setLoading(false);
      }
    }

    load();
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return <TableSkeleton rows={5} cols={4} />;
  }

  const isDark = theme === "dark";
  const barColor = isDark ? "#818cf8" : "#4f46e5";
  const gridColor = isDark ? "#243056" : "#e2e8f0";
  const axisColor = isDark ? "#94a3b8" : "#475569";

  const chartData = orders.slice(0, 6).map((o, idx) => ({
    label: `#${idx + 1}`,
    amount: Number(o.finalAmount ?? o.totalAmount ?? o.amount) || 0,
  }));

  const stats = [
    {
      label: "Purchases",
      value: orders.length,
      icon: ShoppingBag,
      tone: "text-indigo-600 dark:text-indigo-400",
    },
    {
      label: "Total Spent",
      value: `$${totalSpent.toFixed(2)}`,
      icon: Download,
      tone: "text-cyan-600 dark:text-cyan-400",
    },
    {
      label: "Wishlist",
      value: wishlistCount,
      icon: Heart,
      tone: "text-rose-600 dark:text-rose-400",
    },
    {
      label: "Reviews",
      value: reviewsCount,
      icon: Star,
      tone: "text-amber-500",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold">Buyer Overview</h1>
          <p className="text-sm text-[var(--text-muted)]">
            Track your orders, downloads, saved wishlist items, and reviews.
          </p>
        </div>
        <Link
          href="/explore"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-sm font-medium text-white transition"
        >
          Browse Assets <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {stats.map((s) => {
          const Icon = s.icon;
          return (
            <div
              key={s.label}
              className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-2"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[var(--text-muted)]">
                  {s.label}
                </span>
                <Icon className={`w-4 h-4 ${s.tone}`} />
              </div>
              <p className="text-2xl font-bold">{s.value}</p>
            </div>
          );
        })}
      </div>

      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-4">
        <h2 className="text-base font-semibold">Recent Order Spend</h2>
        {chartData.length === 0 ? (
          <EmptyState
            title="No purchases yet"
            description="Complete a checkout to see order spend analytics and instant downloads here."
            action={
              <Link
                href="/explore"
                className="px-4 py-2 rounded-xl bg-indigo-600 text-sm font-medium text-white"
              >
                Explore Products
              </Link>
            }
          />
        ) : (
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                <XAxis dataKey="label" stroke={axisColor} fontSize={12} />
                <YAxis stroke={axisColor} fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: isDark ? "#121931" : "#ffffff",
                    borderColor: gridColor,
                    borderRadius: "12px",
                  }}
                />
                <Bar dataKey="amount" fill={barColor} radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {orders.length > 0 && (
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden">
          <div className="px-5 py-4 border-b border-[var(--border-subtle)] flex items-center justify-between">
            <h2 className="text-base font-semibold">Recent Orders</h2>
            <Link
              href="/dashboard/buyer/purchases"
              className="text-sm font-medium text-indigo-600 dark:text-indigo-400 hover:underline"
            >
              All purchases
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-[var(--bg-tint)] text-[var(--text-muted)] text-xs uppercase">
                <tr>
                  <th className="px-5 py-3">Order ID</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {orders.slice(0, 5).map((order) => (
                  <tr key={order._id}>
                    <td className="px-5 py-3.5 font-mono text-xs">
                      {order._id}
                    </td>
                    <td className="px-5 py-3.5 capitalize">
                      {order.orderStatus || order.status || "completed"}
                    </td>
                    <td className="px-5 py-3.5 font-semibold">
                      $
                      {(
                        Number(
                          order.finalAmount ??
                            order.totalAmount ??
                            order.amount,
                        ) || 0
                      ).toFixed(2)}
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
