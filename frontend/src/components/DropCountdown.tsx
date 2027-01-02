"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowUpRight, Flame, Lock } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { formatDateTimeShort, getCountdownParts } from "@/lib/format";
import type { DropRecord } from "@/lib/types";

interface DropCountdownProps {
  drop: DropRecord;
  compact?: boolean;
}

export function DropCountdown({ drop, compact = false }: DropCountdownProps) {
  const { serverOffsetMs } = useStore();
  const [nowMs, setNowMs] = useState(() => Date.now() + serverOffsetMs);

  useEffect(() => {
    setNowMs(Date.now() + serverOffsetMs);
    const interval = window.setInterval(() => {
      setNowMs(Date.now() + serverOffsetMs);
    }, 1000);
    return () => window.clearInterval(interval);
  }, [serverOffsetMs]);

  const isUpcoming = drop.phase === "upcoming" || Date.parse(drop.startsAt) > nowMs;
  const targetIso = isUpcoming ? drop.startsAt : drop.endsAt;
  const parts = getCountdownParts(targetIso, nowMs);

  const initialStock = Math.max(1, drop.initialStock || drop.totalAllocation || 1);
  const remaining = Math.max(0, drop.remainingStock);
  const claimedPct = Math.min(100, Math.round(((initialStock - remaining) / initialStock) * 100));

  if (compact) {
    return (
      <div className="inline-flex items-stretch divide-x divide-[var(--ink)] border border-[var(--ink)] bg-white font-mono text-[11px] tabular-nums">
        <span className="flex items-center gap-2 bg-[var(--ink)] px-3 py-2 text-[9px] font-semibold tracking-[0.18em] uppercase text-white">
          <span
            className={`inline-block h-1.5 w-1.5 rounded-none ${
              isUpcoming ? "bg-neutral-400" : "live-dot bg-[var(--signal)]"
            }`}
          />
          {isUpcoming ? "Opens" : "Closes"}
        </span>
        <span className="flex items-center px-3 py-2 text-[11px] font-bold tracking-[0.06em] text-[var(--ink)]">
          {parts.days}D : {parts.hours}H : {parts.minutes}M :{" "}
          <span className={isUpcoming ? "text-[var(--ink)]" : "text-[var(--signal)]"}>
            {parts.seconds}S
          </span>
        </span>
      </div>
    );
  }

  return (
    <section
      id="drop-timer"
      className="w-full border-b border-[var(--ink)] bg-white"
      aria-label="Live Drop Countdown"
    >
      <div className="mx-auto max-w-[1440px] sm:border-x sm:border-[var(--ink)]">
        {/* Hairline section index strip */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border)] px-4 py-2.5 font-mono text-[10px] tracking-[0.16em] uppercase text-[var(--ink-muted)] sm:px-6">
          <span className="flex items-center gap-2.5">
            <span className="font-semibold text-[var(--ink)]">[01]</span>
            {isUpcoming ? (
              <span className="inline-flex items-center gap-1.5 text-[var(--ink)]">
                <Lock className="h-3 w-3" />
                Upcoming Release · {drop.code}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-[var(--ink)]">
                <span className="live-dot inline-block h-1.5 w-1.5 rounded-none bg-[var(--signal)]" />
                Live Drop Window · {drop.code}
              </span>
            )}
          </span>
          <span className="tabular-nums">SERVER-SYNCED CLOCK · {drop.waitlistCount} ALERTS ACTIVE</span>
        </div>

        <div className="grid divide-y divide-[var(--ink)] lg:grid-cols-12 lg:divide-x lg:divide-y-0">
          {/* Left copy */}
          <div className="flex flex-col justify-between px-4 py-10 sm:px-6 lg:col-span-5 lg:py-12">
            <div>
              <h2 className="font-display text-3xl font-bold leading-[0.95] tracking-[-0.04em] uppercase text-[var(--ink)] sm:text-4xl">
                {drop.name}
              </h2>
              <p className="mt-4 max-w-md text-sm leading-relaxed text-[var(--ink-muted)]">
                {drop.description}
              </p>
            </div>

            <div className="mt-8 grid grid-cols-2 divide-x divide-[var(--border)] border border-[var(--border)] bg-[var(--bg)] font-mono text-[10px] uppercase">
              <div className="px-3 py-2.5">
                <span className="block tracking-[0.14em] text-[var(--ink-muted)]">
                  {isUpcoming ? "Window Opens" : "Window Closes"}
                </span>
                <span className="mt-1 block font-semibold text-[var(--ink)] tabular-nums">
                  {formatDateTimeShort(targetIso)}
                </span>
              </div>
              <div className="px-3 py-2.5">
                <span className="block tracking-[0.14em] text-[var(--ink-muted)]">Pieces in Run</span>
                <span className="mt-1 block font-semibold text-[var(--ink)] tabular-nums">
                  {drop.productCount} SKUS
                </span>
              </div>
            </div>
          </div>

          {/* Center Braun-style countdown instrument */}
          <div className="flex flex-col justify-center px-4 py-10 sm:px-6 lg:col-span-5 lg:py-12">
            <p className="mb-3 font-mono text-[10px] font-medium tracking-[0.18em] uppercase text-[var(--ink-muted)]">
              {parts.expired && !isUpcoming
                ? "Window Closed — Archive Allocation"
                : isUpcoming
                ? "Countdown To Release"
                : "Remaining Drop Access"}
            </p>

            <div className="grid grid-cols-4 border border-[var(--ink)] bg-[var(--ink)] text-white">
              {[
                { label: "Days", value: parts.days },
                { label: "Hours", value: parts.hours },
                { label: "Min", value: parts.minutes },
                { label: "Sec", value: parts.seconds },
              ].map((unit, idx) => (
                <div
                  key={unit.label}
                  className={`flex flex-col items-center justify-center py-6 sm:py-7 ${
                    idx < 3 ? "border-r border-neutral-800" : ""
                  }`}
                >
                  <span
                    className={`font-mono text-2xl font-bold leading-none tabular-nums sm:text-4xl ${
                      unit.label === "Sec" && !isUpcoming && !parts.expired
                        ? "text-[var(--signal)]"
                        : "text-white"
                    }`}
                  >
                    {unit.value}
                  </span>
                  <span className="mt-2 font-mono text-[9px] tracking-[0.2em] uppercase text-neutral-500">
                    {unit.label}
                  </span>
                </div>
              ))}
            </div>

            {/* Live allocation bar */}
            <div className="mt-6">
              <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.12em]">
                <span className="flex items-center gap-1.5 font-semibold text-[var(--ink)]">
                  <Flame className="h-3.5 w-3.5 text-[var(--signal)]" />
                  <span className="tabular-nums">
                    {remaining} / {initialStock} UNITS LEFT
                  </span>
                </span>
                <span className="font-semibold text-[var(--signal)] tabular-nums">
                  {claimedPct}% CLAIMED
                </span>
              </div>
              <div className="relative mt-2 h-2 w-full bg-[var(--surface-strong)]">
                <div
                  className="relative h-full bg-[var(--ink)] transition-all duration-700"
                  style={{ width: `${claimedPct}%` }}
                >
                  <span className="absolute right-0 top-0 h-full w-1 bg-[var(--signal)]" />
                </div>
              </div>
            </div>
          </div>

          {/* Right action column */}
          <div className="flex flex-col justify-between bg-[var(--bg)] px-4 py-8 sm:px-6 lg:col-span-2 lg:py-12">
            <div className="font-mono text-[10px] tracking-[0.16em] uppercase text-[var(--ink-muted)]">
              <span className="block">Status</span>
              <span className="mt-1 block font-bold text-[var(--ink)]">
                {isUpcoming ? "LOCKED" : "LIVE NOW"}
              </span>
            </div>

            <Link
              href={isUpcoming ? "#waitlist" : "#catalog"}
              className="group mt-6 inline-flex w-full items-center justify-center gap-2 border border-[var(--ink)] bg-[var(--ink)] px-4 py-4 font-mono text-[11px] font-semibold tracking-[0.14em] uppercase text-white transition-colors hover:border-[var(--signal)] hover:bg-[var(--signal)] lg:mt-0"
            >
              <span>{isUpcoming ? "Join List" : "Shop Drop"}</span>
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
