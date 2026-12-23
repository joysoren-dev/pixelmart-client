"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Sparkles, Mail, Phone } from "lucide-react";

export default function Footer() {
  const [year, setYear] = useState(2026);

  useEffect(() => {
    setYear(new Date().getFullYear());
  }, []);

  return (
    <motion.footer
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 0.45 }}
      className="border-t border-slate-800/80 bg-slate-950 text-slate-300"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
        <div className="space-y-3">
          <Link href="/" className="inline-flex items-center gap-2">
            <span className="h-8 w-8 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-white" />
            </span>
            <span className="text-lg font-bold text-white">
              Pixel<span className="text-blue-400">Mart</span>
            </span>
          </Link>
          <p className="text-sm text-slate-400 leading-relaxed">
            Multi-vendor digital product marketplace for UI kits, templates,
            print-ready assets, and creator tools.
          </p>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-white mb-3">Marketplace</h3>
          <ul className="space-y-2 text-sm">
            <li>
              <Link href="/explore" className="hover:text-white transition">
                Explore Products
              </Link>
            </li>
            <li>
              <Link
                href="/become-a-seller"
                className="hover:text-white transition"
              >
                Become a Seller
              </Link>
            </li>
            <li>
              <Link
                href="/dashboard/buyer"
                className="hover:text-white transition"
              >
                Buyer Dashboard
              </Link>
            </li>
            <li>
              <Link href="/about" className="hover:text-white transition">
                About PixelMart
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-white mb-3">Legal</h3>
          <ul className="space-y-2 text-sm">
            <li>
              <Link href="/contact" className="hover:text-white transition">
                Contact
              </Link>
            </li>
            <li>
              <Link
                href="/privacy-policy"
                className="hover:text-white transition"
              >
                Privacy Policy
              </Link>
            </li>
            <li>
              <Link href="/terms" className="hover:text-white transition">
                Terms &amp; Conditions
              </Link>
            </li>
          </ul>
        </div>

        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-white mb-3">Connect</h3>
          <a
            href="mailto:joysoren4@gmail.com"
            className="flex items-center gap-2 text-sm text-slate-400 hover:text-white transition"
          >
            <Mail className="w-4 h-4 text-blue-400" />
            joysoren4@gmail.com
          </a>
          <p className="flex items-center gap-2 text-sm text-slate-400">
            <Phone className="w-4 h-4 text-blue-400" />
            +880 1850794723
          </p>
          <div className="pt-1 flex items-center gap-3">
            <a
              href="https://x.com"
              target="_blank"
              rel="noreferrer"
              aria-label="Follow PixelMart on X"
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-slate-800 bg-slate-900 text-xs font-medium text-slate-200 hover:border-blue-500/60 hover:text-white transition"
            >
              <svg
                viewBox="0 0 24 24"
                className="w-3.5 h-3.5 fill-current"
                aria-hidden="true"
              >
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
              </svg>
              X (Twitter)
            </a>
          </div>
        </div>
      </div>

      <div className="border-t border-slate-900 py-5 px-4 sm:px-6 text-center text-xs text-slate-500">
        © {year} PixelMart. All rights reserved.
      </div>
    </motion.footer>
  );
}
