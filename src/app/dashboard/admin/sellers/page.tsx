"use client";

import { useEffect, useState } from "react";
import { Check, X } from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import { TableSkeleton } from "@/components/shared/Skeletons";
import EmptyState from "@/components/shared/EmptyState";

interface SellerApp {
  _id: string;
  id?: string;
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
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    apiFetch<{ data?: SellerApp[]; applications?: SellerApp[] } | SellerApp[]>(
      "/api/admin/seller-applications",
    )
      .then((res) => {
        if (!active) return;
        const list = Array.isArray(res)
          ? res
          : res?.data || res?.applications || [];
        setApps(list);
      })
      .catch(() => active && setApps([]))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  async function handleReview(
    app: SellerApp,
    decision: "approved" | "rejected",
  ) {
    const userId = app._id || app.id;
    if (!userId || busyId) return;

    setBusyId(userId);
    toast.loading(
      decision === "approved"
        ? "Approving seller..."
        : "Rejecting application...",
      { id: `seller-app-${userId}` },
    );
    try {
      await apiFetch(`/api/admin/seller-applications/${userId}`, {
        method: "PATCH",
        body: JSON.stringify({ decision }),
      });
      setApps((prev) =>
        prev.map((a) =>
          (a._id || a.id) === userId
            ? {
                ...a,
                sellerApplication: { ...a.sellerApplication, status: decision },
              }
            : a,
        ),
      );
      toast.success(
        decision === "approved" ? "Seller approved." : "Application rejected.",
        { id: `seller-app-${userId}` },
      );
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Action failed.", {
        id: `seller-app-${userId}`,
      });
    } finally {
      setBusyId(null);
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
            const userId = app._id || app.id || app.email;
            const currentStatus = app.sellerApplication?.status || "pending";
            const isBusy = busyId === userId;

            return (
              <div
                key={userId}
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
                    disabled={isBusy || currentStatus === "approved"}
                    onClick={() => handleReview(app, "approved")}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-xs font-medium text-white cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5" />
                    Approve
                  </button>
                  <button
                    type="button"
                    disabled={isBusy || currentStatus === "rejected"}
                    onClick={() => handleReview(app, "rejected")}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-rose-500/30 text-rose-600 hover:bg-rose-500/10 disabled:opacity-50 text-xs font-medium cursor-pointer"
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
