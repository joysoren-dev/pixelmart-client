"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Sparkles, Mail, Phone, ArrowUp } from "lucide-react";

export default function Footer() {
  const [year, setYear] = useState(2026);

  useEffect(() => {
    setYear(new Date().getFullYear());
  }, []);

  function scrollTop() {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <motion.footer
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 0.4 }}
      className="border-t-2 border-indigo-500/30 bg-[var(--bg-tint)] text-[var(--text-primary)]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
        <div className="space-y-3">
          <Link href="/" className="inline-flex items-center gap-2">
            <span className="h-8 w-8 rounded-lg bg-gradient-to-br from-indigo-600 to-cyan-500 flex items-center justify-center text-white">
              <Sparkles className="w-4 h-4" />
            </span>
            <span className="text-lg font-bold">
              Pixel
              <span className="text-indigo-600 dark:text-indigo-400">Mart</span>
            </span>
          </Link>
          <p className="text-sm text-[var(--text-muted)] leading-relaxed">
            Calm, colorful, multi-vendor digital asset marketplace for UI kits,
            templates, print-ready packaging, and AI-assisted discovery.
          </p>
        </div>

        <div>
          <h3 className="text-sm font-semibold mb-3">Marketplace</h3>
          <ul className="space-y-2 text-sm text-[var(--text-muted)]">
            <li>
              <Link
                href="/explore"
                className="hover:text-indigo-600 dark:hover:text-indigo-400 transition"
              >
                Explore Products
              </Link>
            </li>
            <li>
              <Link
                href="/become-a-seller"
                className="hover:text-indigo-600 dark:hover:text-indigo-400 transition"
              >
                Become a Seller
              </Link>
            </li>
            <li>
              <Link
                href="/dashboard/buyer"
                className="hover:text-indigo-600 dark:hover:text-indigo-400 transition"
              >
                Buyer Dashboard
              </Link>
            </li>
            <li>
              <Link
                href="/about"
                className="hover:text-indigo-600 dark:hover:text-indigo-400 transition"
              >
                About PixelMart
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold mb-3">Legal &amp; Support</h3>
          <ul className="space-y-2 text-sm text-[var(--text-muted)]">
            <li>
              <Link
                href="/contact"
                className="hover:text-indigo-600 dark:hover:text-indigo-400 transition"
              >
                Contact
              </Link>
            </li>
            <li>
              <Link
                href="/privacy-policy"
                className="hover:text-indigo-600 dark:hover:text-indigo-400 transition"
              >
                Privacy Policy
              </Link>
            </li>
            <li>
              <Link
                href="/terms"
                className="hover:text-indigo-600 dark:hover:text-indigo-400 transition"
              >
                Terms &amp; Conditions
              </Link>
            </li>
          </ul>
        </div>

        <div className="space-y-3">
          <h3 className="text-sm font-semibold mb-3">Connect</h3>
          <a
            href="mailto:joysoren4@gmail.com"
            className="flex items-center gap-2 text-sm text-[var(--text-muted)] hover:text-indigo-600 transition"
          >
            <Mail className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            joysoren4@gmail.com
          </a>
          <p className="flex items-center gap-2 text-sm text-[var(--text-muted)]">
            <Phone className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
            +880 1850794723
          </p>
          <div className="pt-1 flex items-center gap-2.5">
            <a
              href="https://x.com"
              target="_blank"
              rel="noreferrer"
              aria-label="PixelMart on X"
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs font-medium hover:border-indigo-500/50 transition"
            >
              <svg
                viewBox="0 0 24 24"
                className="w-3.5 h-3.5 fill-current"
                aria-hidden="true"
              >
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
              </svg>
              X
            </a>
            <button
              type="button"
              onClick={scrollTop}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-medium text-white cursor-pointer transition"
            >
              <ArrowUp className="w-3.5 h-3.5" />
              Top
            </button>
          </div>
        </div>
      </div>

      <div className="border-t border-[var(--border-subtle)] py-4 px-4 sm:px-6 text-center text-xs text-[var(--text-muted)]">
        © {year} PixelMart. All rights reserved.
      </div>
    </motion.footer>
  );
}
