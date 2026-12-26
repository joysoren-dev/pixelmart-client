"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Trash2, Tag, Loader2, CreditCard } from "lucide-react";
import { toast } from "sonner";
import { useApp } from "@/components/providers/AppProviders";
import { useSession } from "@/lib/auth-client";
import { apiFetch } from "@/lib/api";
import EmptyState from "@/components/shared/EmptyState";

interface CheckoutResponse {
  url?: string;
  checkoutUrl?: string;
  data?: {
    url?: string;
    checkoutUrl?: string;
  };
}

function getCartItemId(item: Record<string, unknown>): string {
  return String(item.productId || item._id || item.id || "").trim();
}

export default function CheckoutPage() {
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const { cart, removeFromCart, clearCart } = useApp();
  const [showCoupon, setShowCoupon] = useState(false);
  const [couponCode, setCouponCode] = useState("");
  const [appliedDiscount, setAppliedDiscount] = useState(0);
  const [appliedCode, setAppliedCode] = useState("");
  const [applying, setApplying] = useState(false);
  const [checkingOut, setCheckingOut] = useState(false);

  const subtotal = cart.reduce(
    (sum, item) =>
      sum + (Number(item.price) || 0) * (Number(item.quantity) || 1),
    0,
  );

  const total = Math.max(0, subtotal - appliedDiscount);

  useEffect(() => {
    if (!isPending && !session?.user) {
      toast.info("Please log in to proceed with checkout.", {
        id: "checkout-auth",
      });
      router.replace("/login?redirect=/checkout");
    }
  }, [isPending, session, router]);

  async function handleApplyCoupon(e: FormEvent) {
    e.preventDefault();
    const code = couponCode.trim();
    if (!code || applying) return;
    setApplying(true);
    toast.loading("Validating coupon...", { id: "coupon-apply" });
    try {
      const res = await apiFetch<{
        discountAmount?: number;
        code?: string;
        data?: { discountAmount?: number; code?: string };
      }>("/api/coupons/validate", {
        method: "POST",
        body: JSON.stringify({ code, subtotal }),
      });
      const payload = res?.data ?? res;
      const discount = Math.max(0, Number(payload?.discountAmount) || 0);
      setAppliedDiscount(discount);
      setAppliedCode((payload?.code || code).toUpperCase());
      toast.success("Coupon applied.", { id: "coupon-apply" });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Invalid coupon code.", {
        id: "coupon-apply",
      });
    } finally {
      setApplying(false);
    }
  }

  function handleRemoveCoupon() {
    setAppliedDiscount(0);
    setAppliedCode("");
    setCouponCode("");
    toast.success("Coupon removed.", { id: "coupon-apply" });
  }

  async function handleCheckout() {
    if (cart.length === 0 || checkingOut) return;

    if (!session?.user) {
      toast.info("Please log in to complete your payment.", {
        id: "checkout-auth",
      });
      router.push("/login?redirect=/checkout");
      return;
    }

    const validItems = cart
      .map((item) => {
        const raw = item as unknown as Record<string, unknown>;
        return {
          productId: getCartItemId(raw),
          quantity: Math.max(1, Math.floor(Number(item.quantity) || 1)),
        };
      })
      .filter((item) => Boolean(item.productId));

    if (validItems.length === 0) {
      toast.error("Invalid cart items.", { id: "stripe-checkout" });
      return;
    }

    const hasInvalidObjectId = validItems.some(
      (item) => !/^[a-fA-F0-9]{24}$/.test(item.productId),
    );
    if (hasInvalidObjectId) {
      toast.error(
        "This item appears to be a sample/demo product. Please remove it and add a live approved product.",
        { id: "stripe-checkout" },
      );
      return;
    }

    setCheckingOut(true);
    toast.loading("Creating checkout session...", { id: "stripe-checkout" });
    try {
      const res = await apiFetch<CheckoutResponse>(
        "/api/payments/create-checkout-session",
        {
          method: "POST",
          body: JSON.stringify({
            items: validItems,
            couponCode: appliedCode || undefined,
          }),
        },
      );

      const checkoutUrl =
        res?.url ||
        res?.checkoutUrl ||
        res?.data?.url ||
        res?.data?.checkoutUrl;

      if (checkoutUrl) {
        try {
          sessionStorage.setItem("pixelmart_pending_checkout", "1");
        } catch {
          // ignore storage errors
        }
        window.location.href = checkoutUrl;
        return;
      }

      clearCart();
      toast.success("Order placed successfully.", { id: "stripe-checkout" });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Checkout failed.";
      if (/401|unauthorized|unauthenticated|log in|sign in/i.test(message)) {
        toast.info("Session expired. Redirecting to login...", {
          id: "stripe-checkout",
        });
        router.push("/login?redirect=/checkout");
        return;
      }
      toast.error(message, { id: "stripe-checkout" });
    } finally {
      setCheckingOut(false);
    }
  }

  if (isPending || !session?.user) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 flex items-center justify-center gap-2 text-sm text-[var(--text-muted)]">
        <Loader2 className="w-4 h-4 animate-spin text-indigo-600" />
        Redirecting to login...
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16">
        <EmptyState
          title="Your cart is empty"
          description="Add a UI kit, template, or packaging mockup from the catalog to proceed."
          action={
            <Link
              href="/explore"
              className="px-5 py-2.5 rounded-xl bg-indigo-600 text-sm font-medium text-white"
            >
              Explore Products
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      <div className="lg:col-span-7 space-y-4">
        <h1 className="text-2xl font-bold">Checkout ({cart.length})</h1>
        <div className="space-y-3">
          {cart.map((item, idx) => {
            const raw = item as unknown as Record<string, unknown>;
            const itemId = getCartItemId(raw) || String(idx);
            const unitPrice = Number(item.price) || 0;
            return (
              <div
                key={itemId}
                className="flex items-center gap-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4"
              >
                <img
                  src={item.thumbnail || "/placeholder.png"}
                  alt={item.name}
                  className="w-20 h-14 rounded-xl object-cover bg-[var(--bg-tint)] shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm truncate">{item.name}</p>
                  <p className="text-xs text-[var(--text-muted)]">
                    ${unitPrice.toFixed(2)} × {item.quantity}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => removeFromCart(itemId)}
                  aria-label={`Remove ${item.name}`}
                  className="p-2 rounded-xl text-[var(--text-muted)] hover:text-rose-600 hover:bg-rose-500/10 cursor-pointer transition"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            );
          })}
        </div>
      </div>

      <div className="lg:col-span-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 space-y-5">
        <h2 className="text-lg font-semibold">Order Summary</h2>

        <div className="space-y-2 text-sm">
          <div className="flex justify-between text-[var(--text-muted)]">
            <span>Subtotal</span>
            <span>${subtotal.toFixed(2)}</span>
          </div>
          {appliedDiscount > 0 && (
            <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
              <span>Discount ({appliedCode})</span>
              <span>-${appliedDiscount.toFixed(2)}</span>
            </div>
          )}
          <div className="flex justify-between text-base font-bold pt-3 border-t border-[var(--border-subtle)]">
            <span>Total</span>
            <span>${total.toFixed(2)}</span>
          </div>
        </div>

        <div className="space-y-2">
          {appliedCode ? (
            <button
              type="button"
              onClick={handleRemoveCoupon}
              className="text-xs font-medium text-rose-600 hover:underline cursor-pointer"
            >
              Remove Coupon ({appliedCode})
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setShowCoupon((p) => !p)}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-indigo-600 dark:text-indigo-400 cursor-pointer"
            >
              <Tag className="w-3.5 h-3.5" />
              {showCoupon ? "Hide coupon input" : "Apply Coupon"}
            </button>
          )}

          <AnimatePresence>
            {showCoupon && !appliedCode && (
              <motion.form
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                onSubmit={handleApplyCoupon}
                className="flex gap-2 overflow-hidden pt-1"
              >
                <input
                  type="text"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value)}
                  placeholder="Enter code"
                  className="flex-1 h-10 px-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm"
                />
                <button
                  type="submit"
                  disabled={applying}
                  aria-busy={applying}
                  className="px-4 h-10 rounded-xl bg-indigo-600 text-xs font-medium text-white disabled:opacity-60 cursor-pointer"
                >
                  {applying ? "..." : "Apply"}
                </button>
              </motion.form>
            )}
          </AnimatePresence>
        </div>

        <button
          type="button"
          disabled={checkingOut}
          aria-busy={checkingOut}
          onClick={handleCheckout}
          className="w-full h-11 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-sm font-medium text-white inline-flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer transition"
        >
          {checkingOut ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <CreditCard className="w-4 h-4" />
          )}
          {checkingOut ? "Redirecting..." : "Pay with Stripe"}
        </button>
      </div>
    </div>
  );
}
