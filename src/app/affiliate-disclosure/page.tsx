import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Affiliate Disclosure | PixelMart",
  description:
    "Affiliate disclosure for PixelMart detailing participation in affiliate programs including Amazon Associates and AppSumo.",
};

export default function AffiliateDisclosurePage() {
  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-14 sm:px-6 sm:py-20">
      <div className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900/70 sm:p-10">
        <header className="space-y-2 border-b border-slate-200 pb-5 dark:border-slate-800">
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-slate-50 sm:text-4xl">
            Affiliate Disclosure
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Last updated: December 31, 2026
          </p>
        </header>

        <div className="space-y-4 text-sm leading-7 text-slate-700 dark:text-slate-300 sm:text-base">
          <p>
            PixelMart is a curated collection of digital tools, templates, and
            lifetime software deals for creators and developers.
          </p>

          <p>
            Some links on this website are affiliate links. This means that if
            you click on a link and make a purchase, I may earn a small
            commission — at no extra cost to you. The price you pay stays
            exactly the same.
          </p>

          <p>
            I only list products I believe are genuinely useful for creators and
            developers, and I share honest pros and cons for each one. A
            commission never decides what gets listed here, and it never changes
            my opinion of a product.
          </p>

          <p>
            PixelMart participates in affiliate programs including Amazon
            Associates and AppSumo. As an Amazon Associate, I earn from
            qualifying purchases.
          </p>

          <p>
            If you have any questions about this disclosure, you can reach me
            through the{" "}
            <Link
              href="/contact"
              className="font-semibold text-indigo-600 underline underline-offset-4 hover:text-indigo-500 dark:text-indigo-400"
            >
              contact options on this site
            </Link>
            .
          </p>

          <p className="pt-2 font-medium text-slate-900 dark:text-slate-100">
            Thank you for supporting PixelMart.
          </p>
        </div>
      </div>
    </main>
  );
}
