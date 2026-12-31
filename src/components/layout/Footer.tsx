"use client";

import { useState } from "react";
import Link from "next/link";
import { Mail, Phone, MapPin } from "lucide-react";
import { useSession } from "@/lib/auth-client";
import ScrollTopButton from "./ScrollTopButton";
import CopyrightYear from "./CopyrightYear";

export default function Footer() {
  const { data: session } = useSession();
  const [iconMissing, setIconMissing] = useState(false);
  const role = (session?.user as { role?: string } | undefined)?.role;

  const workspaceHref = !session?.user
    ? "/login"
    : role === "admin"
      ? "/dashboard/admin"
      : role === "seller"
        ? "/dashboard/seller"
        : "/dashboard/buyer";

  const workspaceLabel = !session?.user
    ? "Sign In"
    : role === "admin"
      ? "Admin Dashboard"
      : role === "seller"
        ? "Seller Dashboard"
        : "Buyer Dashboard";

  return (
    <footer className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 md:grid-cols-12 gap-8">
        <div className="md:col-span-5 space-y-3">
          <Link href="/" className="inline-flex items-center gap-2.5">
            <span className="h-10 w-10 rounded-xl border border-[var(--border-subtle)] bg-white p-1 flex items-center justify-center shadow-sm dark:brightness-110">
              {iconMissing ? (
                <span className="grid grid-cols-3 gap-0.5 w-full h-full">
                  <span className="bg-transparent" />
                  <span className="bg-indigo-600 rounded-[1px]" />
                  <span className="bg-cyan-600 rounded-[1px]" />
                  <span className="bg-indigo-600 rounded-[1px]" />
                  <span className="bg-indigo-600 rounded-[1px]" />
                  <span className="bg-rose-600 rounded-[1px]" />
                  <span className="bg-indigo-600 rounded-[1px]" />
                  <span className="bg-indigo-600 rounded-[1px]" />
                  <span className="bg-transparent" />
                </span>
              ) : (
                <img
                  src="/images/pixelmart-icon.png"
                  alt="PixelMart icon"
                  onError={() => setIconMissing(true)}
                  className="h-full w-full object-contain"
                />
              )}
            </span>
            <span className="text-xl font-bold tracking-tight text-[var(--text-primary)] leading-none">
              Pixel
              <span className="text-indigo-600 dark:text-indigo-400">Mart</span>
            </span>
          </Link>
          <p className="text-sm text-[var(--text-muted)] max-w-md leading-relaxed">
            Multi-vendor digital asset marketplace for UI kits, Next.js
            starters, print &amp; packaging templates, and AI-assisted
            discovery.
          </p>
          <div className="space-y-1.5 text-xs text-[var(--text-muted)] pt-1">
            <p className="flex items-center gap-2">
              <Mail className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
              joysoren4@gmail.com
            </p>
            <p className="flex items-center gap-2">
              <Phone className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400" />
              +880 1850794723
            </p>
            <p className="flex items-center gap-2">
              <MapPin className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
              Rajshahi, Bangladesh
            </p>
          </div>
        </div>

        <div className="md:col-span-3 space-y-2.5">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-primary)]">
            Marketplace
          </h3>
          <ul className="space-y-2 text-sm text-[var(--text-muted)]">
            <li>
              <Link
                href="/explore"
                className="hover:text-indigo-600 transition"
              >
                Explore Catalog
              </Link>
            </li>
            <li>
              <Link
                href="/become-a-seller"
                className="hover:text-indigo-600 transition"
              >
                Become a Seller
              </Link>
            </li>
            <li>
              <Link href="/about" className="hover:text-indigo-600 transition">
                About Us
              </Link>
            </li>
            <li>
              <Link
                href="/contact"
                className="hover:text-indigo-600 transition"
              >
                Contact Support
              </Link>
            </li>
          </ul>
        </div>

        <div className="md:col-span-4 space-y-2.5">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-primary)]">
            Legal &amp; Workspace
          </h3>
          <ul className="space-y-2 text-sm text-[var(--text-muted)]">
            <li>
              <Link
                href="/privacy-policy"
                className="hover:text-indigo-600 transition"
              >
                Privacy Policy
              </Link>
            </li>
            <li>
              <Link href="/terms" className="hover:text-indigo-600 transition">
                Terms &amp; Conditions
              </Link>
            </li>
            <li>
              <Link
                href="/affiliate-disclosure"
                className="hover:text-indigo-600 transition"
              >
                Affiliate Disclosure
              </Link>
            </li>
            <li>
              <Link
                href={workspaceHref}
                className="hover:text-indigo-600 transition"
              >
                {workspaceLabel}
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-[var(--border-subtle)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-3 text-xs text-[var(--text-muted)]">
          <p>
            © <CopyrightYear /> PixelMart. All rights reserved.
          </p>
          <ScrollTopButton />
        </div>
      </div>
    </footer>
  );
}
