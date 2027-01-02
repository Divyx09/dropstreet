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
      <div className="mx-auto max-w-[1440px] sm:border-x sm:border-[var(--ink)]">
        <div className="border-b border-[var(--ink)] px-4 py-10 sm:px-6">
          <div className="h-4 w-48 animate-pulse bg-[var(--surface-strong)]" />
          <div className="mt-6 h-24 w-4/5 animate-pulse bg-[var(--surface-strong)] sm:h-32" />
        </div>
        <div className="grid lg:grid-cols-12">
          <div className="h-[320px] animate-pulse bg-[var(--surface)] lg:col-span-5 lg:h-[58vh]" />
          <div className="h-[420px] animate-pulse border-t border-[var(--ink)] bg-[var(--surface-strong)] lg:col-span-7 lg:h-[58vh] lg:border-l lg:border-t-0" />
        </div>
        <div className="grid grid-cols-2 divide-x divide-y divide-[var(--border)] border-t border-[var(--ink)] lg:grid-cols-4">
          {[0, 1, 2, 3].map((idx) => (
            <div key={idx} className="aspect-[4/5] animate-pulse bg-[var(--surface)]" />
          ))}
        </div>
      </div>
    );
  }

  if (error || !featuredDrop) {
    return (
      <div className="mx-auto flex min-h-[70vh] max-w-[1440px] flex-col items-center justify-center border-[var(--ink)] px-6 text-center sm:border-x">
        <div className="w-full max-w-xl border border-[var(--ink)] bg-white p-8 sm:p-12">
          <p className="inline-flex items-center gap-2 font-mono text-[10px] font-semibold tracking-[0.2em] uppercase text-[var(--signal)]">
            <span className="inline-block h-1.5 w-1.5 bg-[var(--signal)]" />
            [ERR] Live Backend Unavailable
          </p>
          <h1 className="mt-4 font-display text-3xl font-bold tracking-[-0.04em] uppercase text-[var(--ink)] sm:text-4xl">
            Unable to load live drop inventory
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-[var(--ink-muted)]">
            {error ||
              "No active drop records were found in MongoDB. Run the seed script or check MONGODB_URI configuration."}
          </p>
          <button
            type="button"
            onClick={() => {
              setLoading(true);
              void loadStorefront();
            }}
            className="mt-8 inline-flex cursor-pointer items-center gap-2.5 border border-[var(--ink)] bg-[var(--ink)] px-6 py-3.5 font-mono text-[11px] font-semibold tracking-[0.16em] uppercase text-white transition-colors hover:border-[var(--signal)] hover:bg-[var(--signal)]"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Retry Connection
          </button>
        </div>
      </div>
    );
  }

  const watermarkNumber = featuredDrop.code.replace(/\D/g, "") || "004";
  const specs = [
    {
      code: "[03.A]",
      stat: "ATOMIC",
      icon: Timer,
      title: "Real-Time Drop Locking",
      detail: "Atomic MongoDB stock decrements prevent overselling on limited-size releases.",
    },
    {
      code: "[03.B]",
      stat: "24–48H",
      icon: Truck,
      title: "Express Archive Dispatch",
      detail: "Complimentary shipping above ₹4,999 with live tracking code issued on checkout.",
    },
    {
      code: "[03.C]",
      stat: "520 GSM",
      icon: ShieldCheck,
      title: "Archival Heavyweight Mills",
      detail: "Pre-shrunk combed loop-back cotton cut boxy with reinforced double-layer hoods.",
    },
  ];

  return (
    <>
      {/* Hero Editorial Poster — Swiss/Tokyo Monumental Typography */}
      <section className="w-full border-b border-[var(--ink)] bg-[var(--bg)]">
        <div className="mx-auto max-w-[1440px] sm:border-x sm:border-[var(--ink)]">
          {/* Hairline top index strip */}
          <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-b border-[var(--border)] bg-white px-4 py-2.5 font-mono text-[10px] tracking-[0.16em] uppercase text-[var(--ink-muted)] sm:px-6">
            <div className="flex items-center gap-3">
              <span className="font-semibold text-[var(--ink)]">[00]</span>
              <span className="inline-flex items-center gap-1.5 text-[var(--ink)]">
                <span className="live-dot inline-block h-1.5 w-1.5 rounded-none bg-[var(--signal)]" />
                {featuredDrop.code}
              </span>
              <span className="text-[var(--border)]">|</span>
              <span className="font-semibold text-[var(--signal)]">
                {featuredDrop.phase === "live" ? "ALLOCATION OPEN" : "ARCHIVE PREVIEW"}
              </span>
            </div>
            <div className="flex items-center gap-4 tabular-nums">
              <span className="hidden md:inline">CONCRETE ARCHIVE / EC-01</span>
              <span className="text-[var(--ink)]">
                {featuredDrop.remainingStock} / {Math.max(1, featuredDrop.initialStock || featuredDrop.totalAllocation || featuredDrop.remainingStock)} PCS LEFT
              </span>
            </div>
          </div>

          {/* Monumental compressed display masthead with subtle giant watermark */}
          <div className="swiss-grid-bg relative overflow-hidden border-b border-[var(--ink)] bg-[var(--bg)] px-4 pb-8 pt-10 sm:px-6 sm:pb-12 sm:pt-14 lg:pb-14 lg:pt-16">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -right-2 -top-4 select-none font-display text-[clamp(8rem,24vw,21rem)] font-bold leading-[0.78] tracking-[-0.06em] text-[var(--ink)]/[0.045] tabular-nums sm:-right-4 sm:-top-8"
            >
              {watermarkNumber}
            </span>

            <div className="relative z-10 max-w-6xl">
              <p className="mb-4 font-mono text-[10px] font-medium tracking-[0.22em] uppercase text-[var(--ink-muted)] sm:mb-6">
                SS26 NUMBERED EDITION · ZERO RESTOCK POLICY
              </p>
              <h1 className="font-display text-[clamp(3.6rem,9vw,8.5rem)] font-bold leading-[0.86] tracking-[-0.045em] uppercase text-[var(--ink)]">
                {featuredDrop.name}
              </h1>
            </div>
          </div>

          {/* Split editorial manifesto + full-bleed campaign photograph */}
          <div className="grid lg:grid-cols-12">
            {/* Left rail: manifesto, sharp CTAs, live countdown readout */}
            <div className="flex flex-col justify-between bg-[var(--bg)] px-4 py-10 sm:px-6 lg:col-span-5 lg:py-12">
              <div>
                <div className="flex items-center justify-between border-b border-[var(--border)] pb-3 font-mono text-[10px] tracking-[0.16em] uppercase text-[var(--ink-muted)]">
                  <span>DROP BRIEF</span>
                  <span className="tabular-nums text-[var(--ink)]">REF. {featuredDrop.code}</span>
                </div>

                <p className="mt-6 max-w-md text-sm leading-relaxed text-[var(--ink-muted)] sm:text-[15px]">
                  {featuredDrop.tagline}
                </p>

                <div className="mt-8 flex flex-wrap items-stretch gap-3">
                  <Link
                    href="#catalog"
                    className="group inline-flex items-center gap-3 border border-[var(--ink)] bg-[var(--ink)] px-6 py-3.5 font-mono text-[11px] font-semibold tracking-[0.16em] uppercase text-white transition-colors hover:border-[var(--signal)] hover:bg-[var(--signal)]"
                  >
                    <span>Shop Drop</span>
                    <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </Link>
                  <Link
                    href="#lookbook"
                    className="inline-flex items-center gap-3 border border-[var(--ink)] bg-white px-6 py-3.5 font-mono text-[11px] font-semibold tracking-[0.16em] uppercase text-[var(--ink)] transition-colors hover:bg-[var(--ink)] hover:text-white"
                  >
                    <span>View Lookbook</span>
                    <ArrowDownRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>

              <div className="mt-10 space-y-5 border-t border-[var(--ink)] pt-6">
                <div className="flex flex-wrap items-end justify-between gap-4">
                  <DropCountdown drop={featuredDrop} compact />
                  <div className="text-right font-mono text-[10px] uppercase">
                    <p className="tracking-[0.16em] text-[var(--ink-muted)]">Remaining</p>
                    <p className="mt-0.5 text-sm font-bold text-[var(--ink)] tabular-nums">
                      {featuredDrop.remainingStock} PCS
                    </p>
                  </div>
                </div>

                {/* Micro metadata strip */}
                <div className="grid grid-cols-3 divide-x divide-[var(--border)] border border-[var(--border)] bg-white font-mono text-[9px] tracking-[0.16em] uppercase">
                  <div className="px-2.5 py-2">
                    <span className="block text-[var(--ink-muted)]">Weight</span>
                    <span className="mt-0.5 block font-semibold text-[var(--ink)]">520 GSM</span>
                  </div>
                  <div className="px-2.5 py-2">
                    <span className="block text-[var(--ink-muted)]">Mill</span>
                    <span className="mt-0.5 block font-semibold text-[var(--ink)]">Tiruppur</span>
                  </div>
                  <div className="px-2.5 py-2">
                    <span className="block text-[var(--ink-muted)]">Edition</span>
                    <span className="mt-0.5 block font-semibold text-[var(--signal)] tabular-nums">
                      #{watermarkNumber}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Right: full-bleed campaign photograph with crosshair registration */}
            <div className="group relative min-h-[420px] overflow-hidden border-t border-[var(--ink)] bg-[var(--surface-strong)] lg:col-span-7 lg:min-h-[580px] lg:border-l lg:border-t-0">
              <img
                src={featuredDrop.heroImage}
                alt={featuredDrop.name}
                className="h-full w-full object-cover object-center transition-transform duration-1000 ease-out group-hover:scale-[1.03]"
              />

              {/* Subtle top-left plate coordinate */}
              <div className="pointer-events-none absolute left-4 top-4 border border-white/40 bg-[var(--ink)]/85 px-2.5 py-1 font-mono text-[9px] font-medium tracking-[0.18em] uppercase text-white backdrop-blur-sm">
                FIG. 00 — CAMPAIGN HERO
              </div>

              {/* Minimal corner registration ticks */}
              <div className="pointer-events-none absolute right-4 top-4 h-4 w-4 border-r border-t border-white/80" />
              <div className="pointer-events-none absolute bottom-4 left-4 h-4 w-4 border-b border-l border-white/80" />

              {/* Bottom-right archival caption strip */}
              <div className="pointer-events-none absolute bottom-4 right-4 border border-[var(--ink)] bg-white/95 px-3 py-1.5 font-mono text-[9px] font-semibold tracking-[0.18em] uppercase text-[var(--ink)]">
                SS26 / {featuredDrop.code} / 520 GSM HEAVY FLEECE
              </div>

              {/* Hover vermilion bottom rule */}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[3px] origin-left scale-x-0 bg-[var(--signal)] transition-transform duration-500 ease-out group-hover:scale-x-100" />
            </div>
          </div>
        </div>
      </section>

      {/* Signature Feature: Server-Synced Live Countdown Drop Bar */}
      <DropCountdown drop={featuredDrop} />

      {/* Editorial Lookbook Plates with Interactive Hotspot Pins */}
      <LookbookGrid dropCode={featuredDrop.code} plates={featuredDrop.lookbook} />

      {/* Technical Trust / Spec Matrix */}
      <section className="w-full border-y border-[var(--ink)] bg-white" aria-label="Archive Specifications">
        <div className="mx-auto max-w-[1440px] sm:border-x sm:border-[var(--ink)]">
          <div className="flex items-center justify-between border-b border-[var(--border)] px-4 py-2.5 font-mono text-[10px] tracking-[0.16em] uppercase text-[var(--ink-muted)] sm:px-6">
            <span>
              <span className="mr-2 font-semibold text-[var(--ink)]">[03]</span>
              Technical Specifications &amp; Guarantee
            </span>
            <span className="hidden sm:inline">TOLERANCE: ZERO OVERSELL</span>
          </div>

          <div className="grid divide-y divide-[var(--ink)] sm:grid-cols-3 sm:divide-x sm:divide-y-0">
            {specs.map((spec) => {
              const Icon = spec.icon;
              return (
                <div
                  key={spec.code}
                  className="group signal-rule relative flex flex-col justify-between gap-6 bg-white px-4 py-8 transition-colors hover:bg-[var(--bg)] sm:px-6 sm:py-10"
                >
                  <div className="flex items-start justify-between gap-4">
                    <span className="font-mono text-[10px] font-semibold tracking-[0.16em] uppercase text-[var(--ink-muted)] transition-colors group-hover:text-[var(--signal)]">
                      {spec.code}
                    </span>
                    <Icon
                      className="h-4 w-4 shrink-0 text-[var(--ink)] transition-colors group-hover:text-[var(--signal)]"
                      strokeWidth={1.5}
                    />
                  </div>
                  <div>
                    <p className="font-display text-2xl font-bold tracking-[-0.03em] text-[var(--ink)] tabular-nums">
                      {spec.stat}
                    </p>
                    <h3 className="mt-2 font-mono text-[11px] font-semibold tracking-[0.14em] uppercase text-[var(--ink)]">
                      {spec.title}
                    </h3>
                    <p className="mt-2 max-w-xs text-xs leading-relaxed text-[var(--ink-muted)]">
                      {spec.detail}
                    </p>
                  </div>
                </div>
              );
            })}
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
