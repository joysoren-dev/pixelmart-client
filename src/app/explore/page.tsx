"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { RotateCcw, SlidersHorizontal } from "lucide-react";
import SearchBar from "@/components/shared/SearchBar";
import ProductCard from "@/components/shared/ProductCard";
import Pagination from "@/components/shared/Pagination";
import EmptyState from "@/components/shared/EmptyState";
import { SkeletonGrid } from "@/components/shared/Skeletons";
import { apiFetch, type ProductItem } from "@/lib/api";

const CATEGORIES = [
  "All",
  "UI Kits",
  "Templates",
  "Packaging",
  "Icons",
  "Prompts",
];

const FILE_TYPES = ["All", "FIG", "ZIP", "PDF", "PSD", "JSON"];

const SORT_OPTIONS = [
  { value: "newest", label: "Recently Added" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
  { value: "popular", label: "Best Selling" },
];

const DEMO_PRODUCTS: ProductItem[] = [
  {
    _id: "demo-1",
    name: "SaaS Dashboard UI Kit v4",
    shortDescription: "Production Figma components and dark/light tokens.",
    categoryId: "ui-kits",
    price: 49,
    discountPrice: 29,
    averageRating: 4.9,
    totalSales: 310,
    fileType: "FIG",
    sellerName: "Studio Kumo",
    thumbnail: "",
  },
  {
    _id: "demo-2",
    name: "Next.js Commerce Starter",
    shortDescription: "App Router storefront template with checkout flow.",
    categoryId: "templates",
    price: 79,
    discountPrice: 54,
    averageRating: 4.8,
    totalSales: 245,
    fileType: "ZIP",
    sellerName: "DevForge",
    thumbnail: "",
  },
  {
    _id: "demo-3",
    name: "FMCG Pouch & Box Mockups",
    shortDescription: "High-resolution packaging scenes for print previews.",
    categoryId: "packaging",
    price: 35,
    averageRating: 4.7,
    totalSales: 180,
    fileType: "PSD",
    sellerName: "Pulak Print Lab",
    thumbnail: "",
  },
  {
    _id: "demo-4",
    name: "Stroke Line Icons (1,200+)",
    shortDescription: "Consistent vector icon set for web and mobile.",
    categoryId: "icons",
    price: 24,
    averageRating: 4.6,
    totalSales: 140,
    fileType: "FIG",
    sellerName: "GridCraft",
    thumbnail: "",
  },
  {
    _id: "demo-5",
    name: "Product Copy & SEO Prompt Pack",
    shortDescription: "Structured prompts for listings and landing pages.",
    categoryId: "prompts",
    price: 19,
    averageRating: 4.5,
    totalSales: 95,
    fileType: "PDF",
    sellerName: "PromptWorks",
    thumbnail: "",
  },
  {
    _id: "demo-6",
    name: "Design Tokens JSON Bundle",
    shortDescription: "Multi-brand spacing, color, and typography tokens.",
    categoryId: "ui-kits",
    price: 39,
    discountPrice: 25,
    averageRating: 4.8,
    totalSales: 162,
    fileType: "JSON",
    sellerName: "TokenLab",
    thumbnail: "",
  },
] as unknown as ProductItem[];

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
  const urlSort = searchParams.get("sort") || "newest";
  const urlFileType = searchParams.get("fileType") || "All";
  const urlMinPrice = searchParams.get("minPrice") || "";
  const urlMaxPrice = searchParams.get("maxPrice") || "";
  const urlMinRating = searchParams.get("minRating") || "0";

  const [category, setCategory] = useState(urlCategory);
  const [sort, setSort] = useState(urlSort);
  const [fileType, setFileType] = useState(urlFileType);
  const [minPrice, setMinPrice] = useState(urlMinPrice);
  const [maxPrice, setMaxPrice] = useState(urlMaxPrice);
  const [minRating, setMinRating] = useState(urlMinRating);
  const [page, setPage] = useState(1);
  const pageSize = 6;

  const [products, setProducts] = useState<ProductItem[]>([]);
  const [apiTotalPages, setApiTotalPages] = useState<number | undefined>();
  const [usingDemoData, setUsingDemoData] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setCategory(urlCategory);
    setSort(urlSort);
    setFileType(urlFileType);
    setMinPrice(urlMinPrice);
    setMaxPrice(urlMaxPrice);
    setMinRating(urlMinRating);
    setPage(1);
  }, [
    urlCategory,
    urlSort,
    urlFileType,
    urlMinPrice,
    urlMaxPrice,
    urlMinRating,
    urlSearch,
  ]);

  useEffect(() => {
    let active = true;

    async function load() {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        params.set("status", "approved");
        params.set("page", String(page));
        params.set("limit", String(pageSize));
        if (urlSearch) params.set("search", urlSearch);
        if (category !== "All") params.set("category", category);
        if (fileType !== "All") params.set("fileType", fileType);
        if (minPrice) params.set("minPrice", minPrice);
        if (maxPrice) params.set("maxPrice", maxPrice);
        if (Number(minRating) > 0) params.set("minRating", minRating);
        if (sort) params.set("sort", sort);

        const data = await apiFetch<unknown>(
          `/api/products?${params.toString()}`,
        );
        if (!active) return;

        const { items, totalPagesFromApi } = extractProducts(data);
        if (items.length > 0) {
          setProducts(items);
          setApiTotalPages(totalPagesFromApi);
          setUsingDemoData(false);
        } else {
          setProducts(DEMO_PRODUCTS);
          setApiTotalPages(undefined);
          setUsingDemoData(true);
        }
      } catch {
        if (!active) return;
        setProducts(DEMO_PRODUCTS);
        setApiTotalPages(undefined);
        setUsingDemoData(true);
      } finally {
        if (active) setLoading(false);
      }
    }

    load();
    return () => {
      active = false;
    };
  }, [
    urlSearch,
    category,
    fileType,
    minPrice,
    maxPrice,
    minRating,
    sort,
    page,
  ]);

  function syncUrl(next: {
    category?: string;
    sort?: string;
    fileType?: string;
    minPrice?: string;
    maxPrice?: string;
    minRating?: string;
  }) {
    const params = new URLSearchParams(searchParams.toString());
    const nextCategory = next.category ?? category;
    const nextSort = next.sort ?? sort;
    const nextFileType = next.fileType ?? fileType;
    const nextMinPrice = next.minPrice ?? minPrice;
    const nextMaxPrice = next.maxPrice ?? maxPrice;
    const nextMinRating = next.minRating ?? minRating;

    if (nextCategory === "All") params.delete("category");
    else params.set("category", nextCategory);

    if (nextSort === "newest") params.delete("sort");
    else params.set("sort", nextSort);

    if (nextFileType === "All") params.delete("fileType");
    else params.set("fileType", nextFileType);

    if (!nextMinPrice) params.delete("minPrice");
    else params.set("minPrice", nextMinPrice);

    if (!nextMaxPrice) params.delete("maxPrice");
    else params.set("maxPrice", nextMaxPrice);

    if (Number(nextMinRating) <= 0) params.delete("minRating");
    else params.set("minRating", nextMinRating);

    const query = params.toString();
    router.replace(query ? `/explore?${query}` : "/explore");
  }

  function resetFilters() {
    setCategory("All");
    setSort("newest");
    setFileType("All");
    setMinPrice("");
    setMaxPrice("");
    setMinRating("0");
    setPage(1);
    router.replace("/explore");
  }

  const filteredProducts = useMemo(() => {
    let list = [...products];

    if (urlSearch.trim()) {
      const q = urlSearch.trim().toLowerCase();
      list = list.filter((item) => {
        const anyItem = item as unknown as Record<string, unknown>;
        const title = String(anyItem.title || anyItem.name || "").toLowerCase();
        const desc = String(anyItem.description || "").toLowerCase();
        const cat = String(anyItem.category || "").toLowerCase();
        const tags = Array.isArray(anyItem.tags)
          ? anyItem.tags.join(" ").toLowerCase()
          : "";
        return (
          title.includes(q) ||
          desc.includes(q) ||
          cat.includes(q) ||
          tags.includes(q)
        );
      });
    }

    if (category !== "All") {
      list = list.filter(
        (item) =>
          String((item as unknown as Record<string, unknown>).category || item.categoryId || "").toLowerCase().includes(category.toLowerCase()),
      );
    }

    if (fileType !== "All") {
      list = list.filter(
        (item) =>
          String(
            (item as unknown as Record<string, unknown>).fileType || "",
          ).toUpperCase() === fileType,
      );
    }

    const minP = minPrice ? Number(minPrice) : null;
    const maxP = maxPrice ? Number(maxPrice) : null;
    if (minP !== null && !Number.isNaN(minP)) {
      list = list.filter(
        (item) => Number(item.discountPrice ?? item.price ?? 0) >= minP,
      );
    }
    if (maxP !== null && !Number.isNaN(maxP)) {
      list = list.filter(
        (item) => Number(item.discountPrice ?? item.price ?? 0) <= maxP,
      );
    }

    const minR = Number(minRating);
    if (minR > 0) {
      list = list.filter((item) => Number((item as unknown as Record<string, unknown>).averageRating ?? (item as unknown as Record<string, unknown>).rating ?? 0) >= minR);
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
      list.sort(
        (a, b) =>
          Number((b as unknown as Record<string, unknown>).totalSales ?? 0) -
          Number((a as unknown as Record<string, unknown>).totalSales ?? 0),
      );
    }

    return list;
  }, [
    products,
    urlSearch,
    category,
    fileType,
    minPrice,
    maxPrice,
    minRating,
    sort,
  ]);

  const totalPages = useMemo(() => {
    if (!usingDemoData && apiTotalPages && apiTotalPages > 0) {
      return apiTotalPages;
    }
    return Math.max(1, Math.ceil(filteredProducts.length / pageSize));
  }, [usingDemoData, apiTotalPages, filteredProducts.length]);

  const pagedProducts = useMemo(() => {
    if (!usingDemoData && apiTotalPages && products.length <= pageSize) {
      return filteredProducts;
    }
    const start = (page - 1) * pageSize;
    return filteredProducts.slice(start, start + pageSize);
  }, [usingDemoData, apiTotalPages, products.length, filteredProducts, page]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-8 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div className="space-y-1">
            <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              Marketplace Catalog
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold">
              Explore Digital Assets
            </h1>
          </div>
          {usingDemoData && (
            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-amber-500/15 text-amber-600 dark:text-amber-300 border border-amber-500/30 w-fit">
              Showing sample catalog (no approved DB items yet)
            </span>
          )}
        </div>

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <SearchBar initialValue={urlSearch} />
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <SlidersHorizontal className="w-4 h-4 text-[var(--text-muted)]" />
            <select
              value={sort}
              onChange={(e) => {
                const nextSort = e.target.value;
                setSort(nextSort);
                setPage(1);
                syncUrl({ sort: nextSort });
              }}
              className="h-11 px-3.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-sm focus:outline-none focus:border-indigo-500"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>

            <select
              value={fileType}
              onChange={(e) => {
                const nextType = e.target.value;
                setFileType(nextType);
                setPage(1);
                syncUrl({ fileType: nextType });
              }}
              className="h-11 px-3.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-sm focus:outline-none focus:border-indigo-500"
            >
              {FILE_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type === "All" ? "All File Types" : type}
                </option>
              ))}
            </select>

            <select
              value={minRating}
              onChange={(e) => {
                const nextRating = e.target.value;
                setMinRating(nextRating);
                setPage(1);
                syncUrl({ minRating: nextRating });
              }}
              className="h-11 px-3.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-sm focus:outline-none focus:border-indigo-500"
            >
              <option value="0">Any Rating</option>
              <option value="4.5">4.5+ Stars</option>
              <option value="4">4.0+ Stars</option>
              <option value="3.5">3.5+ Stars</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-xl">
          <input
            type="number"
            min={0}
            value={minPrice}
            onChange={(e) => {
              const v = e.target.value;
              setMinPrice(v);
              setPage(1);
              syncUrl({ minPrice: v });
            }}
            placeholder="Min price ($)"
            className="h-10 px-3.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm focus:outline-none focus:border-indigo-500"
          />
          <input
            type="number"
            min={0}
            value={maxPrice}
            onChange={(e) => {
              const v = e.target.value;
              setMaxPrice(v);
              setPage(1);
              syncUrl({ maxPrice: v });
            }}
            placeholder="Max price ($)"
            className="h-10 px-3.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm focus:outline-none focus:border-indigo-500"
          />
          <button
            type="button"
            onClick={resetFilters}
            className="h-10 px-3.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-tint)] text-sm font-medium inline-flex items-center justify-center gap-1.5 hover:text-[var(--text-primary)] cursor-pointer transition"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Filters
          </button>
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
      ) : pagedProducts.length === 0 ? (
        <EmptyState
          title="No assets found"
          description="Try clearing your search query or switching to another category."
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
