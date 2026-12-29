"use client";

import Link from "next/link";
import { useState } from "react";
import { Eye } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { formatPrice } from "@/lib/format";
import type { ProductRecord } from "@/lib/types";

interface ProductCardProps {
  product: ProductRecord;
}

export function ProductCard({ product }: ProductCardProps) {
  const { currency, addToCart, openQuickView } = useStore();
  const [variantIdx, setVariantIdx] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [addingSize, setAddingSize] = useState<string | null>(null);

  const variant = product.variants[variantIdx] ?? product.variants[0];
  const displayImage =
    isHovered && variant?.hoverImageUrl && variant.hoverImageUrl !== variant.imageUrl
      ? variant.hoverImageUrl
      : variant?.imageUrl;

  const isUpcoming = product.dropStatus === "upcoming";
  const variantStock = variant?.sizes.reduce((sum, s) => sum + s.stock, 0) ?? 0;
  const isSoldOut = !isUpcoming && variantStock === 0;
  const isLowStock = !isUpcoming && variantStock > 0 && variantStock <= 6;

  async function handleQuickAdd(size: string) {
    if (!variant || isUpcoming) return;
    setAddingSize(size);
    await addToCart({
      productSlug: product.slug,
      color: variant.color,
      size,
      quantity: 1,
      openDrawer: true,
    });
    setAddingSize(null);
  }

  return (
    <article
      className="group flex flex-col"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Image stage */}
      <div className="relative aspect-[4/5] w-full overflow-hidden border border-[var(--border)] bg-[var(--surface)]">
        <Link href={`/products/${product.slug}`} className="block h-full w-full">
          {displayImage && (
            <img
              src={displayImage}
              alt={`${product.name} in ${variant?.color ?? ""}`}
              className={`h-full w-full object-cover object-center transition-transform duration-700 ${
                isSoldOut ? "opacity-65 grayscale" : "group-hover:scale-[1.03]"
              }`}
              loading="lazy"
            />
          )}
        </Link>

        {/* Top status badge */}
        <div className="pointer-events-none absolute left-3 top-3 flex flex-col items-start gap-1.5">
          {product.dropStatus === "live" && !isSoldOut && (
            <span className="bg-[var(--ink)] px-2 py-1 font-mono text-[9px] tracking-[0.14em] uppercase text-white">
              DROP 004
            </span>
          )}
          {isUpcoming && (
            <span className="bg-white/92 px-2 py-1 font-mono text-[9px] tracking-[0.14em] uppercase text-[var(--ink)] backdrop-blur-sm">
              UPCOMING
            </span>
          )}
          {isSoldOut && (
            <span className="bg-[var(--signal)] px-2 py-1 font-mono text-[9px] tracking-[0.14em] uppercase text-white">
              SOLD OUT
            </span>
          )}
          {isLowStock && (
            <span className="bg-white/95 px-2 py-1 font-mono text-[9px] tracking-[0.12em] uppercase text-[var(--signal)]">
              {variantStock} LEFT
            </span>
          )}
        </div>

        {/* Quick view button */}
        <button
          type="button"
          onClick={() => void openQuickView(product)}
          className="absolute right-3 top-3 flex h-8 w-8 cursor-pointer items-center justify-center border border-[var(--border)] bg-white/92 text-[var(--ink)] opacity-90 backdrop-blur-sm transition-all hover:bg-[var(--ink)] hover:text-white md:opacity-0 md:group-hover:opacity-100"
          aria-label={`Quick view ${product.name}`}
        >
          <Eye className="h-3.5 w-3.5" />
        </button>

        {/* Instant hover quick-size bar */}
        {!isUpcoming && !isSoldOut && variant && (
          <div className="absolute inset-x-0 bottom-0 translate-y-full border-t border-[var(--border)] bg-white/96 p-2.5 backdrop-blur-sm transition-transform duration-200 group-hover:translate-y-0">
            <p className="mb-1.5 font-mono text-[9px] tracking-[0.16em] uppercase text-[var(--ink-muted)]">
              Quick Add · {variant.color}
            </p>
            <div className="grid grid-cols-5 gap-1">
              {variant.sizes.slice(0, 5).map((entry) => {
                const disabled = entry.stock === 0 || addingSize === entry.size;
                return (
                  <button
                    key={entry.size}
                    type="button"
                    disabled={disabled}
                    onClick={() => void handleQuickAdd(entry.size)}
                    className={`border py-1.5 font-mono text-[10px] transition-colors ${
                      entry.stock === 0
                        ? "cursor-not-allowed border-[var(--border)] text-neutral-300 line-through"
                        : "cursor-pointer border-[var(--border)] text-[var(--ink)] hover:border-[var(--ink)] hover:bg-[var(--ink)] hover:text-white"
                    }`}
                  >
                    {addingSize === entry.size ? "…" : entry.size}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Product meta */}
      <div className="mt-3.5 flex flex-1 flex-col gap-1.5">
        <div className="flex items-start justify-between gap-2">
          <Link
            href={`/products/${product.slug}`}
            className="font-display text-sm font-medium leading-snug text-[var(--ink)] transition-opacity hover:opacity-65"
          >
            {product.name}
          </Link>
          <div className="shrink-0 text-right font-mono text-xs tabular-nums">
            <span className="font-medium text-[var(--ink)]">
              {formatPrice(product.priceInr, currency)}
            </span>
            {product.compareAtPriceInr && product.compareAtPriceInr > product.priceInr && (
              <span className="ml-1.5 text-[10px] text-neutral-400 line-through">
                {formatPrice(product.compareAtPriceInr, currency)}
              </span>
            )}
          </div>
        </div>

        <p className="text-xs text-[var(--ink-muted)]">
          {product.gsm ? `${product.gsm} · ` : ""}
          {product.subtitle}
        </p>

        {/* Swatches + Quick View link */}
        <div className="mt-auto flex items-center justify-between pt-2">
          <div className="flex items-center gap-1.5">
            {product.variants.map((item, idx) => (
              <button
                key={item.color}
                type="button"
                onClick={() => setVariantIdx(idx)}
                title={item.color}
                aria-label={`Select colorway ${item.color}`}
                className={`h-4 w-4 cursor-pointer border p-[2px] transition-colors ${
                  idx === variantIdx ? "border-[var(--ink)]" : "border-transparent hover:border-neutral-400"
                }`}
              >
                <span
                  className="block h-full w-full border border-black/15"
                  style={{ backgroundColor: item.hex }}
                />
              </button>
            ))}
            {variant && (
              <span className="ml-1 font-mono text-[10px] text-[var(--ink-muted)]">
                {variant.color}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={() => void openQuickView(product)}
            className="cursor-pointer font-mono text-[10px] tracking-[0.12em] uppercase text-[var(--ink-muted)] underline underline-offset-4 transition-colors hover:text-[var(--ink)]"
          >
            {isUpcoming ? "Preview" : "Quick View"}
          </button>
        </div>
      </div>
    </article>
  );
}
