"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import SearchBar from "@/components/shared/SearchBar";
import ProductCard from "@/components/shared/ProductCard";
import Pagination from "@/components/shared/Pagination";
import EmptyState from "@/components/shared/EmptyState";
import { SkeletonGrid } from "@/components/shared/Skeletons";
import { apiFetch, type ProductItem } from "@/lib/api";

const CATEGORIES = [
  "All",
  "AI Tools",
  "Marketing & SEO",
  "Design & Media",
  "Productivity",
  "Developer Tools",
  "WordPress & Web",
  "UI Kits",
  "Templates",
  "Accessories",
];

const PRODUCT_TYPES = [
  { value: "all", label: "All Listings" },
  { value: "native", label: "Direct Buy (Stripe)" },
  { value: "affiliate", label: "Affiliate Deals" },
];

const SORT_OPTIONS = [
  { value: "newest", label: "Newest" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
  { value: "popular", label: "Most Popular" },
];

function extractProducts(payload: unknown): {
  items: ProductItem[];
  totalPagesFromApi?: number;
} {
  if (Array.isArray(payload)) {
    return { items: payload };
  }
  if (payload && typeof payload === "object") {
    const obj = payload as Record<string, unknown>;
    const nested =
      obj.data && typeof obj.data === "object"
        ? (obj.data as Record<string, unknown>)
        : obj;

    const rawList =
      (Array.isArray(nested.products) && nested.products) ||
      (Array.isArray(nested.items) && nested.items) ||
      (Array.isArray(obj.products) && obj.products) ||
      [];

    const totalPagesFromApi =
      typeof nested.totalPages === "number"
        ? nested.totalPages
        : typeof obj.totalPages === "number"
          ? obj.totalPages
          : undefined;

    return { items: rawList as ProductItem[], totalPagesFromApi };
  }
  return { items: [] };
}

function ExploreContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const urlSearch = searchParams.get("search") || "";
  const urlCategory = searchParams.get("category") || "All";
  const urlType = searchParams.get("type") || "all";
  const urlSort = searchParams.get("sort") || "newest";

  const [category, setCategory] = useState(urlCategory);
  const [productType, setProductType] = useState(urlType);
  const [sort, setSort] = useState(urlSort);
  const [page, setPage] = useState(1);
  const pageSize = 6;

  const [products, setProducts] = useState<ProductItem[]>([]);
  const [apiTotalPages, setApiTotalPages] = useState<number | undefined>();
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    setCategory(urlCategory);
    setProductType(urlType);
    setSort(urlSort);
    setPage(1);
  }, [urlCategory, urlType, urlSort, urlSearch]);

  useEffect(() => {
    let active = true;

    async function load() {
      setLoading(true);
      setErrorMsg(null);
      try {
        const params = new URLSearchParams();
        params.set("status", "approved");
        params.set("page", "1");
        params.set("limit", "50");
        if (urlSearch) params.set("search", urlSearch);
        if (category !== "All") params.set("category", category);
        if (sort) params.set("sort", sort);

        const data = await apiFetch<unknown>(
          `/api/products?${params.toString()}`,
        );
        if (!active) return;

        const { items, totalPagesFromApi } = extractProducts(data);
        setProducts(items);
        setApiTotalPages(totalPagesFromApi);
      } catch {
        if (!active) return;
        setProducts([]);
        setApiTotalPages(undefined);
        setErrorMsg(
          "Could not load products from server. Please check if backend is running.",
        );
      } finally {
        if (active) setLoading(false);
      }
    }

    load();
    return () => {
      active = false;
    };
  }, [urlSearch, category, sort]);

  function syncUrl(next: { category?: string; type?: string; sort?: string }) {
    const params = new URLSearchParams(searchParams.toString());
    const nextCategory = next.category ?? category;
    const nextType = next.type ?? productType;
    const nextSort = next.sort ?? sort;

    if (nextCategory === "All") params.delete("category");
    else params.set("category", nextCategory);

    if (nextType === "all") params.delete("type");
    else params.set("type", nextType);

    if (nextSort === "newest") params.delete("sort");
    else params.set("sort", nextSort);

    const query = params.toString();
    router.replace(query ? `/explore?${query}` : "/explore");
  }

  const filteredProducts = useMemo(() => {
    let list = [...products];

    if (productType !== "all") {
      list = list.filter((item) => {
        const rawType = (item as unknown as Record<string, unknown>)
          .productType;
        const normalized = rawType === "affiliate" ? "affiliate" : "native";
        return normalized === productType;
      });
    }

    if (category !== "All") {
      const target = category.toLowerCase();
      list = list.filter((item) => {
        const anyItem = item as unknown as Record<string, unknown>;
        const cat = String(
          anyItem.categoryName || anyItem.category || "",
        ).toLowerCase();
        return cat === target || cat.includes(target);
      });
    }

    if (sort === "price-asc") {
      list.sort(
        (a, b) =>
          Number(a.discountPrice ?? a.price ?? 0) -
          Number(b.discountPrice ?? b.price ?? 0),
      );
    } else if (sort === "price-desc") {
      list.sort(
        (a, b) =>
          Number(b.discountPrice ?? b.price ?? 0) -
          Number(a.discountPrice ?? a.price ?? 0),
      );
    } else if (sort === "popular") {
      list.sort((a, b) => {
        const aSales = Number(
          (a as unknown as Record<string, unknown>).totalSales ?? 0,
        );
        const bSales = Number(
          (b as unknown as Record<string, unknown>).totalSales ?? 0,
        );
        return bSales - aSales;
      });
    }

    // Keep native (original) products always before affiliate deals
    list.sort((a, b) => {
      const aType = (a as unknown as Record<string, unknown>).productType;
      const bType = (b as unknown as Record<string, unknown>).productType;
      const aRank = aType === "affiliate" ? 1 : 0;
      const bRank = bType === "affiliate" ? 1 : 0;
      return aRank - bRank;
    });

    return list;
  }, [products, productType, category, sort]);

  const totalPages = useMemo(() => {
    if (filteredProducts.length <= pageSize && apiTotalPages === 1) {
      return 1;
    }
    return Math.max(1, Math.ceil(filteredProducts.length / pageSize));
  }, [filteredProducts.length, pageSize, apiTotalPages]);

  const pagedProducts = useMemo(() => {
    const start = (page - 1) * pageSize;
    return filteredProducts.slice(start, start + pageSize);
  }, [filteredProducts, page, pageSize]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-8 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1">
            <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              Marketplace Catalog
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold">
              Explore Digital Assets & Deals
            </h1>
          </div>
          <span className="text-xs text-[var(--text-muted)]">
            {filteredProducts.length} real items
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
          {PRODUCT_TYPES.map((t) => (
            <button
              key={t.value}
              type="button"
              onClick={() => {
                setProductType(t.value);
                setPage(1);
                syncUrl({ type: t.value });
              }}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-medium cursor-pointer transition ${
                productType === t.value
                  ? "bg-emerald-600 text-white"
                  : "border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <SearchBar initialValue={urlSearch} />

          <select
            value={sort}
            onChange={(e) => {
              const nextSort = e.target.value;
              setSort(nextSort);
              setPage(1);
              syncUrl({ sort: nextSort });
            }}
            aria-label="Sort products"
            className="h-11 px-3.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm focus:outline-none focus:border-indigo-500"
          >
            {SORT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => {
                setCategory(cat);
                setPage(1);
                syncUrl({ category: cat });
              }}
              className={`px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-medium cursor-pointer transition ${
                category === cat
                  ? "bg-indigo-600 text-white shadow-xs"
                  : "border border-[var(--border-subtle)] bg-[var(--bg-tint)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <SkeletonGrid count={6} />
      ) : errorMsg ? (
        <EmptyState title="Unable to load products" description={errorMsg} />
      ) : pagedProducts.length === 0 ? (
        <EmptyState
          title="No products found"
          description="Try switching category or product type filter."
        />
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {pagedProducts.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
          <Pagination
            page={page}
            totalPages={totalPages}
            onPageChange={setPage}
          />
        </>
      )}
    </div>
  );
}

export default function ExplorePage() {
  return (
    <Suspense fallback={<SkeletonGrid count={6} />}>
      <ExploreContent />
    </Suspense>
  );
}
