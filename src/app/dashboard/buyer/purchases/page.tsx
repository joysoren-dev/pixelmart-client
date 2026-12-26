"use client";

import { useEffect, useState } from "react";
import { Download } from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import { TableSkeleton } from "@/components/shared/Skeletons";
import EmptyState from "@/components/shared/EmptyState";

interface PurchaseOrderItem {
  productId?: string;
  title?: string;
}

interface PurchaseOrder {
  _id: string;
  finalAmount: number;
  orderStatus: string;
  items?: PurchaseOrderItem[];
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
  const [downloadingKey, setDownloadingKey] = useState<string | null>(null);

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
    const key = `${orderId}-${productId || "none"}`;
    if (!productId) {
      toast.info("Asset file key unavailable for this order.", { id: key });
      return;
    }
    if (downloadingKey) return;

    setDownloadingKey(key);
    toast.loading("Preparing secure download...", { id: key });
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
        toast.success("Download ready.", { id: key });
        return;
      }

      toast.info(
        res?.message || "Download authorized, but no file URL is attached yet.",
        { id: key },
      );
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Download failed.", {
        id: key,
      });
    } finally {
      setDownloadingKey(null);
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
            const items =
              order.items && order.items.length > 0
                ? order.items
                : [{ title: "Digital Order" }];

            return (
              <div
                key={order._id}
                className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-mono text-xs text-[var(--text-muted)]">
                      {order._id}
                    </p>
                    <p className="text-xs capitalize text-[var(--text-muted)]">
                      {order.orderStatus} · $
                      {(Number(order.finalAmount) || 0).toFixed(2)}
                    </p>
                  </div>
                  {!isCompleted && (
                    <span className="text-xs font-medium text-amber-600 dark:text-amber-400">
                      Awaiting payment
                    </span>
                  )}
                </div>

                <div className="divide-y divide-[var(--border-subtle)] border-t border-[var(--border-subtle)]">
                  {items.map((item, idx) => {
                    const key = `${order._id}-${item.productId || idx}`;
                    return (
                      <div
                        key={key}
                        className="py-3 flex flex-wrap items-center justify-between gap-3"
                      >
                        <p className="font-medium text-sm">
                          {item.title || "Digital Asset"}
                        </p>
                        {isCompleted && (
                          <button
                            type="button"
                            disabled={downloadingKey === key}
                            onClick={() =>
                              handleDownload(order._id, item.productId)
                            }
                            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-medium text-white cursor-pointer disabled:opacity-60"
                          >
                            <Download className="w-3.5 h-3.5" />
                            Download
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
