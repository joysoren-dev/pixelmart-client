"use client";

import Link from "next/link";
import { PackagePlus } from "lucide-react";

export default function SellerProductsPage() {
  return (
    <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold">My Products</h1>
          <p className="text-sm text-[var(--text-muted)]">
            Manage submitted digital assets and review moderation status.
          </p>
        </div>
        <Link
          href="/dashboard/seller/products/add"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-sm font-medium text-white transition"
        >
          <PackagePlus className="w-4 h-4" />
          Add Product
        </Link>
      </div>
      <p className="text-sm text-[var(--text-muted)]">
        Connect your seller product listing endpoint (/api/seller/products) here to show draft, pending, approved, and rejected items.
      </p>
    </div>
  );
}
