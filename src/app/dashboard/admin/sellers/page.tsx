"use client";

import { useEffect, useState } from "react";
import { Check, X } from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import { TableSkeleton } from "@/components/shared/Skeletons";
import EmptyState from "@/components/shared/EmptyState";

interface SellerApp {
  _id: string;
  name: string;
  email: string;
  sellerApplication?: {
    storeName?: string;
    portfolioUrl?: string;
    storeDescription?: string;
    status?: string;
  };
}

export default function AdminSellersPage() {
  const [apps, setApps] = useState<SellerApp[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    apiFetch<{ applications?: SellerApp[] } | SellerApp[]>(
      "/api/admin/seller-applications",
    )
      .then((res) => {
        if (!active) return;
        setApps(Array.isArray(res) ? res : res.applications || []);
      })
      .catch(() => active && setApps([]))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  async function handleReview(userId: string, status: "approved" | "rejected") {
    toast.loading(
      status === "approved"
        ? "Approving seller..."
        : "Rejecting application...",
      { id: `seller-app-${userId}` },
    );
    try {
      await apiFetch(`/api/admin/seller-applications/${userId}`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      setApps((prev) =>
        prev.map((a) =>
          a._id === userId
            ? {
                ...a,
                sellerApplication: { ...a.sellerApplication, status },
              }
            : a,
        ),
      );
      toast.success(
        status === "approved" ? "Seller approved." : "Application rejected.",
        { id: `seller-app-${userId}` },
      );
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Action failed.", {
        id: `seller-app-${userId}`,
      });
    }
  }

  if (loading) return <TableSkeleton rows={4} cols={4} />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold">Seller Applications</h1>
        <p className="text-sm text-[var(--text-muted)]">
          Approve creators to upgrade their role to seller.
        </p>
      </div>

      {apps.length === 0 ? (
        <EmptyState
          title="No seller applications"
          description="New buyer requests from /become-a-seller will show up here."
        />
      ) : (
        <div className="space-y-3">
          {apps.map((app) => {
            const currentStatus = app.sellerApplication?.status || "pending";
            return (
              <div
                key={app._id}
                className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 flex flex-wrap items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h2 className="font-semibold">
                      {app.sellerApplication?.storeName || app.name}
                    </h2>
                    <span className="px-2.5 py-0.5 rounded-full text-xs capitalize bg-[var(--bg-tint)]">
                      {currentStatus}
                    </span>
                  </div>
                  <p className="text-xs text-[var(--text-muted)]">
                    {app.email}
                  </p>
                  {app.sellerApplication?.storeDescription && (
                    <p className="text-sm text-[var(--text-muted)] max-w-2xl">
                      {app.sellerApplication.storeDescription}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleReview(app._id, "approved")}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-xs font-medium text-white cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5" />
                    Approve
                  </button>
                  <button
                    type="button"
                    onClick={() => handleReview(app._id, "rejected")}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-rose-500/30 text-rose-600 hover:bg-rose-500/10 text-xs font-medium cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                    Reject
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
