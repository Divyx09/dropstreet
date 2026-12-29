"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowLeft, Check, Ruler, ShieldCheck, Truck } from "lucide-react";
import { ProductCard } from "@/components/ProductCard";
import { DropCountdown } from "@/components/DropCountdown";
import { useStore } from "@/context/StoreContext";
import { apiRequest } from "@/lib/api";
import { formatPrice } from "@/lib/format";
import type { DropRecord, ProductRecord } from "@/lib/types";

interface ProductDetailResponse {
  serverTime: string;
  product: ProductRecord;
  drop: DropRecord | null;
  related: ProductRecord[];
}

export default function ProductDetailPage() {
  const params = useParams<{ slug: string }>();
  const slug = params?.slug ?? "";
  const { currency, addToCart, openSizeGuide, syncServerTime, catalogRefreshTick } = useStore();

  const [data, setData] = useState<ProductDetailResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [variantIdx, setVariantIdx] = useState(0);
  const [activeImage, setActiveImage] = useState<string>("");
  const [selectedSize, setSelectedSize] = useState<string>("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    setError(null);
    void apiRequest<ProductDetailResponse>(`/api/products/${slug}`)
      .then((res) => {
        syncServerTime(res.serverTime);
        setData(res);
        const firstVariant = res.product.variants[0];
        setVariantIdx(0);
        setActiveImage(firstVariant?.imageUrl ?? "");
        const avail = firstVariant?.sizes.find((s) => s.stock > 0);
        setSelectedSize(avail?.size ?? firstVariant?.sizes[0]?.size ?? "");
      })
      .catch((err) => setError(err instanceof Error ? err.message : "Product not found."))
      .finally(() => setLoading(false));
  }, [slug, syncServerTime, catalogRefreshTick]);

  if (loading) {
    return (
      <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-8">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="aspect-[4/5] animate-pulse border border-[var(--border)] bg-[var(--surface)] lg:col-span-7" />
          <div className="space-y-4 lg:col-span-5">
            <div className="h-6 w-32 animate-pulse bg-[var(--surface)]" />
            <div className="h-12 w-3/4 animate-pulse bg-[var(--surface)]" />
            <div className="h-28 w-full animate-pulse bg-[var(--surface)]" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-lg flex-col items-center justify-center px-6 text-center">
        <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-[var(--signal)]">
          Piece Unavailable
        </p>
        <h1 className="mt-2 font-display text-2xl font-semibold">{error || "Not found"}</h1>
        <Link
          href="/#catalog"
          className="mt-6 border border-[var(--ink)] px-5 py-2.5 font-mono text-[11px] uppercase"
        >
          Back to Catalog
        </Link>
      </div>
    );
  }

  const { product, drop, related } = data;
  const variant = product.variants[variantIdx] ?? product.variants[0];
  const sizeEntry = variant?.sizes.find((s) => s.size === selectedSize);
  const isUpcoming = product.dropStatus === "upcoming";
  const isSoldOut = !isUpcoming && (sizeEntry?.stock ?? 0) === 0;
  const sizeGuideCat = product.category === "Accessories" ? "Hoodies" : product.category;

  const galleryImages = Array.from(
    new Set(
      [variant?.imageUrl, variant?.hoverImageUrl, ...product.variants.map((v) => v.imageUrl)].filter(
        Boolean
      )
    )
  ) as string[];

  async function handleAdd() {
    if (!variant || !selectedSize || isUpcoming) return;
    setSubmitting(true);
    await addToCart({
      productSlug: product.slug,
      color: variant.color,
      size: selectedSize,
      quantity: 1,
      openDrawer: true,
    });
    setSubmitting(false);
  }

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-8 lg:py-12">
      <Link
        href="/#catalog"
        className="inline-flex items-center gap-2 font-mono text-[10px] tracking-[0.16em] uppercase text-[var(--ink-muted)] transition-colors hover:text-[var(--ink)]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Catalog
      </Link>

      <div className="mt-8 grid gap-10 lg:grid-cols-12">
        {/* Left gallery */}
        <div className="lg:col-span-7">
          <div className="aspect-[4/5] w-full overflow-hidden border border-[var(--border)] bg-[var(--surface)]">
            <img
              src={activeImage || variant?.imageUrl}
              alt={`${product.name} in ${variant?.color ?? ""}`}
              className="h-full w-full object-cover object-center"
            />
          </div>

          {galleryImages.length > 1 && (
            <div className="mt-3 grid grid-cols-4 gap-3">
              {galleryImages.map((imgUrl) => (
                <button
                  key={imgUrl}
                  type="button"
                  onClick={() => setActiveImage(imgUrl)}
                  className={`aspect-square cursor-pointer overflow-hidden border bg-[var(--surface)] ${
                    activeImage === imgUrl ? "border-[var(--ink)]" : "border-[var(--border)] opacity-75 hover:opacity-100"
                  }`}
                >
                  <img src={imgUrl} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right specs & action rail */}
        <div className="lg:sticky lg:top-28 lg:col-span-5 lg:self-start">
          <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] tracking-[0.16em] uppercase text-[var(--ink-muted)]">
            <span>{product.sku}</span>
            <span>·</span>
            <span>{product.category}</span>
            {product.gsm && (
              <>
                <span>·</span>
                <span>{product.gsm}</span>
              </>
            )}
          </div>

          <h1 className="mt-3 font-display text-3xl font-semibold tracking-[-0.03em] text-[var(--ink)] sm:text-4xl">
            {product.name}
          </h1>
          <p className="mt-1.5 text-sm text-[var(--ink-muted)]">{product.subtitle}</p>

          <div className="mt-5 flex items-baseline gap-3 font-mono tabular-nums">
            <span className="text-2xl font-semibold text-[var(--ink)]">
              {formatPrice(product.priceInr, currency)}
            </span>
            {product.compareAtPriceInr && product.compareAtPriceInr > product.priceInr && (
              <span className="text-sm text-neutral-400 line-through">
                {formatPrice(product.compareAtPriceInr, currency)}
              </span>
            )}
            <span className="text-[10px] uppercase text-[var(--ink-muted)]">incl. GST</span>
          </div>

          {drop && product.dropStatus === "live" && (
            <div className="mt-5">
              <DropCountdown drop={drop} compact />
            </div>
          )}

          <p className="mt-6 text-sm leading-relaxed text-[var(--ink-muted)]">
            {product.description}
          </p>

          {/* Colorway picker */}
          <div className="mt-7">
            <p className="font-mono text-[10px] tracking-[0.16em] uppercase text-[var(--ink-muted)]">
              Colorway: <span className="text-[var(--ink)]">{variant?.color}</span>
            </p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {product.variants.map((item, idx) => (
                <button
                  key={item.color}
                  type="button"
                  onClick={() => {
                    setVariantIdx(idx);
                    setActiveImage(item.imageUrl);
                    const avail = item.sizes.find((s) => s.stock > 0);
                    setSelectedSize(avail?.size ?? item.sizes[0]?.size ?? "");
                  }}
                  className={`flex cursor-pointer items-center gap-2 border px-3.5 py-2 font-mono text-[10px] uppercase ${
                    idx === variantIdx
                      ? "border-[var(--ink)] bg-[var(--surface)] text-[var(--ink)]"
                      : "border-[var(--border)] text-[var(--ink-muted)] hover:border-neutral-400"
                  }`}
                >
                  <span
                    className="h-3.5 w-3.5 border border-black/20"
                    style={{ backgroundColor: item.hex }}
                  />
                  {item.color}
                </button>
              ))}
            </div>
          </div>

          {/* Size selector */}
          <div className="mt-7">
            <div className="flex items-center justify-between">
              <p className="font-mono text-[10px] tracking-[0.16em] uppercase text-[var(--ink-muted)]">
                Size{" "}
                {sizeEntry && !isUpcoming && (
                  <span
                    className={
                      sizeEntry.stock <= 3 ? "text-[var(--signal)]" : "text-[var(--ink)]"
                    }
                  >
                    · {sizeEntry.stock === 0 ? "Sold out" : `${sizeEntry.stock} left in stock`}
                  </span>
                )}
              </p>
              <button
                type="button"
                onClick={() => openSizeGuide(sizeGuideCat)}
                className="inline-flex cursor-pointer items-center gap-1 font-mono text-[10px] tracking-[0.12em] uppercase underline underline-offset-4 hover:opacity-65"
              >
                <Ruler className="h-3 w-3" />
                Size &amp; Fit Guide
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
                    className={`cursor-pointer border py-3 font-mono text-xs transition-colors ${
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

          <div className="mt-7">
            {isUpcoming ? (
              <Link
                href="/#waitlist"
                className="flex w-full items-center justify-center bg-[var(--ink)] py-4 font-mono text-[11px] font-medium tracking-[0.16em] uppercase text-white hover:bg-neutral-800"
              >
                Notify Me On Release
              </Link>
            ) : (
              <button
                type="button"
                disabled={isSoldOut || submitting}
                onClick={() => void handleAdd()}
                className="w-full cursor-pointer bg-[var(--ink)] py-4 font-mono text-[11px] font-medium tracking-[0.16em] uppercase text-white transition-colors hover:bg-neutral-800 disabled:cursor-not-allowed disabled:bg-neutral-300"
              >
                {submitting
                  ? "Adding to Bag..."
                  : isSoldOut
                  ? "Sold Out"
                  : `Add to Bag — ${formatPrice(product.priceInr, currency)}`}
              </button>
            )}
          </div>

          {/* Technical details */}
          <div className="mt-8 space-y-5 border-t border-[var(--border)] pt-6 text-xs">
            <div className="grid grid-cols-2 gap-4 font-mono text-[11px]">
              <div>
                <p className="text-[9px] uppercase text-neutral-400">Composition</p>
                <p className="mt-1 text-[var(--ink)]">{product.composition}</p>
              </div>
              <div>
                <p className="text-[9px] uppercase text-neutral-400">Fit Profile</p>
                <p className="mt-1 text-[var(--ink)]">{product.fit}</p>
              </div>
            </div>

            {product.features.length > 0 && (
              <div>
                <p className="font-mono text-[9px] tracking-[0.14em] uppercase text-neutral-400">
                  Construction Notes
                </p>
                <ul className="mt-2 space-y-1.5 text-[var(--ink-muted)]">
                  {product.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2">
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--ink)]" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="grid gap-3 border-t border-[var(--border)] pt-5 text-[var(--ink-muted)]">
              <p className="flex items-center gap-2">
                <Truck className="h-4 w-4 text-[var(--ink)]" />
                Free express dispatch above ₹4,999. 24–48h warehouse turnaround.
              </p>
              <p className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-[var(--ink)]" />
                Every order locks live inventory atomically in MongoDB.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Related pieces */}
      {related.length > 0 && (
        <section className="mt-24 border-t border-[var(--border)] pt-14">
          <div className="mb-8 flex items-end justify-between">
            <div>
              <p className="font-mono text-[10px] tracking-[0.18em] uppercase text-[var(--ink-muted)]">
                Pairing Matrix
              </p>
              <h2 className="mt-1 font-display text-2xl font-semibold text-[var(--ink)]">
                Complete The Fit
              </h2>
            </div>
          </div>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((item) => (
              <ProductCard key={item._id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
