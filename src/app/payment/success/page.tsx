"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Loader2, ShoppingBag } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { useApp } from "@/components/providers/AppProviders";

export default function PaymentSuccessPage() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id");
  const { clearCart } = useApp();

  const [verifying, setVerifying] = useState(Boolean(sessionId));
  const [verified, setVerified] = useState(!sessionId);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!sessionId) return;
    let active = true;
    async function verify() {
      try {
        await apiFetch("/api/payments/verify-session", {
          method: "POST",
          body: JSON.stringify({ sessionId }),
        });
        if (!active) return;
        clearCart();
        try {
          sessionStorage.removeItem("pixelmart_pending_checkout");
        } catch {
          // ignore
        }
        setVerified(true);
        setError("");
      } catch (err) {
        if (!active) return;
        setError(
          err instanceof Error
            ? err.message
            : "Could not verify payment session.",
        );
      } finally {
        if (active) setVerifying(false);
      }
    }
    verify();
    return () => {
      active = false;
    };
  }, [sessionId, clearCart]);

  return (
    <div className="max-w-lg mx-auto px-4 py-20 text-center space-y-5">
      <div className="mx-auto w-14 h-14 rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
        {verifying ? (
          <Loader2 className="w-7 h-7 animate-spin" />
        ) : (
          <CheckCircle2 className="w-7 h-7" />
        )}
      </div>

      <h1 className="text-2xl sm:text-3xl font-bold">
        {verifying
          ? "Verifying payment..."
          : error
            ? "Payment verification pending"
            : verified
              ? "Payment Successful"
              : "Payment Successful"}
      </h1>

      <p className="text-sm text-[var(--text-muted)]">
        {error
          ? error
          : "Your order is confirmed. You can access your digital assets inside your Buyer Dashboard."}
      </p>

      <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
        <Link
          href="/dashboard/buyer/purchases"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-sm font-medium text-white transition"
        >
          <ShoppingBag className="w-4 h-4" />
          View Purchases
        </Link>
        <Link
          href="/explore"
          className="px-5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-sm font-medium hover:bg-[var(--bg-tint)] transition"
        >
          Continue Browsing
        </Link>
      </div>
    </div>
  );
}
