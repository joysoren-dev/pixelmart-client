"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  ShoppingBag,
  Heart,
  Star,
  User,
  PackagePlus,
  DollarSign,
  ShieldCheck,
  Users,
  ClipboardList,
  CreditCard,
  TicketPercent,
  FileText,
  Menu,
  X,
} from "lucide-react";
import { useSession } from "@/lib/auth-client";
import { TableSkeleton } from "@/components/shared/Skeletons";

const buyerNav = [
  { href: "/dashboard/buyer", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/buyer/purchases", label: "Purchases", icon: ShoppingBag },
  { href: "/dashboard/buyer/wishlist", label: "Wishlist", icon: Heart },
  { href: "/dashboard/buyer/reviews", label: "My Reviews", icon: Star },
  { href: "/dashboard/buyer/profile", label: "Profile", icon: User },
];

const sellerNav = [
  {
    href: "/dashboard/seller",
    label: "Seller Overview",
    icon: LayoutDashboard,
  },
  {
    href: "/dashboard/seller/products",
    label: "My Products",
    icon: ShoppingBag,
  },
  {
    href: "/dashboard/seller/products/add",
    label: "Add Product",
    icon: PackagePlus,
  },
  { href: "/dashboard/seller/sales", label: "Sales", icon: DollarSign },
  { href: "/dashboard/seller/earnings", label: "Earnings", icon: CreditCard },
  { href: "/dashboard/seller/reviews", label: "Reviews", icon: Star },
  {
    href: "/dashboard/seller/verification",
    label: "Verification",
    icon: ShieldCheck,
  },
  { href: "/dashboard/seller/profile", label: "Seller Profile", icon: User },
];

const adminNav = [
  { href: "/dashboard/admin", label: "Admin Overview", icon: LayoutDashboard },
  { href: "/dashboard/admin/users", label: "Users", icon: Users },
  { href: "/dashboard/admin/sellers", label: "Sellers", icon: ShieldCheck },
  { href: "/dashboard/admin/products", label: "Products", icon: ShoppingBag },
  { href: "/dashboard/admin/blog", label: "Blog & Reviews", icon: FileText },
  { href: "/dashboard/admin/orders", label: "Orders", icon: ClipboardList },
  { href: "/dashboard/admin/payments", label: "Payments", icon: CreditCard },
  { href: "/dashboard/admin/coupons", label: "Coupons", icon: TicketPercent },
  { href: "/dashboard/admin/reviews", label: "Reviews", icon: Star },
];

function getDefaultRouteForRole(role: string) {
  if (role === "admin") return "/dashboard/admin";
  if (role === "seller") return "/dashboard/seller";
  return "/dashboard/buyer";
}

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const role =
    (session?.user as { role?: string } | undefined)?.role || "buyer";

  const isAdminRoute = pathname.startsWith("/dashboard/admin");
  const isSellerRoute = pathname.startsWith("/dashboard/seller");

  const isAuthorized =
    Boolean(session?.user) &&
    (!isAdminRoute || role === "admin") &&
    (!isSellerRoute || role === "seller" || role === "admin");

  useEffect(() => {
    if (isPending) return;
    if (!session?.user) {
      router.replace(`/login?callbackUrl=${encodeURIComponent(pathname)}`);
      return;
    }
    if (!isAuthorized) {
      router.replace(getDefaultRouteForRole(role));
    }
  }, [isPending, session?.user, isAuthorized, role, pathname, router]);

  const navItems =
    role === "admin" ? adminNav : role === "seller" ? sellerNav : buyerNav;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex items-center justify-between gap-3 mb-6 lg:hidden">
        <div>
          <p className="text-xs uppercase tracking-wider text-indigo-600 dark:text-indigo-400 font-semibold">
            {role} workspace
          </p>
          <h1 className="text-lg font-bold">Dashboard</h1>
        </div>
        <button
          type="button"
          onClick={() => setDrawerOpen((p) => !p)}
          aria-expanded={drawerOpen}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-sm font-medium cursor-pointer"
        >
          {drawerOpen ? (
            <X className="w-4 h-4" />
          ) : (
            <Menu className="w-4 h-4" />
          )}
          Menu
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <aside
          className={`${
            drawerOpen ? "block" : "hidden"
          } lg:block lg:col-span-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 space-y-1 lg:sticky lg:top-24`}
        >
          <div className="px-3 py-2 mb-1 border-b border-[var(--border-subtle)]">
            <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              {role} portal
            </p>
            {isPending ? (
              <div className="h-4 w-28 mt-1 rounded bg-[var(--bg-tint)] animate-pulse" />
            ) : (
              <p className="text-sm font-semibold truncate">
                {session?.user?.name || "Member"}
              </p>
            )}
          </div>

          {navItems.map((item) => {
            const Icon = item.icon;
            const active =
              pathname === item.href ||
              (item.href !== "/dashboard/admin" &&
                pathname.startsWith(`${item.href}/`));
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setDrawerOpen(false)}
                className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium transition ${
                  active
                    ? "bg-indigo-600 text-white shadow-xs"
                    : "text-[var(--text-muted)] hover:bg-[var(--bg-tint)] hover:text-[var(--text-primary)]"
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </aside>

        <section className="lg:col-span-9 min-w-0 space-y-6">
          {isPending || !isAuthorized ? (
            <TableSkeleton rows={4} cols={4} />
          ) : (
            children
          )}
        </section>
      </div>
    </div>
  );
}
