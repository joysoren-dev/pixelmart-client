"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Plus, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import { TableSkeleton } from "@/components/shared/Skeletons";
import EmptyState from "@/components/shared/EmptyState";

interface CouponItem {
  _id: string;
  code: string;
  discountType: "percentage" | "fixed";
  discountValue: number;
  isActive?: boolean;
}

function extractCoupons(res: unknown): CouponItem[] {
  if (Array.isArray(res)) return res as CouponItem[];
  if (!res || typeof res !== "object") return [];
  const obj = res as Record<string, unknown>;
  if (Array.isArray(obj.coupons)) return obj.coupons as CouponItem[];
  if (Array.isArray(obj.data)) return obj.data as CouponItem[];
  if (obj.data && typeof obj.data === "object") {
    const dataObj = obj.data as Record<string, unknown>;
    if (Array.isArray(dataObj.coupons)) return dataObj.coupons as CouponItem[];
  }
  return [];
}

export default function AdminCouponsPage() {
  const [coupons, setCoupons] = useState<CouponItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [code, setCode] = useState("");
  const [discountType, setDiscountType] = useState<"percentage" | "fixed">(
    "percentage",
  );
  const [discountValue, setDiscountValue] = useState("");
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    let active = true;
    apiFetch<unknown>("/api/coupons")
      .then((res) => {
        if (!active) return;
        setCoupons(extractCoupons(res));
      })
      .catch(() => active && setCoupons([]))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    const normalizedCode = code.trim().toUpperCase();
    const numericValue = Number(discountValue);
    if (!normalizedCode || creating) return;

    if (!Number.isFinite(numericValue) || numericValue <= 0) {
      toast.error("Enter a valid discount value.", { id: "create-coupon" });
      return;
    }
    if (discountType === "percentage" && numericValue > 100) {
      toast.error("Percentage discount cannot exceed 100%.", {
        id: "create-coupon",
      });
      return;
    }

    setCreating(true);
    toast.loading("Creating coupon...", { id: "create-coupon" });
    try {
      const res = await apiFetch<{ data?: CouponItem } & CouponItem>(
        "/api/coupons",
        {
          method: "POST",
          body: JSON.stringify({
            code: normalizedCode,
            discountType,
            discountValue: numericValue,
          }),
        },
      );
      const created = res?.data ?? res;
      setCoupons((prev) => [
        created?._id
          ? created
          : {
              _id: String(Date.now()),
              code: normalizedCode,
              discountType,
              discountValue: numericValue,
              isActive: true,
            },
        ...prev,
      ]);
      setCode("");
      setDiscountValue("");
      toast.success("Coupon created.", { id: "create-coupon" });
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to create coupon.",
        {
          id: "create-coupon",
        },
      );
    } finally {
      setCreating(false);
    }
  }

  if (loading) return <TableSkeleton rows={4} cols={3} />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold">Coupons</h1>
        <p className="text-sm text-[var(--text-muted)]">
          Manage checkout discount codes for buyers.
        </p>
      </div>

      <form
        onSubmit={handleCreate}
        className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end"
      >
        <div className="space-y-1">
          <label className="text-xs text-[var(--text-muted)]">Code</label>
          <input
            type="text"
            required
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="PIXEL15"
            className="w-full h-10 px-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm uppercase"
          />
        </div>
        <div className="space-y-1">
          <label className="text-xs text-[var(--text-muted)]">Type</label>
          <select
            value={discountType}
            onChange={(e) =>
              setDiscountType(e.target.value as "percentage" | "fixed")
            }
            className="w-full h-10 px-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm"
          >
            <option value="percentage">Percentage (%)</option>
            <option value="fixed">Fixed ($)</option>
          </select>
        </div>
        <div className="space-y-1">
          <label className="text-xs text-[var(--text-muted)]">Value</label>
          <input
            type="number"
            min="1"
            max={discountType === "percentage" ? "100" : undefined}
            required
            value={discountValue}
            onChange={(e) => setDiscountValue(e.target.value)}
            placeholder="15"
            className="w-full h-10 px-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm"
          />
        </div>
        <button
          type="submit"
          disabled={creating}
          aria-busy={creating}
          className="h-10 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-sm font-medium text-white inline-flex items-center justify-center gap-1.5 disabled:opacity-60 cursor-pointer"
        >
          {creating ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Plus className="w-4 h-4" />
          )}
          Create
        </button>
      </form>

      {coupons.length === 0 ? (
        <EmptyState
          title="No coupons yet"
          description="Create your first promotional code above."
        />
      ) : (
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden">
          <table className="w-full text-sm text-left">
            <thead className="bg-[var(--bg-tint)] text-[var(--text-muted)] text-xs uppercase">
              <tr>
                <th className="px-5 py-3">Code</th>
                <th className="px-5 py-3">Discount</th>
                <th className="px-5 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {coupons.map((c) => (
                <tr key={c._id}>
                  <td className="px-5 py-3.5 font-mono font-semibold">
                    {c.code}
                  </td>
                  <td className="px-5 py-3.5">
                    {c.discountType === "percentage"
                      ? `${c.discountValue}%`
                      : `$${Number(c.discountValue).toFixed(2)}`}
                  </td>
                  <td className="px-5 py-3.5">
                    {c.isActive === false ? "Inactive" : "Active"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
