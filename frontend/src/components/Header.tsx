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
    <header className="sticky top-0 z-40 w-full border-b border-[var(--border)] bg-[var(--bg)]/92 backdrop-blur-md">
      {/* Slim announcement strip */}
      <div className="border-b border-[var(--border)] bg-[var(--ink)] text-[var(--bg)]">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between px-4 py-1.5 font-mono text-[10px] tracking-[0.16em] uppercase sm:px-8">
          <span className="flex items-center gap-2">
            <span className="live-dot inline-block h-1.5 w-1.5 rounded-full bg-[var(--signal)]" />
            DROP 004 LIVE — LIMITED ALLOCATION
          </span>
          <span className="hidden sm:inline">
            FREE EXPRESS SHIPPING OVER {currency === "INR" ? "₹4,999" : "$59"} · CODE: DROP10
          </span>
        </div>
      </div>

      {/* Main nav */}
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between px-4 sm:px-8">
        <div className="flex items-center gap-8">
          <Link
            href="/"
            className="font-display text-lg font-bold tracking-[0.18em] uppercase text-[var(--ink)] transition-opacity hover:opacity-70"
          >
            DROPSTREET
          </Link>

          <nav className="hidden items-center gap-6 md:flex">
            <Link
              href="/#drop-timer"
              className="text-xs font-medium tracking-[0.1em] uppercase text-[var(--ink-muted)] transition-colors hover:text-[var(--ink)]"
            >
              Drop 004
            </Link>
            <Link
              href="/#lookbook"
              className="text-xs font-medium tracking-[0.1em] uppercase text-[var(--ink-muted)] transition-colors hover:text-[var(--ink)]"
            >
              Lookbook
            </Link>
            <Link
              href="/#catalog"
              className="text-xs font-medium tracking-[0.1em] uppercase text-[var(--ink-muted)] transition-colors hover:text-[var(--ink)]"
            >
              Catalog
            </Link>
            <button
              type="button"
              onClick={() => openSizeGuide("Hoodies")}
              className="cursor-pointer text-xs font-medium tracking-[0.1em] uppercase text-[var(--ink-muted)] transition-colors hover:text-[var(--ink)]"
            >
              Size Guide
            </button>
            <Link
              href="/orders"
              className="text-xs font-medium tracking-[0.1em] uppercase text-[var(--ink-muted)] transition-colors hover:text-[var(--ink)]"
            >
              Track Order
            </Link>
            <Link
              href="/admin"
              className="text-xs font-medium tracking-[0.1em] uppercase text-[var(--ink-muted)] transition-colors hover:text-[var(--ink)]"
            >
              Ops
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-3 sm:gap-5">
          {/* Currency toggle */}
          <div className="flex items-center border border-[var(--border)] bg-white p-0.5 font-mono text-[10px]">
            <button
              type="button"
              onClick={() => setCurrency("INR")}
              className={`cursor-pointer px-2 py-1 transition-colors ${
                currency === "INR" ? "bg-[var(--ink)] text-white" : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
              }`}
              aria-label="Switch currency to INR"
            >
              INR ₹
            </button>
            <button
              type="button"
              onClick={() => setCurrency("USD")}
              className={`cursor-pointer px-2 py-1 transition-colors ${
                currency === "USD" ? "bg-[var(--ink)] text-white" : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
              }`}
              aria-label="Switch currency to USD"
            >
              USD $
            </button>
          </div>

          <button
            type="button"
            onClick={openCart}
            className="flex cursor-pointer items-center gap-2 border border-[var(--ink)] bg-[var(--ink)] px-3.5 py-2 font-mono text-[11px] font-medium tracking-[0.1em] uppercase text-white transition-colors hover:bg-neutral-800"
            aria-label={`Open bag with ${itemCount} items`}
          >
            <ShoppingBag className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span className="hidden sm:inline">Bag</span>
            <span className="tabular-nums">({itemCount})</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="cursor-pointer p-1 text-[var(--ink)] md:hidden"
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="border-t border-[var(--border)] bg-white px-4 py-4 md:hidden">
          <nav className="flex flex-col gap-3 text-xs font-medium tracking-[0.12em] uppercase">
            <Link href="/#drop-timer" onClick={() => setMobileOpen(false)} className="py-1.5">
              Drop 004 Countdown
            </Link>
            <Link href="/#lookbook" onClick={() => setMobileOpen(false)} className="py-1.5">
              Editorial Lookbook
            </Link>
            <Link href="/#catalog" onClick={() => setMobileOpen(false)} className="py-1.5">
              Shop Catalog
            </Link>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                openSizeGuide("Hoodies");
              }}
              className="py-1.5 text-left uppercase"
            >
              Size Guide
            </button>
            <Link href="/orders" onClick={() => setMobileOpen(false)} className="py-1.5">
              Track Order
            </Link>
            <Link href="/admin" onClick={() => setMobileOpen(false)} className="py-1.5">
              Drop Ops Console
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
