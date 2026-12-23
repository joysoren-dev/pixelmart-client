"use client";

import { useState, type FormEvent } from "react";
import { ShieldCheck, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";

export default function SellerVerificationPage() {
  const [details, setDetails] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!details.trim() || submitting) return;
    setSubmitting(true);
    toast.loading("Submitting verification request...", {
      id: "seller-verify",
    });

    try {
      await apiFetch("/api/users/seller-verification", {
        method: "POST",
        body: JSON.stringify({ details: details.trim() }),
      });
      toast.success("Verification request sent for review.", {
        id: "seller-verify",
      });
      setDetails("");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not submit verification.",
        { id: "seller-verify" },
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-8 space-y-5 max-w-2xl"
    >
      <div className="flex items-center gap-3">
        <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
          <ShieldCheck className="w-5 h-5" />
        </div>
        <div>
          <h1 className="text-2xl font-bold">Seller Verification</h1>
          <p className="text-sm text-[var(--text-muted)]">
            Request a verified creator badge for your store profile.
          </p>
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-medium text-[var(--text-muted)]">
          Portfolio / Business Proof
        </label>
        <textarea
          rows={4}
          required
          value={details}
          onChange={(e) => setDetails(e.target.value)}
          placeholder="Share links to past client work, studio details, or design credentials..."
          className="w-full p-3.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm"
        />
      </div>

      <button
        type="submit"
        disabled={submitting}
        aria-busy={submitting}
        className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-sm font-medium text-white disabled:opacity-60 cursor-pointer transition"
      >
        {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
        {submitting ? "Submitting..." : "Request Verification"}
      </button>
    </form>
  );
}
