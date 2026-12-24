"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Users,
  Store,
  Package,
  ShoppingBag,
  DollarSign,
  Percent,
  Clock,
  ArrowRight,
} from "lucide-react";
import { apiFetch } from "@/lib/api";

interface AdminStats {
  totalUsers: number;
  totalSellers: number;
  pendingSellerApps: number;
  totalProducts: number;
  pendingProducts: number;
  totalOrders: number;
  totalRevenue: number;
  platformCommission: number;
}

const DEFAULT_STATS: AdminStats = {
  totalUsers: 0,
  totalSellers: 0,
  pendingSellerApps: 0,
  totalProducts: 0,
  pendingProducts: 0,
  totalOrders: 0,
  totalRevenue: 0,
  platformCommission: 0,
};

export default function AdminOverviewPage() {
  const [stats, setStats] = useState<AdminStats>(DEFAULT_STATS);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    apiFetch<{ data?: AdminStats } & Partial<AdminStats>>("/api/admin/stats")
      .then((res) => {
        if (!active) return;
        const payload = res?.data ?? res;
        setStats({
          totalUsers: Number(payload?.totalUsers ?? 0),
          totalSellers: Number(payload?.totalSellers ?? 0),
          pendingSellerApps: Number(payload?.pendingSellerApps ?? 0),
          totalProducts: Number(payload?.totalProducts ?? 0),
          pendingProducts: Number(payload?.pendingProducts ?? 0),
          totalOrders: Number(payload?.totalOrders ?? 0),
          totalRevenue: Number(payload?.totalRevenue ?? 0),
          platformCommission: Number(payload?.platformCommission ?? 0),
        });
      })
      .catch(() => active && setStats(DEFAULT_STATS))
      .finally(() => active && setLoading(false));

    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold">Admin Overview</h1>
          <p className="text-sm text-[var(--text-muted)]">
            Monitor marketplace activity, moderation queues, and revenue.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div
              key={i}
              className="h-28 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 animate-pulse"
            >
              <div className="h-3 w-24 rounded bg-[var(--bg-tint)]" />
              <div className="mt-5 h-7 w-16 rounded bg-[var(--bg-tint)]" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  const statCards = [
    {
      label: "Total Users",
      value: stats.totalUsers.toLocaleString(),
      icon: Users,
      href: "/dashboard/admin/users",
    },
    {
      label: "Total Sellers",
      value: stats.totalSellers.toLocaleString(),
      icon: Store,
      href: "/dashboard/admin/sellers",
    },
    {
      label: "Pending Seller Apps",
      value: stats.pendingSellerApps.toLocaleString(),
      icon: Clock,
      href: "/dashboard/admin/sellers",
    },
    {
      label: "Total Products",
      value: stats.totalProducts.toLocaleString(),
      icon: Package,
      href: "/dashboard/admin/products",
    },
    {
      label: "Pending Products",
      value: stats.pendingProducts.toLocaleString(),
      icon: Clock,
      href: "/dashboard/admin/products",
    },
    {
      label: "Completed Orders",
      value: stats.totalOrders.toLocaleString(),
      icon: ShoppingBag,
      href: "/dashboard/admin/orders",
    },
    {
      label: "Total Revenue",
      value: `$${stats.totalRevenue.toFixed(2)}`,
      icon: DollarSign,
      href: "/dashboard/admin/payments",
    },
    {
      label: "Platform Commission",
      value: `$${stats.platformCommission.toFixed(2)}`,
      icon: Percent,
      href: "/dashboard/admin/payments",
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold">Admin Overview</h1>
        <p className="text-sm text-[var(--text-muted)]">
          Monitor marketplace activity, moderation queues, and revenue.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.label}
              href={card.href}
              className="group rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 transition hover:border-indigo-500/40"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[var(--text-muted)]">
                  {card.label}
                </span>
                <Icon className="w-4 h-4 text-[var(--text-muted)] group-hover:text-indigo-500 transition" />
              </div>
              <div className="mt-3 flex items-end justify-between">
                <span className="text-2xl font-bold text-[var(--text-primary)]">
                  {card.value}
                </span>
                <ArrowRight className="w-4 h-4 text-[var(--text-muted)] opacity-0 group-hover:opacity-100 transition" />
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
