"use client";

import { Plus } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import type { LookbookPlate } from "@/lib/types";

interface LookbookGridProps {
  dropCode: string;
  plates: LookbookPlate[];
}

export function LookbookGrid({ dropCode, plates }: LookbookGridProps) {
  const { openQuickView } = useStore();

  if (!plates.length) return null;

  return (
    <section id="lookbook" className="mx-auto max-w-[1440px] px-4 py-20 sm:px-8 lg:py-28">
      <div className="flex flex-col gap-4 border-b border-[var(--border)] pb-8 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-[10px] tracking-[0.18em] uppercase text-[var(--ink-muted)]">
            Editorial Campaign · {dropCode}
          </p>
          <h2 className="mt-2 font-display text-3xl font-semibold tracking-[-0.03em] text-[var(--ink)] sm:text-4xl">
            Lookbook Plates
          </h2>
        </div>
        <p className="max-w-sm text-sm text-[var(--ink-muted)]">
          Tap any pinned coordinate marker to inspect garment GSM, live size availability, and add directly to your bag.
        </p>
      </div>

      <div className="mt-10 grid gap-6 md:grid-cols-3">
        {plates.map((plate) => (
          <article key={plate.plateNumber} className="group flex flex-col">
            <div className="relative aspect-[3/4] w-full overflow-hidden border border-[var(--border)] bg-[var(--surface)]">
              <img
                src={plate.imageUrl}
                alt={plate.title}
                className="h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-[1.03]"
                loading="lazy"
              />

              {/* Subtle gradient scrim for plate tag */}
              <div className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-black/35 to-transparent" />

              <span className="absolute left-3 top-3 bg-white/92 px-2 py-1 font-mono text-[10px] font-medium tracking-[0.16em] uppercase text-[var(--ink)] backdrop-blur-sm">
                PLATE {plate.plateNumber}
              </span>

              {/* Interactive hotspot pins */}
              {plate.hotspots.map((spot) => (
                <button
                  key={`${plate.plateNumber}-${spot.productSlug}-${spot.xPercent}`}
                  type="button"
                  onClick={() => void openQuickView(spot.productSlug)}
                  style={{ left: `${spot.xPercent}%`, top: `${spot.yPercent}%` }}
                  className="group/pin absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer focus:outline-none"
                  aria-label={`Shop ${spot.label}`}
                >
                  <span className="flex h-7 w-7 items-center justify-center rounded-full border border-white/80 bg-[var(--ink)]/90 text-white shadow-md transition-transform duration-200 hover:scale-110">
                    <Plus className="h-3.5 w-3.5" />
                  </span>
                  <span className="pointer-events-none absolute left-1/2 top-full mt-1.5 -translate-x-1/2 whitespace-nowrap bg-[var(--ink)] px-2.5 py-1 font-mono text-[9px] tracking-[0.12em] uppercase text-white opacity-0 shadow-sm transition-opacity duration-200 group-hover/pin:opacity-100">
                    {spot.label}
                  </span>
                </button>
              ))}
            </div>

            <div className="mt-4 flex items-baseline justify-between gap-4 border-b border-[var(--border)] pb-4">
              <div>
                <h3 className="font-display text-base font-medium text-[var(--ink)]">
                  {plate.title}
                </h3>
                <p className="mt-1 text-xs text-[var(--ink-muted)]">{plate.caption}</p>
              </div>
              {plate.hotspots[0] && (
                <button
                  type="button"
                  onClick={() => void openQuickView(plate.hotspots[0].productSlug)}
                  className="shrink-0 cursor-pointer font-mono text-[10px] tracking-[0.12em] uppercase underline underline-offset-4 transition-opacity hover:opacity-60"
                >
                  Inspect
                </button>
              )}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
