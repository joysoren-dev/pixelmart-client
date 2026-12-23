"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { RotateCcw, SlidersHorizontal, X } from "lucide-react";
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
  { value: "newest", label: "Newest" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
  { value: "popular", label: "Most Popular" },
];

const DEMO_PRODUCTS = [
  {
    _id: "demo-1",
    name: "Aurora SaaS UI Kit v4",
    shortDescription:
      "Production Figma components and dark/light design tokens.",
    thumbnail:
      "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=900&q=80",
    categoryName: "UI Kits",
    categoryId: "ui-kits",
    price: 49,
    discountPrice: 29,
    averageRating: 4.9,
    reviewCount: 28,
    totalSales: 310,
    fileType: "FIG",
    sellerName: "Studio Kumo",
  },
  {
    _id: "demo-2",
    name: "Next.js Commerce Starter",
    shortDescription: "App Router storefront template with checkout UX.",
    thumbnail:
      "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=900&q=80",
    categoryName: "Templates",
    categoryId: "templates",
    price: 79,
    discountPrice: 54,
    averageRating: 4.8,
    reviewCount: 34,
    totalSales: 245,
    fileType: "ZIP",
    sellerName: "DevForge",
  },
  {
    _id: "demo-3",
    name: "PrintPack Foil & Box Mockups",
    shortDescription: "High-resolution packaging scenes for print previews.",
    thumbnail:
      "https://images.unsplash.com/photo-1586717791821-3f44a563fa4c?w=900&q=80",
    categoryName: "Packaging",
    categoryId: "packaging",
    price: 35,
    averageRating: 4.7,
    reviewCount: 19,
    totalSales: 180,
    fileType: "PSD",
    sellerName: "Pulak Print Lab",
  },
  {
    _id: "demo-4",
    name: "Stroke Line Icons (1,200+)",
    shortDescription: "Consistent vector icon set for web and mobile.",
    thumbnail:
      "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=900&q=80",
    categoryName: "Icons",
    categoryId: "icons",
    price: 24,
    averageRating: 4.6,
    reviewCount: 16,
    totalSales: 140,
    fileType: "FIG",
    sellerName: "GridCraft",
  },
  {
    _id: "demo-5",
    name: "Product Copy & SEO Prompt Pack",
    shortDescription: "Structured prompts for listings and landing pages.",
    thumbnail:
      "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=900&q=80",
    categoryName: "Prompts",
    categoryId: "prompts",
    price: 19,
    averageRating: 4.5,
    reviewCount: 12,
    totalSales: 95,
    fileType: "PDF",
    sellerName: "PromptWorks",
  },
  {
    _id: "demo-6",
    name: "Design Tokens JSON Bundle",
    shortDescription: "Multi-brand spacing, color, and typography tokens.",
    thumbnail:
      "https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?w=900&q=80",
    categoryName: "UI Kits",
    categoryId: "ui-kits",
    price: 39,
    discountPrice: 25,
    averageRating: 4.8,
    reviewCount: 22,
    totalSales: 162,
    fileType: "JSON",
    sellerName: "TokenLab",
  },
  {
    _id: "demo-7",
    name: "Agency Portfolio Landing Kit",
    shortDescription: "Conversion-focused marketing sections and case layouts.",
    thumbnail:
      "https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=900&q=80",
    categoryName: "Templates",
    categoryId: "templates",
    price: 59,
    discountPrice: 39,
    averageRating: 4.9,
    reviewCount: 27,
    totalSales: 205,
    fileType: "ZIP",
    sellerName: "Northgrid",
  },
  {
    _id: "demo-8",
    name: "Agro & FMCG Pouch Dielines",
    shortDescription: "Print-ready pouch, label, and carton mockup pack.",
    thumbnail:
      "https://images.unsplash.com/photo-1545235617-9465d2a55698?w=900&q=80",
    categoryName: "Packaging",
    categoryId: "packaging",
    price: 42,
    averageRating: 4.8,
    reviewCount: 15,
    totalSales: 134,
    fileType: "PSD",
    sellerName: "PackCraft BD",
  },
  {
    _id: "demo-9",
    name: "Duotone App Icon System",
    shortDescription: "600+ layered icons for dashboards and mobile apps.",
    thumbnail:
      "https://images.unsplash.com/photo-1558655146-9f40138edfeb?w=900&q=80",
    categoryName: "Icons",
    categoryId: "icons",
    price: 29,
    discountPrice: 18,
    averageRating: 4.7,
    reviewCount: 21,
    totalSales: 156,
    fileType: "FIG",
    sellerName: "VectorMint",
  },
  {
    _id: "demo-10",
    name: "Founder Pitch & Sales Prompts",
    shortDescription: "Playbooks for cold outreach, demos, and positioning.",
    thumbnail:
      "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=900&q=80",
    categoryName: "Prompts",
    categoryId: "prompts",
    price: 22,
    averageRating: 4.6,
    reviewCount: 14,
    totalSales: 112,
    fileType: "PDF",
    sellerName: "GrowthNotes",
  },
  {
    _id: "demo-11",
    name: "Analytics Bento Component Pack",
    shortDescription: "Charts, KPI cards, and table patterns for SaaS apps.",
    thumbnail:
      "https://images.unsplash.com/photo-1551434678-e076c223a692?w=900&q=80",
    categoryName: "UI Kits",
    categoryId: "ui-kits",
    price: 45,
    averageRating: 4.9,
    reviewCount: 31,
    totalSales: 224,
    fileType: "FIG",
    sellerName: "MetricUI",
  },
  {
    _id: "demo-12",
    name: "Theme Config & Schema JSON",
    shortDescription: "Reusable JSON presets for multi-tenant storefronts.",
    thumbnail:
      "https://images.unsplash.com/photo-1522542550221-31fd19575a2d?w=900&q=80",
    categoryName: "Templates",
    categoryId: "templates",
    price: 32,
    discountPrice: 21,
    averageRating: 4.7,
    reviewCount: 18,
    totalSales: 129,
    fileType: "JSON",
    sellerName: "SchemaLab",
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
  const [showMoreFilters, setShowMoreFilters] = useState(
    Boolean(
      urlFileType !== "All" ||
      urlMinPrice ||
      urlMaxPrice ||
      Number(urlMinRating) > 0,
    ),
  );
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

  const activeExtraFilterCount =
    (fileType !== "All" ? 1 : 0) +
    (minPrice ? 1 : 0) +
    (maxPrice ? 1 : 0) +
    (Number(minRating) > 0 ? 1 : 0);

  const filteredProducts = useMemo(() => {
    let list = [...products];

    if (urlSearch.trim()) {
      const q = urlSearch.trim().toLowerCase();
      list = list.filter((item) => {
        const anyItem = item as unknown as Record<string, unknown>;
        const title = String(anyItem.name || anyItem.title || "").toLowerCase();
        const desc = String(
          anyItem.shortDescription || anyItem.description || "",
        ).toLowerCase();
        const cat = String(
          anyItem.categoryName || anyItem.category || item.categoryId || "",
        ).toLowerCase();
        return title.includes(q) || desc.includes(q) || cat.includes(q);
      });
    }

    if (category !== "All") {
      const target = category.toLowerCase().replace(/\s+/g, "-");
      list = list.filter((item) => {
        const anyItem = item as unknown as Record<string, unknown>;
        const cat = String(
          anyItem.categoryName || anyItem.category || item.categoryId || "",
        ).toLowerCase();
        return (
          cat === category.toLowerCase() ||
          cat === target ||
          cat.includes(category.toLowerCase())
        );
      });
    }

    if (fileType !== "All") {
      list = list.filter((item) => {
        const anyItem = item as unknown as Record<string, unknown>;
        return String(anyItem.fileType || "").toUpperCase() === fileType;
      });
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
      list = list.filter((item) => {
        const anyItem = item as unknown as Record<string, unknown>;
        const rating = Number(anyItem.averageRating ?? anyItem.rating ?? 0);
        return rating >= minR;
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
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1">
            <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              Marketplace Catalog
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold">
              Explore Digital Assets
            </h1>
          </div>

          <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
            <span>{filteredProducts.length} items</span>
            {usingDemoData && (
              <span className="px-2.5 py-1 rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30 font-medium">
                Sample catalog
              </span>
            )}
          </div>
        </div>

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <SearchBar initialValue={urlSearch} />

          <div className="flex flex-wrap items-center gap-2 shrink-0">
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

            <button
              type="button"
              onClick={() => setShowMoreFilters((prev) => !prev)}
              className={`h-11 px-4 rounded-xl border text-sm font-medium inline-flex items-center gap-2 cursor-pointer transition ${
                showMoreFilters || activeExtraFilterCount > 0
                  ? "border-indigo-500/50 bg-indigo-500/10 text-indigo-600 dark:text-indigo-300"
                  : "border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-primary)] hover:bg-[var(--bg-tint)]"
              }`}
            >
              <SlidersHorizontal className="w-4 h-4" />
              Filters
              {activeExtraFilterCount > 0 && (
                <span className="px-1.5 py-0.5 text-[11px] rounded-full bg-indigo-600 text-white">
                  {activeExtraFilterCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {showMoreFilters && (
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-center">
            <select
              value={fileType}
              onChange={(e) => {
                const nextType = e.target.value;
                setFileType(nextType);
                setPage(1);
                syncUrl({ fileType: nextType });
              }}
              aria-label="Filter by file type"
              className="h-10 px-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-sm focus:outline-none focus:border-indigo-500"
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
              aria-label="Filter by minimum rating"
              className="h-10 px-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-sm focus:outline-none focus:border-indigo-500"
            >
              <option value="0">Any Rating</option>
              <option value="4.5">4.5+ Stars</option>
              <option value="4">4.0+ Stars</option>
              <option value="3.5">3.5+ Stars</option>
            </select>

            <div className="grid grid-cols-2 gap-2">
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
                placeholder="Min $"
                className="h-10 px-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-sm focus:outline-none focus:border-indigo-500"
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
                placeholder="Max $"
                className="h-10 px-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-sm focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={resetFilters}
                className="h-10 px-3.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-tint)] text-xs font-medium inline-flex items-center gap-1.5 hover:text-[var(--text-primary)] cursor-pointer transition"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset
              </button>
              <button
                type="button"
                onClick={() => setShowMoreFilters(false)}
                aria-label="Close filters"
                className="h-10 w-10 rounded-xl border border-[var(--border-subtle)] inline-flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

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
