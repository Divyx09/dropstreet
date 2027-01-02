"use client";

import { useEffect, useState } from "react";
import { ArrowRight, Bell } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { apiRequest } from "@/lib/api";
import { getCountdownParts } from "@/lib/format";
import type { DropRecord } from "@/lib/types";

interface WaitlistSectionProps {
  upcomingDrop: DropRecord;
}

export function WaitlistSection({ upcomingDrop }: WaitlistSectionProps) {
  const { serverOffsetMs, toast } = useStore();
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [preferredSize, setPreferredSize] = useState<"S" | "M" | "L" | "XL">("L");
  const [count, setCount] = useState(upcomingDrop.waitlistCount);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [nowMs, setNowMs] = useState(() => Date.now() + serverOffsetMs);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setNowMs(Date.now() + serverOffsetMs);
    }, 1000);
    return () => window.clearInterval(interval);
  }, [serverOffsetMs]);

  const parts = getCountdownParts(upcomingDrop.startsAt, nowMs);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setStatusMessage(null);
    try {
      const res = await apiRequest<{
        message: string;
        count: number;
        alreadyRegistered: boolean;
      }>("/api/waitlist", {
        method: "POST",
        body: JSON.stringify({
          email,
          phone: phone || undefined,
          dropSlug: upcomingDrop.slug,
          preferredSize,
        }),
      });
      setCount(res.count);
      setStatusMessage(res.message);
      if (!res.alreadyRegistered) {
        setEmail("");
        setPhone("");
      }
      toast(res.alreadyRegistered ? "Already on the list" : "Early access locked", "success");
    } catch (err) {
      toast(err instanceof Error ? err.message : "Could not join waitlist.", "error");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section
      id="waitlist"
      className="w-full border-t border-[var(--ink)] bg-[var(--surface)]"
      aria-label="Upcoming Drop Early Access"
    >
      <div className="mx-auto max-w-[1440px] sm:border-x sm:border-[var(--ink)]">
        {/* Hairline index strip */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border)] bg-white px-4 py-2.5 font-mono text-[10px] tracking-[0.16em] uppercase text-[var(--ink-muted)] sm:px-6">
          <span className="flex items-center gap-2.5">
            <span className="font-semibold text-[var(--ink)]">[05]</span>
            <Bell className="h-3 w-3 text-[var(--ink)]" />
            {upcomingDrop.code} · Early Access Vault
          </span>
          <span className="tabular-nums text-[var(--ink)]">{count} REGISTERED</span>
        </div>

        <div className="grid divide-y divide-[var(--ink)] lg:grid-cols-12 lg:divide-x lg:divide-y-0">
          <div className="flex flex-col justify-between px-4 py-12 sm:px-6 lg:col-span-6 lg:py-16">
            <div>
              <p className="font-mono text-[10px] font-semibold tracking-[0.2em] uppercase text-[var(--signal)]">
                NEXT RELEASE LOCK
              </p>
              <h2 className="mt-4 font-display text-4xl font-bold leading-[0.9] tracking-[-0.04em] uppercase text-[var(--ink)] sm:text-5xl lg:text-6xl">
                {upcomingDrop.name}
              </h2>
              <p className="mt-5 max-w-lg text-sm leading-relaxed text-[var(--ink-muted)]">
                {upcomingDrop.description}
              </p>
            </div>

            <div className="mt-10 grid grid-cols-2 divide-x divide-[var(--ink)] border border-[var(--ink)] bg-white font-mono tabular-nums">
              <div className="px-4 py-4">
                <p className="text-[9px] tracking-[0.18em] uppercase text-[var(--ink-muted)]">
                  Next Unlock
                </p>
                <p className="mt-1 text-lg font-bold text-[var(--ink)]">
                  {parts.days}d {parts.hours}h {parts.minutes}m{" "}
                  <span className="text-[var(--signal)]">{parts.seconds}s</span>
                </p>
              </div>
              <div className="px-4 py-4">
                <p className="text-[9px] tracking-[0.18em] uppercase text-[var(--ink-muted)]">
                  Registered
                </p>
                <p className="mt-1 text-lg font-bold text-[var(--ink)]">{count}</p>
              </div>
            </div>
          </div>

          <div className="bg-white px-4 py-12 sm:px-6 lg:col-span-6 lg:py-16">
            <p className="font-mono text-[10px] tracking-[0.18em] uppercase text-[var(--ink-muted)]">
              Private Password Link · 30 Min Early Access
            </p>
            <h3 className="mt-2 font-display text-2xl font-bold tracking-[-0.03em] uppercase text-[var(--ink)]">
              Reserve Your Drop Alert
            </h3>

            <form onSubmit={handleSubmit} className="mt-8 space-y-5">
              <div className="grid gap-3 sm:grid-cols-2">
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@domain.com *"
                  className="h-11 rounded-none border border-[var(--ink)] bg-white px-3.5 text-sm placeholder:text-neutral-400 focus:border-[var(--signal)] focus:outline-none"
                />
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="WhatsApp / SMS (optional)"
                  className="h-11 rounded-none border border-[var(--ink)] bg-white px-3.5 text-sm placeholder:text-neutral-400 focus:border-[var(--signal)] focus:outline-none"
                />
              </div>

              <div>
                <p className="mb-2 font-mono text-[10px] font-semibold tracking-[0.16em] uppercase text-[var(--ink-muted)]">
                  Preferred Size
                </p>
                <div className="grid grid-cols-4 divide-x divide-[var(--ink)] border border-[var(--ink)]">
                  {(["S", "M", "L", "XL"] as const).map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => setPreferredSize(sz)}
                      className={`cursor-pointer py-2.5 font-mono text-xs font-semibold transition-colors ${
                        preferredSize === sz
                          ? "bg-[var(--ink)] text-white"
                          : "bg-white text-[var(--ink-muted)] hover:bg-[var(--bg)] hover:text-[var(--ink)]"
                      }`}
                    >
                      {sz}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="group flex w-full cursor-pointer items-center justify-center gap-2.5 border border-[var(--ink)] bg-[var(--ink)] py-4 font-mono text-[11px] font-semibold tracking-[0.18em] uppercase text-white transition-colors hover:border-[var(--signal)] hover:bg-[var(--signal)] disabled:opacity-50"
              >
                <span>{submitting ? "Registering..." : "Lock Early Access"}</span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" />
              </button>

              {statusMessage && (
                <p className="border border-emerald-700 bg-emerald-50 px-3.5 py-2.5 font-mono text-[11px] text-emerald-900">
                  {statusMessage}
                </p>
              )}
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
