"use client";

import { useEffect, useState } from "react";
import { Download } from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import { TableSkeleton } from "@/components/shared/Skeletons";
import EmptyState from "@/components/shared/EmptyState";

interface PurchaseOrder {
  _id: string;
  finalAmount: number;
  orderStatus: string;
  items?: Array<{ productId?: string; title?: string }>;
}

type PurchasesResponse =
  | PurchaseOrder[]
  | {
      items?: PurchaseOrder[];
      orders?: PurchaseOrder[];
      purchases?: PurchaseOrder[];
      data?:
        | PurchaseOrder[]
        | {
            items?: PurchaseOrder[];
            orders?: PurchaseOrder[];
            purchases?: PurchaseOrder[];
          };
    };

function extractOrders(res: PurchasesResponse): PurchaseOrder[] {
  if (Array.isArray(res)) return res;
  if (Array.isArray(res?.items)) return res.items;
  if (Array.isArray(res?.orders)) return res.orders;
  if (Array.isArray(res?.purchases)) return res.purchases;
  if (Array.isArray(res?.data)) return res.data;
  if (res?.data && typeof res.data === "object") {
    if (Array.isArray(res.data.items)) return res.data.items;
    if (Array.isArray(res.data.orders)) return res.data.orders;
    if (Array.isArray(res.data.purchases)) return res.data.purchases;
  }
  return [];
}

export default function BuyerPurchasesPage() {
  const [orders, setOrders] = useState<PurchaseOrder[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    apiFetch<PurchasesResponse>("/api/orders/buyer/my-purchases")
      .then((res) => {
        if (!active) return;
        setOrders(extractOrders(res));
      })
      .catch(() => active && setOrders([]))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  async function handleDownload(orderId: string, productId?: string) {
    if (!productId) {
      toast.info("Asset file key unavailable for this order.", {
        id: `dl-${orderId}`,
      });
      return;
    }
    toast.loading("Preparing secure download...", { id: `dl-${orderId}` });
    try {
      const res = await apiFetch<{
        url?: string;
        downloadUrl?: string;
        message?: string;
        data?: {
          url?: string;
          downloadUrl?: string;
          fileUrl?: string;
          orderId?: string;
          productId?: string;
        };
      }>(`/api/orders/${orderId}/download/${productId}`);

      const url =
        res?.url ||
        res?.downloadUrl ||
        res?.data?.url ||
        res?.data?.downloadUrl ||
        res?.data?.fileUrl;

      if (url) {
        window.open(url, "_blank", "noopener,noreferrer");
        toast.success("Download ready.", { id: `dl-${orderId}` });
        return;
      }

      toast.info(
        res?.message || "Download authorized, but no file URL is attached yet.",
        { id: `dl-${orderId}` },
      );
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Download failed.", {
        id: `dl-${orderId}`,
      });
    }
  }

  if (loading) return <TableSkeleton rows={5} cols={4} />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold">My Purchases</h1>
        <p className="text-sm text-[var(--text-muted)]">
          Access verified orders and download your digital assets.
        </p>
      </div>

      {orders.length === 0 ? (
        <EmptyState
          title="No purchases yet"
          description="Completed orders will show up here with download access."
        />
      ) : (
        <div className="space-y-3">
          {orders.map((order) => {
            const isCompleted = order.orderStatus === "completed";
            return (
              <div
                key={order._id}
                className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 flex flex-wrap items-center justify-between gap-4"
              >
                <div>
                  <p className="font-mono text-xs text-[var(--text-muted)]">
                    {order._id}
                  </p>
                  <p className="font-semibold">
                    {order.items?.[0]?.title || "Digital Order"}
                  </p>
                  <p className="text-xs capitalize text-[var(--text-muted)]">
                    {order.orderStatus} · $
                    {(Number(order.finalAmount) || 0).toFixed(2)}
                  </p>
                </div>

                {isCompleted ? (
                  <button
                    type="button"
                    onClick={() =>
                      handleDownload(order._id, order.items?.[0]?.productId)
                    }
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-medium text-white cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                    Download
                  </button>
                ) : (
                  <span className="text-xs font-medium text-amber-600 dark:text-amber-400">
                    Awaiting payment
                  </span>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
