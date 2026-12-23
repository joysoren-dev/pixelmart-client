"use client";

import { ArrowUp } from "lucide-react";

export default function ScrollTopButton() {
  function scrollTop() {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <button
      type="button"
      onClick={scrollTop}
      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-tint)] text-[var(--text-primary)] hover:border-indigo-500/40 cursor-pointer transition"
    >
      <ArrowUp className="w-3.5 h-3.5" />
      Back to top
    </button>
  );
}
