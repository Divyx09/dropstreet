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
      <div className="inline-flex items-center gap-3 border border-[var(--border)] bg-white/95 px-3 py-2 font-mono text-[11px] tabular-nums backdrop-blur-sm">
        <span className="flex items-center gap-1.5 text-[10px] font-medium tracking-[0.14em] uppercase text-[var(--ink)]">
          <span
            className={`inline-block h-1.5 w-1.5 rounded-full ${
              isUpcoming ? "bg-neutral-500" : "live-dot bg-[var(--signal)]"
            }`}
          />
          {isUpcoming ? "Drops in" : "Closes in"}
        </span>
        <span className="font-semibold text-[var(--ink)]">
          {parts.days}d : {parts.hours}h : {parts.minutes}m : {parts.seconds}s
        </span>
      </div>
    );
  }

  return (
    <section
      id="drop-timer"
      className="border-y border-[var(--border)] bg-white"
      aria-label="Live Drop Countdown"
    >
      <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-8 lg:py-16">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
          {/* Left copy */}
          <div className="lg:col-span-5">
            <div className="inline-flex items-center gap-2 border border-[var(--border)] bg-[var(--surface)] px-3 py-1 font-mono text-[10px] tracking-[0.16em] uppercase">
              {isUpcoming ? (
                <>
                  <Lock className="h-3 w-3 text-[var(--ink)]" />
                  <span>Upcoming Release · {drop.code}</span>
                </>
              ) : (
                <>
                  <span className="live-dot inline-block h-1.5 w-1.5 rounded-full bg-[var(--signal)]" />
                  <span className="text-[var(--ink)]">Live Drop Window · {drop.code}</span>
                </>
              )}
            </div>

            <h2 className="mt-5 font-display text-3xl font-semibold tracking-[-0.03em] text-[var(--ink)] sm:text-4xl">
              {drop.name}
            </h2>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-[var(--ink-muted)]">
              {drop.description}
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 font-mono text-[11px] uppercase text-[var(--ink-muted)]">
              <span>{isUpcoming ? "Opens" : "Ends"}: {formatDateTimeShort(targetIso)}</span>
              <span>Pieces: {drop.productCount}</span>
              <span>Server-Synced Clock</span>
            </div>
          </div>

          {/* Center countdown tiles */}
          <div className="lg:col-span-5">
            <p className="mb-3 font-mono text-[10px] tracking-[0.18em] uppercase text-[var(--ink-muted)]">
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
                  className={`flex flex-col items-center justify-center py-5 sm:py-6 ${
                    idx < 3 ? "border-r border-neutral-800" : ""
                  }`}
                >
                  <span
                    className={`font-mono text-2xl font-semibold tabular-nums sm:text-4xl ${
                      unit.label === "Sec" && !isUpcoming && !parts.expired
                        ? "text-[var(--signal)]"
                        : "text-white"
                    }`}
                  >
                    {unit.value}
                  </span>
                  <span className="mt-1 font-mono text-[9px] tracking-[0.18em] uppercase text-neutral-400">
                    {unit.label}
                  </span>
                </div>
              ))}
            </div>

            {/* Live allocation bar pulled directly from MongoDB */}
            <div className="mt-5">
              <div className="flex items-center justify-between font-mono text-[11px] uppercase">
                <span className="flex items-center gap-1.5 text-[var(--ink)]">
                  <Flame className="h-3.5 w-3.5 text-[var(--signal)]" />
                  <span className="tabular-nums">
                    {remaining} / {initialStock} units remaining
                  </span>
                </span>
                <span className="text-[var(--ink-muted)] tabular-nums">{claimedPct}% claimed</span>
              </div>
              <div className="mt-2 h-1.5 w-full bg-[var(--surface-strong)]">
                <div
                  className="h-full bg-[var(--ink)] transition-all duration-700"
                  style={{ width: `${claimedPct}%` }}
                />
              </div>
            </div>
          </div>

          {/* Right action */}
          <div className="flex flex-col gap-3 lg:col-span-2 lg:items-end">
            <Link
              href={isUpcoming ? "#waitlist" : "#catalog"}
              className="inline-flex w-full items-center justify-center gap-2 border border-[var(--ink)] bg-[var(--ink)] px-5 py-3.5 font-mono text-[11px] font-medium tracking-[0.12em] uppercase text-white transition-colors hover:bg-neutral-800 lg:w-auto"
            >
              <span>{isUpcoming ? "Join Waitlist" : "Shop Drop"}</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
            <span className="font-mono text-[10px] tracking-[0.1em] uppercase text-[var(--ink-muted)]">
              {drop.waitlistCount} alerts active
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
