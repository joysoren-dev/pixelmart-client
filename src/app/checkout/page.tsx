"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Trash2, Tag, Loader2, CreditCard } from "lucide-react";
import { toast } from "sonner";
import { useApp } from "@/components/providers/AppProviders";
import { apiFetch } from "@/lib/api";
import EmptyState from "@/components/shared/EmptyState";

export default function CheckoutPage() {
  const { cart, removeFromCart, clearCart } = useApp();
  const [showCoupon, setShowCoupon] = useState(false);
  const [couponCode, setCouponCode] = useState("");
  const [appliedDiscount, setAppliedDiscount] = useState(0);
  const [appliedCode, setAppliedCode] = useState("");
  const [applying, setApplying] = useState(false);
  const [checkingOut, setCheckingOut] = useState(false);

  const subtotal = cart.reduce((sum, entry) => {
    const p = entry.product;
    const price =
      typeof p.discountPrice === "number" &&
      p.discountPrice > 0 &&
      p.discountPrice < p.price
        ? p.discountPrice
        : p.price;
    return sum + price * entry.quantity;
  }, 0);

  const total = Math.max(0, subtotal - appliedDiscount);

  async function handleApplyCoupon(e: FormEvent) {
    e.preventDefault();
    if (!couponCode.trim() || applying) return;
    setApplying(true);
    toast.loading("Validating coupon...", { id: "coupon-apply" });
    try {
      const res = await apiFetch<{ discountAmount?: number; code?: string }>(
        "/api/coupons/validate",
        {
          method: "POST",
          body: JSON.stringify({ code: couponCode.trim(), subtotal }),
        },
      );
      setAppliedDiscount(Number(res.discountAmount) || 0);
      setAppliedCode(res.code || couponCode.trim().toUpperCase());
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
    setCheckingOut(true);
    toast.loading("Creating checkout session...", { id: "stripe-checkout" });
    try {
      const res = await apiFetch<{ url?: string }>("/api/orders/checkout", {
        method: "POST",
        body: JSON.stringify({
          items: cart.map((c) => ({
            productId: c.product._id,
            quantity: c.quantity,
          })),
          couponCode: appliedCode || undefined,
        }),
      });
      if (res.url) {
        clearCart();
        window.location.href = res.url;
        return;
      }
      toast.success("Order placed successfully.", { id: "stripe-checkout" });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Checkout failed.", {
        id: "stripe-checkout",
      });
    } finally {
      setCheckingOut(false);
    }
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
          {cart.map(({ product }) => {
            const price =
              typeof product.discountPrice === "number" &&
              product.discountPrice > 0 &&
              product.discountPrice < product.price
                ? product.discountPrice
                : product.price;
            return (
              <div
                key={product._id}
                className="flex items-center gap-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4"
              >
                <img
                  src={product.thumbnail}
                  alt={product.name}
                  className="w-20 h-14 rounded-xl object-cover bg-[var(--bg-tint)] shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm truncate">
                    {product.name}
                  </p>
                  <p className="text-xs text-[var(--text-muted)]">
                    ${price.toFixed(2)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => removeFromCart(product._id)}
                  aria-label={`Remove ${product.name}`}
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
