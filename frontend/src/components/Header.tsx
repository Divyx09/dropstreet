"use client";

import Link from "next/link";
import { ShoppingBag, Menu, X } from "lucide-react";
import { useState } from "react";
import { useStore } from "@/context/StoreContext";

export function Header() {
  const { cart, openCart, currency, setCurrency, openSizeGuide } = useStore();
  const [mobileOpen, setMobileOpen] = useState(false);

  const itemCount = cart?.itemCount ?? 0;

  return (
    <header className="sticky top-0 z-40 w-full bg-[var(--bg)]">
      {/* Tier 1: Razor-thin red live-drop status bar */}
      <div className="w-full bg-[#E83B17] text-white">
        <div className="mx-auto flex h-7 max-w-[1440px] items-center justify-between px-4 font-mono text-[10px] font-semibold tracking-[0.18em] uppercase sm:px-6">
          <span className="flex items-center gap-2">
            <span className="live-dot inline-block h-1.5 w-1.5 rounded-none bg-white" />
            DROP 004 LIVE — LIMITED ALLOCATION
          </span>
          <span className="hidden sm:inline">
            FREE EXPRESS SHIPPING OVER {currency === "INR" ? "₹4,999" : "$59"} · CODE: DROP10
          </span>
        </div>
      </div>

      {/* Tier 2: Sharp 0px segmented command strip */}
      <div className="w-full border-y border-[var(--ink)] bg-[var(--bg)]">
        <div className="mx-auto flex h-12 max-w-[1440px] items-stretch divide-x divide-[var(--ink)] sm:border-x sm:border-[var(--ink)]">
          {/* Brand cell */}
          <Link
            href="/"
            className="flex shrink-0 items-center gap-2.5 px-4 font-display text-sm font-bold tracking-[0.2em] uppercase text-[var(--ink)] transition-colors hover:bg-[var(--ink)] hover:text-white sm:px-6 sm:text-base"
          >
            <span className="live-dot inline-block h-2 w-2 shrink-0 rounded-none bg-[#E83B17]" />
            DROPSTREET
          </Link>

          {/* Segmented nav cells */}
          <nav className="hidden flex-1 items-stretch divide-x divide-[var(--border)] md:flex">
            <Link
              href="/#drop-timer"
              className="flex items-center px-4 font-mono text-[10px] font-medium tracking-[0.14em] uppercase text-[var(--ink-muted)] transition-colors hover:bg-[var(--ink)] hover:text-white"
            >
              Drop 004
            </Link>
            <Link
              href="/#lookbook"
              className="flex items-center px-4 font-mono text-[10px] font-medium tracking-[0.14em] uppercase text-[var(--ink-muted)] transition-colors hover:bg-[var(--ink)] hover:text-white"
            >
              Lookbook
            </Link>
            <Link
              href="/#catalog"
              className="flex items-center px-4 font-mono text-[10px] font-medium tracking-[0.14em] uppercase text-[var(--ink-muted)] transition-colors hover:bg-[var(--ink)] hover:text-white"
            >
              Catalog
            </Link>
            <button
              type="button"
              onClick={() => openSizeGuide("Hoodies")}
              className="flex cursor-pointer items-center px-4 font-mono text-[10px] font-medium tracking-[0.14em] uppercase text-[var(--ink-muted)] transition-colors hover:bg-[var(--ink)] hover:text-white"
            >
              Size Guide
            </button>
            <Link
              href="/orders"
              className="flex items-center px-4 font-mono text-[10px] font-medium tracking-[0.14em] uppercase text-[var(--ink-muted)] transition-colors hover:bg-[var(--ink)] hover:text-white"
            >
              Track Order
            </Link>
            <Link
              href="/admin"
              className="flex items-center px-4 font-mono text-[10px] font-medium tracking-[0.14em] uppercase text-[var(--ink-muted)] transition-colors hover:bg-[var(--ink)] hover:text-white"
            >
              Ops
            </Link>
          </nav>

          {/* Spacer on mobile so right controls stay docked */}
          <div className="flex-1 md:hidden" />

          {/* Currency cell */}
          <div className="flex items-stretch divide-x divide-[var(--border)] font-mono text-[10px]">
            <button
              type="button"
              onClick={() => setCurrency("INR")}
              className={`cursor-pointer px-2.5 transition-colors sm:px-3 ${
                currency === "INR"
                  ? "bg-[var(--ink)] font-semibold text-white"
                  : "bg-white text-[var(--ink-muted)] hover:text-[var(--ink)]"
              }`}
              aria-label="Switch currency to INR"
            >
              INR ₹
            </button>
            <button
              type="button"
              onClick={() => setCurrency("USD")}
              className={`cursor-pointer px-2.5 transition-colors sm:px-3 ${
                currency === "USD"
                  ? "bg-[var(--ink)] font-semibold text-white"
                  : "bg-white text-[var(--ink-muted)] hover:text-[var(--ink)]"
              }`}
              aria-label="Switch currency to USD"
            >
              USD $
            </button>
          </div>

          {/* Cart cell with square inverted count badge */}
          <button
            type="button"
            onClick={openCart}
            className="flex shrink-0 cursor-pointer items-center gap-2.5 bg-[var(--ink)] px-3.5 font-mono text-[11px] font-semibold tracking-[0.12em] uppercase text-white transition-colors hover:bg-[#E83B17] sm:px-5"
            aria-label={`Open bag with ${itemCount} items`}
          >
            <ShoppingBag className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span className="hidden sm:inline">Bag</span>
            <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-none bg-white px-1 font-mono text-[10px] font-bold leading-none text-[var(--ink)] tabular-nums">
              {itemCount}
            </span>
          </button>

          {/* Mobile menu trigger cell */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="flex shrink-0 cursor-pointer items-center justify-center px-3 text-[var(--ink)] transition-colors hover:bg-[var(--ink)] hover:text-white md:hidden"
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="border-b border-[var(--ink)] bg-white md:hidden">
          <nav className="flex flex-col divide-y divide-[var(--border)] font-mono text-xs font-medium tracking-[0.12em] uppercase">
            <Link href="/#drop-timer" onClick={() => setMobileOpen(false)} className="px-4 py-3 hover:bg-[var(--bg)]">
              Drop 004 Countdown
            </Link>
            <Link href="/#lookbook" onClick={() => setMobileOpen(false)} className="px-4 py-3 hover:bg-[var(--bg)]">
              Editorial Lookbook
            </Link>
            <Link href="/#catalog" onClick={() => setMobileOpen(false)} className="px-4 py-3 hover:bg-[var(--bg)]">
              Shop Catalog
            </Link>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                openSizeGuide("Hoodies");
              }}
              className="cursor-pointer px-4 py-3 text-left uppercase hover:bg-[var(--bg)]"
            >
              Size Guide
            </button>
            <Link href="/orders" onClick={() => setMobileOpen(false)} className="px-4 py-3 hover:bg-[var(--bg)]">
              Track Order
            </Link>
            <Link href="/admin" onClick={() => setMobileOpen(false)} className="px-4 py-3 hover:bg-[var(--bg)]">
              Drop Ops Console
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
