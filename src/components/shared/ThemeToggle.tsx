"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Sun, Moon } from "lucide-react";
import { useApp } from "@/components/providers/AppProviders";

export default function ThemeToggle() {
  const { theme, toggleTheme } = useApp();
  const isDark = theme === "dark";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={`Switch to ${isDark ? "light" : "dark"} mode`}
      aria-pressed={isDark}
      className="relative inline-flex items-center gap-1 p-1 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-tint)] cursor-pointer transition"
    >
      <span className="relative flex items-center justify-center w-7 h-7 rounded-full">
        {!isDark && (
          <motion.span
            layoutId="theme-thumb"
            transition={{ type: "spring", stiffness: 420, damping: 30 }}
            className="absolute inset-0 rounded-full bg-white shadow-sm"
          />
        )}
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={isDark ? "sun-idle" : "sun-active"}
            initial={{ rotate: -35, opacity: 0.6 }}
            animate={{ rotate: 0, opacity: 1 }}
            exit={{ rotate: 35, opacity: 0.6 }}
            transition={{ duration: 0.2 }}
            className={`relative z-10 ${
              !isDark ? "text-amber-500" : "text-[var(--text-muted)]"
            }`}
          >
            <Sun className="w-3.5 h-3.5" />
          </motion.span>
        </AnimatePresence>
      </span>

      <span className="relative flex items-center justify-center w-7 h-7 rounded-full">
        {isDark && (
          <motion.span
            layoutId="theme-thumb"
            transition={{ type: "spring", stiffness: 420, damping: 30 }}
            className="absolute inset-0 rounded-full bg-indigo-500/30 border border-indigo-400/40"
          />
        )}
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={isDark ? "moon-active" : "moon-idle"}
            initial={{ rotate: -35, opacity: 0.6 }}
            animate={{ rotate: 0, opacity: 1 }}
            exit={{ rotate: 35, opacity: 0.6 }}
            transition={{ duration: 0.2 }}
            className={`relative z-10 ${
              isDark ? "text-cyan-300" : "text-[var(--text-muted)]"
            }`}
          >
            <Moon className="w-3.5 h-3.5" />
          </motion.span>
        </AnimatePresence>
      </span>
    </button>
  );
}
