"use client";

import { useState } from "react";
import Link from "next/link";
import { Mail, Phone, MapPin } from "lucide-react";
import { useSession } from "@/lib/auth-client";
import ScrollTopButton from "./ScrollTopButton";
import CopyrightYear from "./CopyrightYear";

const SOCIAL_LINKS = [
  {
    name: "Pinterest",
    href: "https://www.pinterest.com/pixelmartdeals/",
  },
  {
    name: "Facebook",
    href: "https://www.facebook.com/pixelmartdeals/",
  },
  {
    name: "Instagram",
    href: "https://www.instagram.com/pixelmartdeals/",
  },
  {
    name: "TikTok",
    href: "https://www.tiktok.com/@pixelmartdeals",
  },
  {
    name: "X",
    href: "https://x.com/pixelmartdeals",
  },
  {
    name: "YouTube",
    href: "https://www.youtube.com/@pixelmartdeals",
  },
  {
    name: "Medium",
    href: "https://medium.com/@pixelmartdeals",
  },
] as const;

function SocialLogo({ name }: { name: (typeof SOCIAL_LINKS)[number]["name"] }) {
  switch (name) {
    case "Pinterest":
      return (
        <svg
          viewBox="0 0 24 24"
          className="w-4 h-4 fill-current"
          aria-hidden="true"
        >
          <path d="M12.017 2C6.486 2 2 6.486 2 12.017c0 4.243 2.639 7.868 6.364 9.327-.088-.792-.167-2.008.035-2.873.182-.782 1.174-4.977 1.174-4.977s-.3-.6-.3-1.486c0-1.392.807-2.431 1.811-2.431.854 0 1.267.641 1.267 1.41 0 .859-.547 2.144-.829 3.334-.236.996.499 1.808 1.482 1.808 1.779 0 3.146-1.876 3.146-4.581 0-2.395-1.721-4.07-4.178-4.07-2.845 0-4.515 2.134-4.515 4.34 0 .859.331 1.781.744 2.282a.3.3 0 0 1 .069.287c-.076.316-.246.996-.279 1.135-.044.183-.146.222-.337.134-1.258-.586-2.044-2.425-2.044-3.903 0-3.178 2.309-6.096 6.657-6.096 3.495 0 6.211 2.49 6.211 5.819 0 3.472-2.189 6.266-5.228 6.266-1.021 0-1.981-.531-2.31-1.158l-.628 2.394c-.228.876-.843 1.974-1.255 2.643.945.292 1.947.45 2.987.45 5.531 0 10.017-4.486 10.017-10.017C22.034 6.486 17.548 2 12.017 2Z" />
        </svg>
      );
    case "Facebook":
      return (
        <svg
          viewBox="0 0 24 24"
          className="w-4 h-4 fill-current"
          aria-hidden="true"
        >
          <path d="M13.5 22v-8.2h2.75l.41-3.2H13.5V8.56c0-.93.26-1.56 1.58-1.56h1.69V4.14A22.6 22.6 0 0 0 14.31 4c-2.44 0-4.11 1.49-4.11 4.22v2.38H7.44v3.2H10.2V22h3.3Z" />
        </svg>
      );
    case "Instagram":
      return (
        <svg
          viewBox="0 0 24 24"
          className="w-4 h-4 fill-current"
          aria-hidden="true"
        >
          <path d="M7.8 2h8.4A5.8 5.8 0 0 1 22 7.8v8.4a5.8 5.8 0 0 1-5.8 5.8H7.8A5.8 5.8 0 0 1 2 16.2V7.8A5.8 5.8 0 0 1 7.8 2Zm-.2 2A3.6 3.6 0 0 0 4 7.6v8.8A3.6 3.6 0 0 0 7.6 20h8.8a3.6 3.6 0 0 0 3.6-3.6V7.6A3.6 3.6 0 0 0 16.4 4H7.6Zm9.65 1.5a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5ZM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z" />
        </svg>
      );
    case "TikTok":
      return (
        <svg
          viewBox="0 0 24 24"
          className="w-4 h-4 fill-current"
          aria-hidden="true"
        >
          <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64c.29 0 .58.04.86.13V9.4a6.33 6.33 0 0 0-1-.08A6.34 6.34 0 0 0 3 15.66a6.34 6.34 0 0 0 10.86 4.48 6.3 6.3 0 0 0 1.86-4.48V8.7a8.26 8.26 0 0 0 4.84 1.55V6.81a4.85 4.85 0 0 1-.97-.12Z" />
        </svg>
      );
    case "X":
      return (
        <svg
          viewBox="0 0 24 24"
          className="w-4 h-4 fill-current"
          aria-hidden="true"
        >
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
      );
    case "YouTube":
      return (
        <svg
          viewBox="0 0 24 24"
          className="w-4 h-4 fill-current"
          aria-hidden="true"
        >
          <path d="M21.58 7.19a2.75 2.75 0 0 0-1.94-1.95C17.93 4.78 12 4.78 12 4.78s-5.93 0-7.64.46A2.75 2.75 0 0 0 2.42 7.19 28.9 28.9 0 0 0 2 12a28.9 28.9 0 0 0 .42 4.81 2.75 2.75 0 0 0 1.94 1.95c1.71.46 7.64.46 7.64.46s5.93 0 7.64-.46a2.75 2.75 0 0 0 1.94-1.95A28.9 28.9 0 0 0 22 12a28.9 28.9 0 0 0-.42-4.81ZM10 15.02V8.98L15.2 12 10 15.02Z" />
        </svg>
      );
    case "Medium":
      return (
        <svg
          viewBox="0 0 24 24"
          className="w-4 h-4 fill-current"
          aria-hidden="true"
        >
          <path d="M13.54 12a6.8 6.8 0 0 1-6.77 6.82A6.8 6.8 0 0 1 0 12a6.8 6.8 0 0 1 6.77-6.82A6.8 6.8 0 0 1 13.54 12Zm7.42 0c0 3.54-1.51 6.42-3.38 6.42-1.87 0-3.39-2.88-3.39-6.42s1.52-6.42 3.39-6.42 3.38 2.88 3.38 6.42M24 12c0 3.17-.53 5.75-1.19 5.75-.66 0-1.19-2.58-1.19-5.75s.53-5.75 1.19-5.75C23.47 6.25 24 8.83 24 12Z" />
        </svg>
      );
  }
}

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
          <div className="pt-2">
            <div className="flex flex-wrap items-center gap-2">
              {SOCIAL_LINKS.map((item) => (
                <a
                  key={item.name}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`PixelMart on ${item.name}`}
                  title={item.name}
                  className="inline-flex items-center justify-center w-9 h-9 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-muted)] hover:text-indigo-600 dark:hover:text-indigo-400 hover:border-indigo-500/40 transition"
                >
                  <SocialLogo name={item.name} />
                </a>
              ))}
            </div>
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
              <Link href="/blog" className="hover:text-indigo-600 transition">
                Blog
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
