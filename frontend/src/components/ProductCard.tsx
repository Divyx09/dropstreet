"use client";

import Link from "next/link";
import { useState } from "react";
import { Eye } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { formatPrice } from "@/lib/format";
import type { ProductRecord } from "@/lib/types";

interface ProductCardProps {
  product: ProductRecord;
  index?: number;
}

export function ProductCard({ product, index }: ProductCardProps) {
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
  const indexLabel = typeof index === "number" ? `[${String(index + 1).padStart(2, "0")}]` : null;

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
      className="group signal-rule relative flex flex-col bg-white transition-colors hover:bg-[var(--bg)]"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Image stage — pure 0px sharp geometry */}
      <div className="relative aspect-[4/5] w-full overflow-hidden border-b border-[var(--border)] bg-[var(--surface)]">
        <Link href={`/products/${product.slug}`} className="block h-full w-full">
          {displayImage && (
            <img
              src={displayImage}
              alt={`${product.name} in ${variant?.color ?? ""}`}
              className={`h-full w-full object-cover object-center transition-transform duration-700 ease-out ${
                isSoldOut ? "opacity-65 grayscale" : "group-hover:scale-[1.045]"
              }`}
              loading="lazy"
            />
          )}
        </Link>

        {/* Top status badge */}
        <div className="pointer-events-none absolute left-3 top-3 flex flex-col items-start gap-1">
          {product.dropStatus === "live" && !isSoldOut && (
            <span className="bg-[var(--ink)] px-2 py-1 font-mono text-[9px] font-semibold tracking-[0.16em] uppercase text-white">
              DROP 004
            </span>
          )}
          {isUpcoming && (
            <span className="border border-[var(--ink)] bg-white/95 px-2 py-1 font-mono text-[9px] font-semibold tracking-[0.16em] uppercase text-[var(--ink)]">
              UPCOMING
            </span>
          )}
          {isSoldOut && (
            <span className="bg-[var(--signal)] px-2 py-1 font-mono text-[9px] font-semibold tracking-[0.16em] uppercase text-white">
              SOLD OUT
            </span>
          )}
          {isLowStock && (
            <span className="border border-[var(--signal)] bg-white/95 px-2 py-1 font-mono text-[9px] font-semibold tracking-[0.14em] uppercase text-[var(--signal)] tabular-nums">
              {variantStock} LEFT
            </span>
          )}
        </div>

        {/* Quick view button */}
        <button
          type="button"
          onClick={() => void openQuickView(product)}
          className="absolute right-3 top-3 flex h-8 w-8 cursor-pointer items-center justify-center rounded-none border border-[var(--ink)] bg-white/95 text-[var(--ink)] opacity-95 transition-all hover:border-[var(--signal)] hover:bg-[var(--signal)] hover:text-white md:opacity-0 md:group-hover:opacity-100"
          aria-label={`Quick view ${product.name}`}
        >
          <Eye className="h-3.5 w-3.5" />
        </button>

        {/* Instant hover quick-size bar */}
        {!isUpcoming && !isSoldOut && variant && (
          <div className="absolute inset-x-0 bottom-0 translate-y-full border-t border-[var(--ink)] bg-white/98 p-3 transition-transform duration-200 ease-out group-hover:translate-y-0">
            <p className="mb-2 font-mono text-[9px] font-semibold tracking-[0.16em] uppercase text-[var(--ink-muted)]">
              Quick Add · {variant.color}
            </p>
            <div className="grid grid-cols-5 divide-x divide-[var(--border)] border border-[var(--border)]">
              {variant.sizes.slice(0, 5).map((entry) => {
                const disabled = entry.stock === 0 || addingSize === entry.size;
                return (
                  <button
                    key={entry.size}
                    type="button"
                    disabled={disabled}
                    onClick={() => void handleQuickAdd(entry.size)}
                    className={`py-1.5 font-mono text-[10px] font-medium transition-colors ${
                      entry.stock === 0
                        ? "cursor-not-allowed text-neutral-300 line-through"
                        : "cursor-pointer text-[var(--ink)] hover:bg-[var(--ink)] hover:text-white"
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

      {/* Hairline index & GSM metadata strip */}
      <div className="flex items-center justify-between border-b border-[var(--border)] px-4 py-2 font-mono text-[9px] tracking-[0.16em] uppercase text-[var(--ink-muted)]">
        <span className="tabular-nums font-semibold text-[var(--ink)] transition-colors group-hover:text-[var(--signal)]">
          {indexLabel ?? "ARCH"}
        </span>
        <span>{product.gsm || product.category}</span>
      </div>

      {/* Product meta */}
      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex items-start justify-between gap-3">
          <Link
            href={`/products/${product.slug}`}
            className="font-display text-sm font-semibold leading-snug tracking-[-0.015em] text-[var(--ink)] transition-opacity hover:opacity-65"
          >
            {product.name}
          </Link>
          <div className="shrink-0 text-right font-mono text-xs tabular-nums">
            <span className="font-semibold text-[var(--ink)]">
              {formatPrice(product.priceInr, currency)}
            </span>
            {product.compareAtPriceInr && product.compareAtPriceInr > product.priceInr && (
              <span className="ml-1.5 block text-[10px] text-neutral-400 line-through">
                {formatPrice(product.compareAtPriceInr, currency)}
              </span>
            )}
          </div>
        </div>

        <p className="text-xs leading-relaxed text-[var(--ink-muted)]">{product.subtitle}</p>

        {/* Swatches + Quick View link */}
        <div className="mt-auto flex items-center justify-between border-t border-[var(--border)] pt-3">
          <div className="flex items-center gap-1.5">
            {product.variants.map((item, idx) => (
              <button
                key={item.color}
                type="button"
                onClick={() => setVariantIdx(idx)}
                title={item.color}
                aria-label={`Select colorway ${item.color}`}
                className={`h-4 w-4 cursor-pointer rounded-none border p-[2px] transition-colors ${
                  idx === variantIdx ? "border-[var(--ink)]" : "border-transparent hover:border-neutral-400"
                }`}
              >
                <span
                  className="block h-full w-full border border-black/20"
                  style={{ backgroundColor: item.hex }}
                />
              </button>
            ))}
            {variant && (
              <span className="ml-1 font-mono text-[9px] tracking-[0.08em] uppercase text-[var(--ink-muted)]">
                {variant.color}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={() => void openQuickView(product)}
            className="cursor-pointer font-mono text-[9px] font-semibold tracking-[0.14em] uppercase text-[var(--ink)] underline underline-offset-4 transition-colors hover:text-[var(--signal)]"
          >
            {isUpcoming ? "Preview" : "Quick View"}
          </button>
        </div>
      </div>
    </article>
  );
}
