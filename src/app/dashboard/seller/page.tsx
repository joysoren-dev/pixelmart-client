"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  DollarSign,
  Package,
  ShoppingBag,
  TrendingUp,
  Plus,
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { apiFetch, type ProductItem } from "@/lib/api";
import { useApp } from "@/components/providers/AppProviders";
import { TableSkeleton } from "@/components/shared/Skeletons";
import EmptyState from "@/components/shared/EmptyState";

interface SellerEarnings {
  grossSales?: number;
  commission?: number;
  netEarnings?: number;
  monthly?: Array<{ label: string; net: number; gross: number }>;
}

export default function SellerOverviewPage() {
  const { theme } = useApp();
  const [loading, setLoading] = useState(true);
  const [products, setProducts] = useState<ProductItem[]>([]);
  const [earnings, setEarnings] = useState<SellerEarnings>({});

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const [prodRes, earnRes] = await Promise.allSettled([
          apiFetch<{ products?: ProductItem[] } | ProductItem[]>(
            "/api/products/seller/my-products",
          ),
          apiFetch<SellerEarnings>("/api/orders/seller/earnings"),
        ]);

        if (!active) return;

        if (prodRes.status === "fulfilled") {
          const val = prodRes.value;
          setProducts(Array.isArray(val) ? val : val.products || []);
        }

        if (earnRes.status === "fulfilled") {
          setEarnings(earnRes.value || {});
        }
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
  const strokeColor = isDark ? "#38bdf8" : "#0284c7";
  const gridColor = isDark ? "#243056" : "#e2e8f0";
  const axisColor = isDark ? "#94a3b8" : "#475569";

  const gross = Number(earnings.grossSales) || 0;
  const net = Number(earnings.netEarnings) || gross * 0.9;
  const totalSalesCount = products.reduce(
    (sum, p) => sum + (Number(p.totalSales) || 0),
    0,
  );
  const chartData = earnings.monthly || [];

  const cards = [
    {
      label: "Products",
      value: products.length,
      icon: Package,
      tone: "text-indigo-600 dark:text-indigo-400",
    },
    {
      label: "Total Sales",
      value: totalSalesCount,
      icon: ShoppingBag,
      tone: "text-cyan-600 dark:text-cyan-400",
    },
    {
      label: "Gross Revenue",
      value: `$${gross.toFixed(2)}`,
      icon: TrendingUp,
      tone: "text-amber-500",
    },
    {
      label: "Net Earnings (90%)",
      value: `$${net.toFixed(2)}`,
      icon: DollarSign,
      tone: "text-emerald-600 dark:text-emerald-400",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold">Seller Overview</h1>
          <p className="text-sm text-[var(--text-muted)]">
            Track catalog performance, orders, and your 90% net creator payout.
          </p>
        </div>
        <Link
          href="/dashboard/seller/products/add"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-sm font-medium text-white transition"
        >
          <Plus className="w-4 h-4" />
          Add Product
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <div
              key={c.label}
              className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-2"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[var(--text-muted)]">
                  {c.label}
                </span>
                <Icon className={`w-4 h-4 ${c.tone}`} />
              </div>
              <p className="text-2xl font-bold">{c.value}</p>
            </div>
          );
        })}
      </div>

      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-4">
        <h2 className="text-base font-semibold">Net Earnings Trend</h2>
        {chartData.length === 0 ? (
          <EmptyState
            title="No earnings data yet"
            description="Once approved products start recording completed orders, monthly earnings will appear here."
          />
        ) : (
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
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
                <Area
                  type="monotone"
                  dataKey="net"
                  stroke={strokeColor}
                  fill={strokeColor}
                  fillOpacity={0.18}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  );
}
