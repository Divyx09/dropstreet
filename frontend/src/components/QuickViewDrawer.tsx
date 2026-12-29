"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, Ruler, X } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { formatPrice } from "@/lib/format";

export function QuickViewDrawer() {
  const {
    quickViewProduct,
    closeQuickView,
    currency,
    addToCart,
    openSizeGuide,
  } = useStore();

  const [variantIdx, setVariantIdx] = useState(0);
  const [selectedSize, setSelectedSize] = useState<string>("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!quickViewProduct) return;
    setVariantIdx(0);
    const firstAvailable = quickViewProduct.variants[0]?.sizes.find((s) => s.stock > 0);
    setSelectedSize(firstAvailable?.size ?? quickViewProduct.variants[0]?.sizes[0]?.size ?? "");
  }, [quickViewProduct]);

  useEffect(() => {
    if (!quickViewProduct) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeQuickView();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [quickViewProduct, closeQuickView]);

  if (!quickViewProduct) return null;

  const variant = quickViewProduct.variants[variantIdx] ?? quickViewProduct.variants[0];
  const sizeObj = variant?.sizes.find((s) => s.size === selectedSize);
  const isUpcoming = quickViewProduct.dropStatus === "upcoming";
  const isOutOfStock = !isUpcoming && (sizeObj?.stock ?? 0) === 0;

  async function handleAdd() {
    if (!quickViewProduct || !variant || !selectedSize || isUpcoming) return;
    setSubmitting(true);
    await addToCart({
      productSlug: quickViewProduct.slug,
      color: variant.color,
      size: selectedSize,
      quantity: 1,
      openDrawer: true,
    });
    setSubmitting(false);
  }

  const sizeGuideCat =
    quickViewProduct.category === "Accessories" ? "Hoodies" : quickViewProduct.category;

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Quick view">
      <div
        className="animate-fade-in absolute inset-0 bg-black/45 backdrop-blur-[2px]"
        onClick={closeQuickView}
      />

      <aside className="animate-drawer-right relative flex h-full w-full max-w-lg flex-col bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-[var(--border)] px-6 py-4">
          <span className="font-mono text-[10px] tracking-[0.18em] uppercase text-[var(--ink-muted)]">
            Quick Inspect · {quickViewProduct.sku}
          </span>
          <button
            type="button"
            onClick={closeQuickView}
            className="cursor-pointer p-1 text-[var(--ink)] transition-opacity hover:opacity-60"
            aria-label="Close quick view"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="drawer-scroll flex-1 overflow-y-auto px-6 py-6">
          <div className="aspect-[4/4] w-full overflow-hidden border border-[var(--border)] bg-[var(--surface)]">
            {variant && (
              <img
                src={variant.imageUrl}
                alt={quickViewProduct.name}
                className="h-full w-full object-cover object-center"
              />
            )}
          </div>

          <div className="mt-6 flex items-start justify-between gap-4">
            <div>
              <p className="font-mono text-[10px] tracking-[0.14em] uppercase text-[var(--ink-muted)]">
                {quickViewProduct.category}
                {quickViewProduct.gsm ? ` · ${quickViewProduct.gsm}` : ""}
              </p>
              <h3 className="mt-1 font-display text-2xl font-semibold tracking-[-0.02em] text-[var(--ink)]">
                {quickViewProduct.name}
              </h3>
            </div>
            <p className="shrink-0 font-mono text-base font-medium tabular-nums text-[var(--ink)]">
              {formatPrice(quickViewProduct.priceInr, currency)}
            </p>
          </div>

          <p className="mt-3 text-sm leading-relaxed text-[var(--ink-muted)]">
            {quickViewProduct.description}
          </p>

          {/* Color selector */}
          <div className="mt-6">
            <p className="font-mono text-[10px] tracking-[0.16em] uppercase text-[var(--ink-muted)]">
              Colorway: <span className="text-[var(--ink)]">{variant?.color}</span>
            </p>
            <div className="mt-2.5 flex items-center gap-2.5">
              {quickViewProduct.variants.map((item, idx) => (
                <button
                  key={item.color}
                  type="button"
                  onClick={() => {
                    setVariantIdx(idx);
                    const avail = item.sizes.find((s) => s.stock > 0);
                    setSelectedSize(avail?.size ?? item.sizes[0]?.size ?? "");
                  }}
                  className={`flex cursor-pointer items-center gap-2 border px-3 py-1.5 font-mono text-[10px] uppercase transition-colors ${
                    idx === variantIdx
                      ? "border-[var(--ink)] bg-[var(--surface)] text-[var(--ink)]"
                      : "border-[var(--border)] text-[var(--ink-muted)] hover:border-neutral-400"
                  }`}
                >
                  <span
                    className="h-3 w-3 border border-black/20"
                    style={{ backgroundColor: item.hex }}
                  />
                  {item.color}
                </button>
              ))}
            </div>
          </div>

          {/* Size selector */}
          <div className="mt-6">
            <div className="flex items-center justify-between">
              <p className="font-mono text-[10px] tracking-[0.16em] uppercase text-[var(--ink-muted)]">
                Select Size{" "}
                {sizeObj && !isUpcoming && (
                  <span className={sizeObj.stock <= 3 ? "text-[var(--signal)]" : "text-[var(--ink)]"}>
                    · {sizeObj.stock === 0 ? "Sold Out" : `${sizeObj.stock} in stock`}
                  </span>
                )}
              </p>
              <button
                type="button"
                onClick={() => openSizeGuide(sizeGuideCat)}
                className="inline-flex cursor-pointer items-center gap-1 font-mono text-[10px] tracking-[0.12em] uppercase underline underline-offset-4 hover:opacity-65"
              >
                <Ruler className="h-3 w-3" />
                Size Guide
              </button>
            </div>

            <div className="mt-2.5 grid grid-cols-5 gap-2">
              {variant?.sizes.map((entry) => {
                const active = selectedSize === entry.size;
                const soldOut = !isUpcoming && entry.stock === 0;
                return (
                  <button
                    key={entry.size}
                    type="button"
                    onClick={() => setSelectedSize(entry.size)}
                    className={`cursor-pointer border py-2.5 font-mono text-xs transition-colors ${
                      active
                        ? "border-[var(--ink)] bg-[var(--ink)] text-white"
                        : soldOut
                        ? "border-[var(--border)] text-neutral-300 line-through"
                        : "border-[var(--border)] text-[var(--ink)] hover:border-[var(--ink)]"
                    }`}
                  >
                    {entry.size}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Specs */}
          <div className="mt-6 border-t border-[var(--border)] pt-5 text-xs text-[var(--ink-muted)]">
            <div className="grid grid-cols-2 gap-3 font-mono text-[11px]">
              <div>
                <p className="text-[9px] uppercase text-neutral-400">Fabric</p>
                <p className="mt-0.5 text-[var(--ink)]">{quickViewProduct.composition}</p>
              </div>
              <div>
                <p className="text-[9px] uppercase text-neutral-400">Silhouette</p>
                <p className="mt-0.5 text-[var(--ink)]">{quickViewProduct.fit}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Sticky footer actions */}
        <div className="border-t border-[var(--border)] bg-white p-6">
          {isUpcoming ? (
            <Link
              href="/#waitlist"
              onClick={closeQuickView}
              className="flex w-full items-center justify-center gap-2 bg-[var(--ink)] py-4 font-mono text-[11px] font-medium tracking-[0.14em] uppercase text-white transition-colors hover:bg-neutral-800"
            >
              Join Drop Waitlist
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          ) : (
            <button
              type="button"
              disabled={isOutOfStock || submitting}
              onClick={() => void handleAdd()}
              className="flex w-full cursor-pointer items-center justify-center gap-2 bg-[var(--ink)] py-4 font-mono text-[11px] font-medium tracking-[0.14em] uppercase text-white transition-colors hover:bg-neutral-800 disabled:cursor-not-allowed disabled:bg-neutral-300"
            >
              {submitting
                ? "Adding..."
                : isOutOfStock
                ? "Selected Size Sold Out"
                : `Add to Bag — ${formatPrice(quickViewProduct.priceInr, currency)}`}
            </button>
          )}

          <Link
            href={`/products/${quickViewProduct.slug}`}
            onClick={closeQuickView}
            className="mt-3 block text-center font-mono text-[10px] tracking-[0.14em] uppercase text-[var(--ink-muted)] underline underline-offset-4 hover:text-[var(--ink)]"
          >
            Open Full Product Sheet
          </Link>
        </div>
      </aside>
    </div>
  );
}
