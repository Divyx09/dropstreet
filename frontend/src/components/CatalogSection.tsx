"use client";

import { useCallback, useEffect, useState } from "react";
import { RefreshCw, Search, X } from "lucide-react";
import { ProductCard } from "@/components/ProductCard";
import { useStore } from "@/context/StoreContext";
import { apiRequest } from "@/lib/api";
import type { ProductCategory, ProductRecord } from "@/lib/types";

const CATEGORIES: Array<"All" | ProductCategory> = [
  "All",
  "Hoodies",
  "Tees",
  "Outerwear",
  "Bottoms",
  "Accessories",
];

interface CatalogSectionProps {
  initialProducts: ProductRecord[];
}

export function CatalogSection({ initialProducts }: CatalogSectionProps) {
  const { catalogRefreshTick, syncServerTime } = useStore();
  const [products, setProducts] = useState<ProductRecord[]>(initialProducts);
  const [category, setCategory] = useState<"All" | ProductCategory>("All");
  const [statusFilter, setStatusFilter] = useState<"all" | "live" | "core" | "upcoming">("all");
  const [sort, setSort] = useState<"featured" | "price_asc" | "price_desc" | "newest">("featured");
  const [searchInput, setSearchInput] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedQuery(searchInput.trim()), 260);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  const fetchCatalog = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (category !== "All") params.set("category", category);
      if (statusFilter !== "all") params.set("dropStatus", statusFilter);
      if (sort !== "featured") params.set("sort", sort);
      if (debouncedQuery) params.set("q", debouncedQuery);

      const queryString = params.toString();
      const data = await apiRequest<{
        products: ProductRecord[];
        serverTime: string;
      }>(`/api/products${queryString ? `?${queryString}` : ""}`);

      syncServerTime(data.serverTime);
      setProducts(data.products);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load live catalog.");
    } finally {
      setLoading(false);
    }
  }, [category, statusFilter, sort, debouncedQuery, syncServerTime]);

  useEffect(() => {
    if (
      category === "All" &&
      statusFilter === "all" &&
      sort === "featured" &&
      !debouncedQuery &&
      catalogRefreshTick === 0 &&
      initialProducts.length > 0
    ) {
      return;
    }
    void fetchCatalog();
  }, [category, statusFilter, sort, debouncedQuery, catalogRefreshTick, fetchCatalog, initialProducts.length]);

  return (
    <section id="catalog" className="mx-auto max-w-[1440px] px-4 py-16 sm:px-8 lg:py-24">
      <div className="flex flex-col gap-4 border-b border-[var(--border)] pb-8 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="font-mono text-[10px] tracking-[0.18em] uppercase text-[var(--ink-muted)]">
            Live Inventory · MongoDB Synced
          </p>
          <h2 className="mt-2 font-display text-3xl font-semibold tracking-[-0.03em] text-[var(--ink)] sm:text-4xl">
            Archive &amp; Drop Catalog
          </h2>
        </div>

        {/* Search + Sort */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--ink-muted)]" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search SKU, garment, wash..."
              className="h-10 w-full border border-[var(--border)] bg-white pl-9 pr-8 font-mono text-[11px] text-[var(--ink)] placeholder:text-neutral-400 focus:border-[var(--ink)] focus:outline-none sm:w-64"
            />
            {searchInput && (
              <button
                type="button"
                onClick={() => setSearchInput("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer text-[var(--ink-muted)] hover:text-[var(--ink)]"
                aria-label="Clear search"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as typeof sort)}
            aria-label="Sort products"
            className="h-10 cursor-pointer border border-[var(--border)] bg-white px-3 font-mono text-[11px] uppercase text-[var(--ink)] focus:border-[var(--ink)] focus:outline-none"
          >
            <option value="featured">Sort: Featured</option>
            <option value="price_asc">Price: Low → High</option>
            <option value="price_desc">Price: High → Low</option>
            <option value="newest">Newest Added</option>
          </select>
        </div>
      </div>

      {/* Category & Drop Status filter pills */}
      <div className="flex flex-col gap-4 py-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setCategory(item)}
              className={`cursor-pointer border px-3.5 py-1.5 font-mono text-[10px] tracking-[0.14em] uppercase transition-colors ${
                category === item
                  ? "border-[var(--ink)] bg-[var(--ink)] text-white"
                  : "border-[var(--border)] bg-white text-[var(--ink-muted)] hover:border-[var(--ink)] hover:text-[var(--ink)]"
              }`}
            >
              {item}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-4 font-mono text-[10px] tracking-[0.14em] uppercase">
          {(
            [
              { value: "all", label: "All Releases" },
              { value: "live", label: "Live Drop" },
              { value: "core", label: "Core Line" },
              { value: "upcoming", label: "Upcoming" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.value}
              type="button"
              onClick={() => setStatusFilter(tab.value)}
              className={`cursor-pointer pb-1 transition-colors ${
                statusFilter === tab.value
                  ? "border-b border-[var(--ink)] text-[var(--ink)]"
                  : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Live state */}
      {error && (
        <div className="my-8 flex flex-col items-start justify-between gap-4 border border-[var(--signal)]/40 bg-red-50/40 p-6 sm:flex-row sm:items-center">
          <div>
            <p className="font-mono text-[11px] font-semibold tracking-[0.14em] uppercase text-[var(--signal)]">
              Live Data Error
            </p>
            <p className="mt-1 text-sm text-[var(--ink)]">{error}</p>
          </div>
          <button
            type="button"
            onClick={() => void fetchCatalog()}
            className="inline-flex cursor-pointer items-center gap-2 border border-[var(--ink)] bg-white px-4 py-2 font-mono text-[11px] uppercase"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Retry
          </button>
        </div>
      )}

      {!error && products.length === 0 && !loading && (
        <div className="my-12 border border-[var(--border)] bg-white p-12 text-center">
          <p className="font-display text-lg text-[var(--ink)]">No garments matched your filters.</p>
          <button
            type="button"
            onClick={() => {
              setCategory("All");
              setStatusFilter("all");
              setSearchInput("");
            }}
            className="mt-4 cursor-pointer border border-[var(--ink)] px-5 py-2.5 font-mono text-[10px] tracking-[0.14em] uppercase"
          >
            Reset Filters
          </button>
        </div>
      )}

      <div
        className={`grid grid-cols-1 gap-x-6 gap-y-10 transition-opacity sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 ${
          loading ? "opacity-55" : "opacity-100"
        }`}
      >
        {products.map((product) => (
          <ProductCard key={product._id} product={product} />
        ))}
      </div>
    </section>
  );
}
