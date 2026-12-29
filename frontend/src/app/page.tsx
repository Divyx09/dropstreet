"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { ArrowDownRight, ArrowUpRight, RefreshCw, ShieldCheck, Timer, Truck } from "lucide-react";
import { CatalogSection } from "@/components/CatalogSection";
import { DropCountdown } from "@/components/DropCountdown";
import { LookbookGrid } from "@/components/LookbookGrid";
import { WaitlistSection } from "@/components/WaitlistSection";
import { useStore } from "@/context/StoreContext";
import { apiRequest } from "@/lib/api";
import type { DropRecord, ProductRecord } from "@/lib/types";

interface ActiveDropsResponse {
  serverTime: string;
  featured: DropRecord | null;
  upcoming: DropRecord | null;
}

interface ProductsResponse {
  serverTime: string;
  count: number;
  products: ProductRecord[];
}

export default function HomePage() {
  const { syncServerTime, catalogRefreshTick } = useStore();
  const [featuredDrop, setFeaturedDrop] = useState<DropRecord | null>(null);
  const [upcomingDrop, setUpcomingDrop] = useState<DropRecord | null>(null);
  const [products, setProducts] = useState<ProductRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadStorefront = useCallback(async () => {
    setError(null);
    try {
      const [dropsRes, productsRes] = await Promise.all([
        apiRequest<ActiveDropsResponse>("/api/drops/active"),
        apiRequest<ProductsResponse>("/api/products"),
      ]);
      syncServerTime(dropsRes.serverTime || productsRes.serverTime);
      setFeaturedDrop(dropsRes.featured);
      setUpcomingDrop(dropsRes.upcoming);
      setProducts(productsRes.products);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to reach the live DropStreet backend API."
      );
    } finally {
      setLoading(false);
    }
  }, [syncServerTime]);

  useEffect(() => {
    void loadStorefront();
  }, [loadStorefront, catalogRefreshTick]);

  // Periodically refresh drop stock counts on focus so multi-tab demos stay live
  useEffect(() => {
    const onFocus = () => void loadStorefront();
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, [loadStorefront]);

  if (loading) {
    return (
      <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-8">
        <div className="h-[68vh] min-h-[460px] animate-pulse border border-[var(--border)] bg-[var(--surface)]" />
        <div className="mt-8 grid grid-cols-2 gap-6 lg:grid-cols-4">
          {[0, 1, 2, 3].map((idx) => (
            <div
              key={idx}
              className="aspect-[4/5] animate-pulse border border-[var(--border)] bg-[var(--surface)]"
            />
          ))}
        </div>
      </div>
    );
  }

  if (error || !featuredDrop) {
    return (
      <div className="mx-auto flex min-h-[70vh] max-w-xl flex-col items-center justify-center px-6 text-center">
        <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-[var(--signal)]">
          Live Backend Unavailable
        </p>
        <h1 className="mt-3 font-display text-3xl font-semibold tracking-[-0.03em] text-[var(--ink)]">
          Unable to load live drop inventory
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[var(--ink-muted)]">
          {error ||
            "No active drop records were found in MongoDB. Run the seed script or check MONGODB_URI configuration."}
        </p>
        <button
          type="button"
          onClick={() => {
            setLoading(true);
            void loadStorefront();
          }}
          className="mt-6 inline-flex cursor-pointer items-center gap-2 border border-[var(--ink)] bg-[var(--ink)] px-6 py-3 font-mono text-[11px] tracking-[0.14em] uppercase text-white"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Retry Connection
        </button>
      </div>
    );
  }

  return (
    <>
      {/* Hero Editorial Lookbook */}
      <section className="relative overflow-hidden border-b border-[var(--border)] bg-[#ecece8]">
        <div className="mx-auto grid max-w-[1440px] lg:min-h-[78vh] lg:grid-cols-12">
          {/* Editorial typography rail */}
          <div className="flex flex-col justify-between px-4 py-12 sm:px-8 lg:col-span-5 lg:py-16">
            <div>
              <div className="inline-flex items-center gap-2 border border-[var(--ink)]/15 bg-white/80 px-3 py-1 font-mono text-[10px] tracking-[0.18em] uppercase text-[var(--ink)] backdrop-blur-sm">
                <span className="live-dot inline-block h-1.5 w-1.5 rounded-full bg-[var(--signal)]" />
                {featuredDrop.code} · {featuredDrop.phase === "live" ? "Now Open" : "Preview"}
              </div>

              <h1 className="mt-7 font-display text-5xl font-semibold leading-[0.95] tracking-[-0.04em] text-[var(--ink)] sm:text-6xl xl:text-[72px]">
                {featuredDrop.name.toUpperCase()}
              </h1>

              <p className="mt-6 max-w-md text-sm leading-relaxed text-[var(--ink-muted)] sm:text-base">
                {featuredDrop.tagline}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link
                  href="#catalog"
                  className="inline-flex items-center gap-2 bg-[var(--ink)] px-6 py-3.5 font-mono text-[11px] font-medium tracking-[0.14em] uppercase text-white transition-colors hover:bg-neutral-800"
                >
                  <span>Shop Drop</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
                <Link
                  href="#lookbook"
                  className="inline-flex items-center gap-2 border border-[var(--ink)] bg-transparent px-6 py-3.5 font-mono text-[11px] font-medium tracking-[0.14em] uppercase text-[var(--ink)] transition-colors hover:bg-white"
                >
                  <span>View Lookbook</span>
                  <ArrowDownRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>

            <div className="mt-12 flex flex-wrap items-end justify-between gap-4 border-t border-[var(--ink)]/12 pt-6">
              <DropCountdown drop={featuredDrop} compact />
              <p className="font-mono text-[10px] tracking-[0.14em] uppercase text-[var(--ink-muted)] tabular-nums">
                {featuredDrop.remainingStock} pieces left
              </p>
            </div>
          </div>

          {/* Full-bleed campaign photograph */}
          <div className="relative min-h-[420px] border-t border-[var(--border)] bg-neutral-200 lg:col-span-7 lg:min-h-full lg:border-l lg:border-t-0">
            <img
              src={featuredDrop.heroImage}
              alt={featuredDrop.name}
              className="h-full w-full object-cover object-center"
            />
            <div className="pointer-events-none absolute bottom-4 right-4 bg-white/90 px-3 py-1.5 font-mono text-[9px] tracking-[0.18em] uppercase text-[var(--ink)] backdrop-blur-sm">
              SS26 / 520 GSM HEAVY FLEECE
            </div>
          </div>
        </div>
      </section>

      {/* Signature Feature: Server-Synced Live Countdown Drop Bar */}
      <DropCountdown drop={featuredDrop} />

      {/* Editorial Lookbook Plates with Interactive Hotspot Pins */}
      <LookbookGrid dropCode={featuredDrop.code} plates={featuredDrop.lookbook} />

      {/* Technical Trust / Spec Strip */}
      <section className="border-y border-[var(--border)] bg-white">
        <div className="mx-auto grid max-w-[1440px] divide-y divide-[var(--border)] sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          <div className="flex items-start gap-4 px-4 py-8 sm:px-8">
            <Timer className="mt-0.5 h-5 w-5 shrink-0 text-[var(--ink)]" strokeWidth={1.5} />
            <div>
              <h3 className="font-mono text-[11px] font-semibold tracking-[0.14em] uppercase text-[var(--ink)]">
                Real-Time Drop Locking
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-[var(--ink-muted)]">
                Atomic MongoDB stock decrements prevent overselling on limited-size releases.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-4 px-4 py-8 sm:px-8">
            <Truck className="mt-0.5 h-5 w-5 shrink-0 text-[var(--ink)]" strokeWidth={1.5} />
            <div>
              <h3 className="font-mono text-[11px] font-semibold tracking-[0.14em] uppercase text-[var(--ink)]">
                24–48h Express Dispatch
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-[var(--ink-muted)]">
                Complimentary shipping above ₹4,999 with live tracking code on checkout.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-4 px-4 py-8 sm:px-8">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[var(--ink)]" strokeWidth={1.5} />
            <div>
              <h3 className="font-mono text-[11px] font-semibold tracking-[0.14em] uppercase text-[var(--ink)]">
                520 GSM Archival Mills
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-[var(--ink-muted)]">
                Pre-shrunk combed loop-back cotton cut boxy with reinforced double-layer hoods.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Full Live Catalog with Filters, Swatches & Instant Quick-Add */}
      <CatalogSection initialProducts={products} />

      {/* Upcoming Drop Waitlist Signup (Real MongoDB collection) */}
      {upcomingDrop && <WaitlistSection upcomingDrop={upcomingDrop} />}
    </>
  );
}
