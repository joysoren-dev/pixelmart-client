"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion, useScroll, useSpring } from "framer-motion";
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
import { useApp } from "@/components/providers/AppProviders";
import ThemeToggle from "@/components/shared/ThemeToggle";

const links = [
  { href: "/", label: "Home" },
  { href: "/explore", label: "Explore" },
  { href: "/blog", label: "Blog" },
  { href: "/become-a-seller", label: "Become a Seller" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const { cartCount } = useApp();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [iconMissing, setIconMissing] = useState(false);

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 260, damping: 32 });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const role = (session?.user as { role?: string } | undefined)?.role;
  const dashboardHref =
    role === "admin"
      ? "/dashboard/admin"
      : role === "seller"
        ? "/dashboard/seller"
        : "/dashboard/buyer";

  async function handleLogout() {
    if (loggingOut) return;
    setLoggingOut(true);
    setMobileOpen(false);
    toast.loading("Signing out...", { id: "auth-logout" });
    try {
      await signOut();
      toast.success("Signed out cleanly.", { id: "auth-logout" });
      router.push("/login");
      router.refresh();
    } catch {
      toast.error("Could not sign out.", { id: "auth-logout" });
    } finally {
      setLoggingOut(false);
    }
  }

  return (
    <header
      className={`sticky top-0 z-50 w-full transition-all duration-300 border-b border-[var(--border-subtle)] ${
        scrolled
          ? "bg-[var(--bg-surface)]/85 backdrop-blur-xl shadow-sm"
          : "bg-[var(--bg-surface)]/75 backdrop-blur-md"
      }`}
    >
      <motion.div
        style={{ scaleX }}
        className="h-[3px] w-full origin-left bg-gradient-to-r from-indigo-600 via-cyan-500 to-rose-500"
      />

      <div
        className={`max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-between gap-3 transition-all ${
          scrolled ? "h-15" : "h-17"
        }`}
      >
        <Link href="/" className="flex items-center gap-2.5 shrink-0">
          <span className="h-9 w-9 sm:h-10 sm:w-10 rounded-xl border border-[var(--border-subtle)] bg-white p-1 flex items-center justify-center shadow-sm dark:brightness-110">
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
          <span className="text-lg sm:text-xl font-bold tracking-tight text-[var(--text-primary)] leading-none">
            Pixel
            <span className="text-indigo-600 dark:text-indigo-400">Mart</span>
          </span>
        </Link>

        <nav className="hidden lg:flex items-center gap-1">
          {links.map((item) => {
            const active =
              pathname === item.href ||
              (item.href === "/blog" && pathname.startsWith("/blog"));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative px-3.5 py-2 rounded-xl text-sm font-medium transition ${
                  active
                    ? "text-indigo-700 dark:text-indigo-300"
                    : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="nav-pill"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    className="absolute inset-0 rounded-xl bg-[var(--bg-tint)] border border-indigo-500/20 -z-10"
                  />
                )}
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden lg:flex items-center gap-2.5">
          <Link
            href="/#ai-finder"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-cyan-500/30 bg-cyan-500/10 text-xs font-semibold text-cyan-700 dark:text-cyan-300 hover:bg-cyan-500/20 transition"
          >
            <Sparkles className="w-3.5 h-3.5" />
            AI Finder
          </Link>

          <ThemeToggle />

          <Link
            href="/checkout"
            aria-label="Checkout cart"
            className="relative p-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-indigo-500/50 transition"
          >
            <ShoppingBag className="w-4 h-4" />
            <AnimatePresence mode="popLayout">
              {cartCount > 0 && (
                <motion.span
                  key={cartCount}
                  initial={{ scale: 0.5, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.5, opacity: 0 }}
                  className="absolute -top-1.5 -right-1.5 min-w-5 h-5 px-1 rounded-full bg-rose-600 text-white text-[11px] font-semibold flex items-center justify-center"
                >
                  {cartCount}
                </motion.span>
              )}
            </AnimatePresence>
          </Link>

          {isPending ? (
            <div className="h-9 w-24 rounded-xl bg-[var(--bg-tint)] animate-pulse" />
          ) : session ? (
            <>
              <Link
                href={dashboardHref}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-tint)] text-sm font-medium text-[var(--text-primary)] hover:border-indigo-500/50 transition"
              >
                <LayoutDashboard className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                <span className="max-w-[120px] truncate">
                  {session.user.name || session.user.email}
                </span>
              </Link>
              <motion.button
                type="button"
                whileTap={{ scale: 0.96 }}
                onClick={handleLogout}
                disabled={loggingOut}
                aria-busy={loggingOut}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-sm font-medium text-white disabled:opacity-60 cursor-pointer transition"
              >
                <LogOut className="w-4 h-4" />
                {loggingOut ? "Exiting..." : "Logout"}
              </motion.button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="px-4 py-2 rounded-xl border border-[var(--border-subtle)] text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-tint)] transition"
              >
                Login
              </Link>
              <Link
                href="/register"
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-sm font-medium text-white shadow-sm transition"
              >
                Sign Up
              </Link>
            </>
          )}
        </div>

        <div className="flex lg:hidden items-center gap-2">
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setMobileOpen((p) => !p)}
            aria-expanded={mobileOpen}
            aria-label="Toggle menu"
            className="p-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)]"
          >
            {mobileOpen ? (
              <X className="w-5 h-5" />
            ) : (
              <Menu className="w-5 h-5" />
            )}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="lg:hidden overflow-hidden border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]"
          >
            <div className="px-4 py-4 space-y-1.5">
              {links.map((item) => {
                const active =
                  pathname === item.href ||
                  (item.href === "/blog" && pathname.startsWith("/blog"));
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={`block px-3.5 py-2.5 rounded-xl text-sm font-medium ${
                      active
                        ? "bg-[var(--bg-tint)] text-indigo-700 dark:text-indigo-300"
                        : "text-[var(--text-muted)] hover:bg-[var(--bg-tint)]"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
              <Link
                href="/#ai-finder"
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-sm font-medium text-cyan-700 dark:text-cyan-300 hover:bg-cyan-500/10"
              >
                <Sparkles className="w-4 h-4" />
                AI Finder
              </Link>
              <div className="pt-3 border-t border-[var(--border-subtle)] flex flex-col gap-2">
                <Link
                  href="/checkout"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-[var(--border-subtle)] text-sm font-medium"
                >
                  <ShoppingBag className="w-4 h-4" />
                  Checkout ({cartCount})
                </Link>
                {session ? (
                  <>
                    <Link
                      href={dashboardHref}
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--bg-tint)] text-sm font-medium"
                    >
                      <LayoutDashboard className="w-4 h-4" />
                      Dashboard
                    </Link>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="px-4 py-2.5 rounded-xl bg-rose-600 text-sm font-medium text-white"
                    >
                      Logout
                    </button>
                  </>
                ) : (
                  <div className="grid grid-cols-2 gap-2">
                    <Link
                      href="/login"
                      onClick={() => setMobileOpen(false)}
                      className="text-center px-4 py-2.5 rounded-xl border border-[var(--border-subtle)] text-sm font-medium"
                    >
                      Login
                    </Link>
                    <Link
                      href="/register"
                      onClick={() => setMobileOpen(false)}
                      className="text-center px-4 py-2.5 rounded-xl bg-indigo-600 text-sm font-medium text-white"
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
    </header>
  );
}
