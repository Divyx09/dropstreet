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
    <section id="catalog" className="w-full bg-[var(--bg)]">
      <div className="mx-auto max-w-[1440px] sm:border-x sm:border-[var(--ink)]">
        {/* Hairline index strip */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border)] bg-white px-4 py-2.5 font-mono text-[10px] tracking-[0.16em] uppercase text-[var(--ink-muted)] sm:px-6">
          <span>
            <span className="mr-2 font-semibold text-[var(--ink)]">[04]</span>
            Live Inventory · MongoDB Synced
          </span>
          <span className="tabular-nums text-[var(--ink)]">{products.length} GARMENTS INDEXED</span>
        </div>

        {/* Masthead + Search / Sort */}
        <div className="flex flex-col gap-6 border-b border-[var(--ink)] px-4 py-10 sm:px-6 lg:flex-row lg:items-end lg:justify-between lg:py-14">
          <div>
            <h2 className="font-display text-4xl font-bold leading-[0.9] tracking-[-0.04em] uppercase text-[var(--ink)] sm:text-5xl lg:text-6xl">
              Archive &amp; Drop Catalog
            </h2>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-stretch">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--ink-muted)]" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search SKU, garment, wash..."
                className="h-10 w-full rounded-none border border-[var(--ink)] bg-white pl-9 pr-8 font-mono text-[11px] text-[var(--ink)] placeholder:text-neutral-400 focus:border-[var(--signal)] focus:outline-none sm:w-64"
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
              className="h-10 cursor-pointer rounded-none border border-[var(--ink)] bg-white px-3 font-mono text-[11px] font-medium uppercase text-[var(--ink)] focus:border-[var(--signal)] focus:outline-none"
            >
              <option value="featured">Sort: Featured</option>
              <option value="price_asc">Price: Low → High</option>
              <option value="price_desc">Price: High → Low</option>
              <option value="newest">Newest Added</option>
            </select>
          </div>
        </div>

        {/* Flush segmented filter toolbar */}
        <div className="flex flex-col divide-y divide-[var(--border)] border-b border-[var(--ink)] bg-white lg:flex-row lg:items-stretch lg:justify-between lg:divide-y-0">
          <div className="flex flex-wrap divide-x divide-[var(--border)]">
            {CATEGORIES.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setCategory(item)}
                className={`cursor-pointer px-4 py-3 font-mono text-[10px] font-semibold tracking-[0.16em] uppercase transition-colors ${
                  category === item
                    ? "bg-[var(--ink)] text-white"
                    : "bg-white text-[var(--ink-muted)] hover:bg-[var(--surface)] hover:text-[var(--ink)]"
                }`}
              >
                {item}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-stretch divide-x divide-[var(--border)] font-mono text-[10px] tracking-[0.14em] uppercase lg:border-l lg:border-[var(--border)]">
            {(
              [
                { value: "all", label: "All" },
                { value: "live", label: "Live Drop" },
                { value: "core", label: "Core Line" },
                { value: "upcoming", label: "Upcoming" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.value}
                type="button"
                onClick={() => setStatusFilter(tab.value)}
                className={`relative cursor-pointer px-4 py-3 font-medium transition-colors ${
                  statusFilter === tab.value
                    ? "bg-[var(--bg)] font-semibold text-[var(--ink)]"
                    : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
                }`}
              >
                {tab.label}
                {statusFilter === tab.value && (
                  <span className="absolute inset-x-0 bottom-0 h-[2px] bg-[var(--signal)]" />
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Live error / empty states */}
        {error && (
          <div className="flex flex-col items-start justify-between gap-4 border-b border-[var(--signal)] bg-red-50/40 p-6 sm:flex-row sm:items-center sm:px-6">
            <div>
              <p className="font-mono text-[11px] font-semibold tracking-[0.14em] uppercase text-[var(--signal)]">
                [ERR] Live Data Error
              </p>
              <p className="mt-1 text-sm text-[var(--ink)]">{error}</p>
            </div>
            <button
              type="button"
              onClick={() => void fetchCatalog()}
              className="inline-flex cursor-pointer items-center gap-2 border border-[var(--ink)] bg-white px-4 py-2 font-mono text-[11px] font-semibold uppercase hover:bg-[var(--ink)] hover:text-white"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Retry
            </button>
          </div>
        )}

        {!error && products.length === 0 && !loading && (
          <div className="border-b border-[var(--border)] bg-white px-6 py-16 text-center">
            <p className="font-mono text-[10px] tracking-[0.18em] uppercase text-[var(--ink-muted)]">
              [00] EMPTY INDEX
            </p>
            <p className="mt-2 font-display text-xl font-semibold text-[var(--ink)]">
              No garments matched your filters.
            </p>
            <button
              type="button"
              onClick={() => {
                setCategory("All");
                setStatusFilter("all");
                setSearchInput("");
              }}
              className="mt-6 cursor-pointer border border-[var(--ink)] bg-[var(--ink)] px-6 py-3 font-mono text-[10px] font-semibold tracking-[0.16em] uppercase text-white transition-colors hover:border-[var(--signal)] hover:bg-[var(--signal)]"
            >
              Reset Filters
            </button>
          </div>
        )}

        {/* Flush 1px hairline Swiss catalog matrix */}
        <div
          className={`grid grid-cols-1 gap-px bg-[var(--border)] transition-opacity sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 ${
            loading ? "opacity-55" : "opacity-100"
          }`}
        >
          {products.map((product, idx) => (
            <ProductCard key={product._id} product={product} index={idx} />
          ))}
        </div>
      </div>
    </section>
  );
}
