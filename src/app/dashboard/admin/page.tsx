"use client";

import { useEffect, useState } from "react";
import { Users, ShoppingBag, DollarSign, ShieldCheck } from "lucide-react";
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

interface AdminStats {
  totalUsers?: number;
  totalProducts?: number;
  totalRevenue?: number;
  pendingSellers?: number;
  monthlyRevenue?: Array<{ label: string; revenue: number }>;
}

export default function AdminOverviewPage() {
  const { theme } = useApp();
  const [stats, setStats] = useState<AdminStats>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    apiFetch<AdminStats>("/api/admin/stats")
      .then((res) => active && setStats(res || {}))
      .catch(() => active && setStats({}))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  if (loading) return <TableSkeleton rows={5} cols={4} />;

  const isDark = theme === "dark";
  const barColor = isDark ? "#818cf8" : "#4f46e5";
  const gridColor = isDark ? "#243056" : "#e2e8f0";
  const axisColor = isDark ? "#94a3b8" : "#475569";
  const chartData = stats.monthlyRevenue || [];

  const cards = [
    {
      label: "Total Users",
      value: stats.totalUsers ?? 0,
      icon: Users,
      tone: "text-indigo-600 dark:text-indigo-400",
    },
    {
      label: "Catalog Items",
      value: stats.totalProducts ?? 0,
      icon: ShoppingBag,
      tone: "text-cyan-600 dark:text-cyan-400",
    },
    {
      label: "Platform Revenue",
      value: `$${(Number(stats.totalRevenue) || 0).toFixed(2)}`,
      icon: DollarSign,
      tone: "text-emerald-600 dark:text-emerald-400",
    },
    {
      label: "Pending Sellers",
      value: stats.pendingSellers ?? 0,
      icon: ShieldCheck,
      tone: "text-amber-500",
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold">Admin Overview</h1>
        <p className="text-sm text-[var(--text-muted)]">
          Platform KPIs, revenue trends, and moderation queue summary.
        </p>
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
        <h2 className="text-base font-semibold">Monthly Revenue</h2>
        {chartData.length === 0 ? (
          <EmptyState
            title="No revenue analytics yet"
            description="Completed orders will populate monthly revenue aggregation charts."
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
                <Bar dataKey="revenue" fill={barColor} radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  );
}
