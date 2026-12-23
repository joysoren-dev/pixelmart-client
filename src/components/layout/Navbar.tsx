"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  Menu,
  X,
  ShoppingBag,
  LayoutDashboard,
  LogOut,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import { useSession, signOut } from "@/lib/auth-client";

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/explore", label: "Explore" },
  { href: "/become-a-seller", label: "Become a Seller" },
  { href: "/about", label: "About" },
];

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  async function handleLogout() {
    if (loggingOut) return;
    setLoggingOut(true);
    const toastId = toast.loading("Signing out...", { id: "auth-logout" });
    try {
      await signOut();
      toast.success("Logged out successfully.", { id: "auth-logout" });
      router.push("/login");
      router.refresh();
    } catch {
      toast.error("Failed to log out.", { id: "auth-logout" });
    } finally {
      setLoggingOut(false);
    }
  }

  return (
    <motion.header
      initial={{ y: -16, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      className={`sticky top-0 z-50 w-full transition-all duration-300 ${
        scrolled
          ? "bg-slate-950/85 backdrop-blur-xl border-b border-slate-800/80 shadow-lg shadow-black/20"
          : "bg-slate-950/65 backdrop-blur-md border-b border-slate-900"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2 group shrink-0">
          <span className="h-9 w-9 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-md shadow-blue-600/25 group-hover:scale-105 transition-transform">
            <Sparkles className="w-4 h-4 text-white" />
          </span>
          <span className="text-xl font-bold tracking-tight text-white">
            Pixel<span className="text-blue-400">Mart</span>
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-1">
          {navLinks.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative px-3.5 py-2 rounded-lg text-sm font-medium transition-colors ${
                  active ? "text-white" : "text-slate-300 hover:text-white"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="navbar-active-pill"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    className="absolute inset-0 rounded-lg bg-white/10 border border-white/10 -z-10"
                  />
                )}
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden md:flex items-center gap-2.5">
          <Link
            href="/checkout"
            aria-label="Checkout cart"
            className="p-2.5 rounded-xl border border-slate-800 bg-slate-900/70 text-slate-200 hover:border-blue-500/60 hover:text-white transition"
          >
            <ShoppingBag className="w-4 h-4" />
          </Link>

          {isPending ? (
            <div className="h-9 w-24 rounded-xl bg-slate-800/80 animate-pulse" />
          ) : session ? (
            <>
              <Link
                href="/dashboard/buyer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-700 bg-slate-900 text-sm font-medium text-slate-100 hover:border-blue-500/60 transition"
              >
                <LayoutDashboard className="w-4 h-4 text-blue-400" />
                <span className="max-w-[120px] truncate">
                  {session.user.name || session.user.email}
                </span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                disabled={loggingOut}
                aria-busy={loggingOut}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 disabled:opacity-60 text-sm font-medium text-white transition cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                {loggingOut ? "Exiting..." : "Logout"}
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="px-4 py-2 rounded-xl border border-slate-700 text-sm font-medium text-slate-200 hover:border-slate-500 hover:text-white transition"
              >
                Login
              </Link>
              <Link
                href="/register"
                className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-sm font-medium text-white shadow-md shadow-blue-600/25 transition"
              >
                Sign Up
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-label="Toggle navigation menu"
          className="md:hidden p-2 rounded-xl border border-slate-800 bg-slate-900 text-slate-200 hover:text-white transition"
        >
          {mobileOpen ? (
            <X className="w-5 h-5" />
          ) : (
            <Menu className="w-5 h-5" />
          )}
        </button>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.24, ease: "easeInOut" }}
            className="md:hidden overflow-hidden border-t border-slate-800/80 bg-slate-950/95 backdrop-blur-xl"
          >
            <div className="px-4 py-4 space-y-2">
              {navLinks.map((item) => {
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`block px-3.5 py-2.5 rounded-xl text-sm font-medium transition ${
                      active
                        ? "bg-blue-600/20 text-blue-300 border border-blue-500/30"
                        : "text-slate-300 hover:bg-slate-900 hover:text-white"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}

              <div className="pt-3 border-t border-slate-800 flex flex-col gap-2">
                <Link
                  href="/checkout"
                  className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-800 bg-slate-900 text-sm font-medium text-slate-200"
                >
                  <ShoppingBag className="w-4 h-4" />
                  Checkout
                </Link>

                {session ? (
                  <>
                    <Link
                      href="/dashboard/buyer"
                      className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm font-medium text-white"
                    >
                      <LayoutDashboard className="w-4 h-4 text-blue-400" />
                      Dashboard ({session.user.name || "Account"})
                    </Link>
                    <button
                      type="button"
                      onClick={handleLogout}
                      disabled={loggingOut}
                      className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-rose-600 text-sm font-medium text-white"
                    >
                      <LogOut className="w-4 h-4" />
                      {loggingOut ? "Signing out..." : "Logout"}
                    </button>
                  </>
                ) : (
                  <div className="grid grid-cols-2 gap-2">
                    <Link
                      href="/login"
                      className="text-center px-4 py-2.5 rounded-xl border border-slate-700 text-sm font-medium text-slate-200"
                    >
                      Login
                    </Link>
                    <Link
                      href="/register"
                      className="text-center px-4 py-2.5 rounded-xl bg-blue-600 text-sm font-medium text-white"
                    >
                      Sign Up
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
