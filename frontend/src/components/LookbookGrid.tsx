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
    <section id="lookbook" className="w-full bg-[var(--bg)]">
      <div className="mx-auto max-w-[1440px] sm:border-x sm:border-[var(--ink)]">
        {/* Hairline index strip */}
        <div className="flex items-center justify-between border-b border-[var(--border)] bg-white px-4 py-2.5 font-mono text-[10px] tracking-[0.16em] uppercase text-[var(--ink-muted)] sm:px-6">
          <span>
            <span className="mr-2 font-semibold text-[var(--ink)]">[02]</span>
            Editorial Campaign · {dropCode}
          </span>
          <span className="tabular-nums">{plates.length} ARCHIVAL PLATES</span>
        </div>

        {/* Display header */}
        <div className="flex flex-col gap-4 border-b border-[var(--ink)] px-4 py-10 sm:flex-row sm:items-end sm:justify-between sm:px-6 lg:py-14">
          <h2 className="font-display text-4xl font-bold leading-[0.9] tracking-[-0.04em] uppercase text-[var(--ink)] sm:text-5xl lg:text-6xl">
            Lookbook Plates
          </h2>
          <p className="max-w-sm text-xs leading-relaxed text-[var(--ink-muted)] sm:text-sm">
            Select any pinned crosshair marker to inspect garment GSM, live size allocation, and add directly to your bag.
          </p>
        </div>

        {/* Flush 0px architectural contact sheet grid */}
        <div className="grid divide-y divide-[var(--ink)] md:grid-cols-3 md:divide-x md:divide-y-0">
          {plates.map((plate) => (
            <article key={plate.plateNumber} className="group flex flex-col bg-white">
              <div className="relative aspect-[3/4] w-full overflow-hidden border-b border-[var(--border)] bg-[var(--surface)]">
                <img
                  src={plate.imageUrl}
                  alt={plate.title}
                  className="h-full w-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                  loading="lazy"
                />

                {/* Subtle top scrim for plate tag */}
                <div className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-black/40 to-transparent" />

                <span className="absolute left-3 top-3 border border-white/50 bg-[var(--ink)]/90 px-2.5 py-1 font-mono text-[9px] font-semibold tracking-[0.18em] uppercase text-white tabular-nums backdrop-blur-sm">
                  PLATE {plate.plateNumber}
                </span>

                {/* Sharp 0px Swiss crosshair hotspot pins */}
                {plate.hotspots.map((spot) => (
                  <button
                    key={`${plate.plateNumber}-${spot.productSlug}-${spot.xPercent}`}
                    type="button"
                    onClick={() => void openQuickView(spot.productSlug)}
                    style={{ left: `${spot.xPercent}%`, top: `${spot.yPercent}%` }}
                    className="group/pin absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer focus:outline-none"
                    aria-label={`Shop ${spot.label}`}
                  >
                    <span className="flex h-7 w-7 items-center justify-center rounded-none border border-white bg-[var(--ink)]/95 text-white transition-all duration-200 hover:scale-110 hover:border-[var(--signal)] hover:bg-[var(--signal)]">
                      <Plus className="h-3.5 w-3.5" strokeWidth={2} />
                    </span>
                    <span className="pointer-events-none absolute left-1/2 top-full mt-1.5 -translate-x-1/2 whitespace-nowrap border border-[var(--ink)] bg-white px-2.5 py-1 font-mono text-[9px] font-semibold tracking-[0.14em] uppercase text-[var(--ink)] opacity-0 transition-opacity duration-200 group-hover/pin:opacity-100">
                      {spot.label}
                    </span>
                  </button>
                ))}

                {/* Hover vermilion rule reveal */}
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[3px] origin-left scale-x-0 bg-[var(--signal)] transition-transform duration-500 ease-out group-hover:scale-x-100" />
              </div>

              <div className="flex flex-1 items-start justify-between gap-4 px-4 py-5 sm:px-5">
                <div>
                  <p className="font-mono text-[9px] tracking-[0.16em] uppercase text-[var(--ink-muted)] tabular-nums">
                    FIG. {plate.plateNumber}
                  </p>
                  <h3 className="mt-1 font-display text-base font-semibold tracking-[-0.02em] text-[var(--ink)]">
                    {plate.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--ink-muted)]">
                    {plate.caption}
                  </p>
                </div>
                {plate.hotspots[0] && (
                  <button
                    type="button"
                    onClick={() => void openQuickView(plate.hotspots[0].productSlug)}
                    className="shrink-0 cursor-pointer border border-[var(--ink)] px-2.5 py-1 font-mono text-[9px] font-semibold tracking-[0.14em] uppercase text-[var(--ink)] transition-colors hover:border-[var(--signal)] hover:bg-[var(--signal)] hover:text-white"
                  >
                    Inspect
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
