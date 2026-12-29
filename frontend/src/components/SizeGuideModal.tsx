"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { inchesToCm, recommendStreetwearSize, SIZE_CHARTS } from "@/lib/sizeCharts";

const TABS = ["Hoodies", "Tees", "Outerwear", "Bottoms"] as const;

export function SizeGuideModal() {
  const { sizeGuideCategory, closeSizeGuide } = useStore();
  const [tab, setTab] = useState<(typeof TABS)[number]>("Hoodies");
  const [unit, setUnit] = useState<"IN" | "CM">("IN");
  const [heightCm, setHeightCm] = useState(176);
  const [weightKg, setWeightKg] = useState(72);
  const [fitPref, setFitPref] = useState<"regular" | "boxy" | "oversized">("boxy");

  useEffect(() => {
    if (sizeGuideCategory) setTab(sizeGuideCategory);
  }, [sizeGuideCategory]);

  useEffect(() => {
    if (!sizeGuideCategory) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeSizeGuide();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [sizeGuideCategory, closeSizeGuide]);

  if (!sizeGuideCategory) return null;

  const rows = SIZE_CHARTS[tab];
  const recommended = recommendStreetwearSize(heightCm, weightKg, fitPref);

  const fmt = (val: number) => (unit === "IN" ? `${val}"` : `${inchesToCm(val)} cm`);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Size Guide"
    >
      <div
        className="animate-fade-in absolute inset-0 bg-black/50 backdrop-blur-[2px]"
        onClick={closeSizeGuide}
      />

      <div className="animate-modal-rise relative z-10 w-full max-w-2xl border border-[var(--border)] bg-white p-6 shadow-2xl sm:p-8">
        <div className="flex items-start justify-between gap-4 border-b border-[var(--border)] pb-4">
          <div>
            <p className="font-mono text-[10px] tracking-[0.18em] uppercase text-[var(--ink-muted)]">
              Garment Specifications
            </p>
            <h3 className="mt-1 font-display text-2xl font-semibold text-[var(--ink)]">
              Size &amp; Fit Matrix
            </h3>
          </div>
          <button
            type="button"
            onClick={closeSizeGuide}
            className="cursor-pointer p-1 text-[var(--ink)] hover:opacity-60"
            aria-label="Close size guide"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Category + Unit toggle */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5">
            {TABS.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setTab(item)}
                className={`cursor-pointer border px-3 py-1.5 font-mono text-[10px] tracking-[0.12em] uppercase ${
                  tab === item
                    ? "border-[var(--ink)] bg-[var(--ink)] text-white"
                    : "border-[var(--border)] text-[var(--ink-muted)]"
                }`}
              >
                {item}
              </button>
            ))}
          </div>

          <div className="flex border border-[var(--border)] font-mono text-[10px]">
            {(["IN", "CM"] as const).map((u) => (
              <button
                key={u}
                type="button"
                onClick={() => setUnit(u)}
                className={`cursor-pointer px-3 py-1.5 ${
                  unit === u ? "bg-[var(--ink)] text-white" : "text-[var(--ink-muted)]"
                }`}
              >
                {u}
              </button>
            ))}
          </div>
        </div>

        {/* Table */}
        <div className="mt-5 overflow-x-auto border border-[var(--border)]">
          <table className="w-full text-left font-mono text-xs">
            <thead className="border-b border-[var(--border)] bg-[var(--surface)] text-[10px] tracking-[0.14em] uppercase text-[var(--ink-muted)]">
              <tr>
                <th className="px-4 py-3">Size</th>
                <th className="px-4 py-3">{tab === "Bottoms" ? "Waist" : "Chest"}</th>
                <th className="px-4 py-3">{tab === "Bottoms" ? "Outseam" : "Length"}</th>
                <th className="px-4 py-3">{tab === "Bottoms" ? "Leg Opening" : "Shoulder"}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr
                  key={row.size}
                  className={`border-b border-[var(--border)] last:border-b-0 ${
                    row.size === recommended ? "bg-[var(--surface)] font-semibold" : ""
                  }`}
                >
                  <td className="px-4 py-2.5 text-[var(--ink)]">
                    {row.size}
                    {row.size === recommended && (
                      <span className="ml-2 text-[9px] uppercase text-[var(--signal)]">REC</span>
                    )}
                  </td>
                  <td className="px-4 py-2.5 tabular-nums">{fmt(row.chestIn)}</td>
                  <td className="px-4 py-2.5 tabular-nums">{fmt(row.lengthIn)}</td>
                  <td className="px-4 py-2.5 tabular-nums">{fmt(row.shoulderIn)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Quick Fit Finder */}
        <div className="mt-6 border border-[var(--border)] bg-[var(--surface)] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-mono text-[10px] tracking-[0.16em] uppercase text-[var(--ink)]">
              Quick Fit Calculator
            </p>
            <p className="font-mono text-xs">
              Suggested:{" "}
              <span className="bg-[var(--ink)] px-2 py-0.5 font-semibold text-white">
                {recommended}
              </span>
            </p>
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            <label className="block">
              <span className="font-mono text-[10px] uppercase text-[var(--ink-muted)]">
                Height: {heightCm} cm
              </span>
              <input
                type="range"
                min={150}
                max={200}
                value={heightCm}
                onChange={(e) => setHeightCm(Number(e.target.value))}
                className="mt-1.5 w-full accent-black"
              />
            </label>

            <label className="block">
              <span className="font-mono text-[10px] uppercase text-[var(--ink-muted)]">
                Weight: {weightKg} kg
              </span>
              <input
                type="range"
                min={45}
                max={115}
                value={weightKg}
                onChange={(e) => setWeightKg(Number(e.target.value))}
                className="mt-1.5 w-full accent-black"
              />
            </label>

            <div>
              <span className="font-mono text-[10px] uppercase text-[var(--ink-muted)]">
                Preferred Fit
              </span>
              <div className="mt-1.5 grid grid-cols-3 border border-[var(--border)] bg-white font-mono text-[9px] uppercase">
                {(["regular", "boxy", "oversized"] as const).map((pref) => (
                  <button
                    key={pref}
                    type="button"
                    onClick={() => setFitPref(pref)}
                    className={`cursor-pointer py-1.5 ${
                      fitPref === pref ? "bg-[var(--ink)] text-white" : "text-[var(--ink-muted)]"
                    }`}
                  >
                    {pref}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
