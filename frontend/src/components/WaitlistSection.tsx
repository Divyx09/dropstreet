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
      className="border-t border-[var(--border)] bg-[var(--surface)]"
      aria-label="Upcoming Drop Early Access"
    >
      <div className="mx-auto max-w-[1440px] px-4 py-20 sm:px-8 lg:py-24">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-6">
            <span className="inline-flex items-center gap-2 border border-[var(--border)] bg-white px-3 py-1 font-mono text-[10px] tracking-[0.16em] uppercase text-[var(--ink)]">
              <Bell className="h-3 w-3" />
              {upcomingDrop.code} · Early Access Vault
            </span>
            <h2 className="mt-5 font-display text-3xl font-semibold tracking-[-0.03em] text-[var(--ink)] sm:text-5xl">
              {upcomingDrop.name}
            </h2>
            <p className="mt-4 max-w-lg text-sm leading-relaxed text-[var(--ink-muted)]">
              {upcomingDrop.description}
            </p>

            <div className="mt-8 inline-flex items-center gap-6 border border-[var(--border)] bg-white px-5 py-3 font-mono tabular-nums">
              <div>
                <p className="text-[9px] tracking-[0.16em] uppercase text-[var(--ink-muted)]">
                  Next Unlock
                </p>
                <p className="mt-0.5 text-lg font-semibold text-[var(--ink)]">
                  {parts.days}d {parts.hours}h {parts.minutes}m {parts.seconds}s
                </p>
              </div>
              <div className="h-8 w-px bg-[var(--border)]" />
              <div>
                <p className="text-[9px] tracking-[0.16em] uppercase text-[var(--ink-muted)]">
                  Registered
                </p>
                <p className="mt-0.5 text-lg font-semibold text-[var(--ink)]">{count}</p>
              </div>
            </div>
          </div>

          <div className="border border-[var(--border)] bg-white p-6 sm:p-8 lg:col-span-6">
            <p className="font-mono text-[10px] tracking-[0.18em] uppercase text-[var(--ink-muted)]">
              Private Password Link · 30 Min Early Access
            </p>
            <h3 className="mt-2 font-display text-xl font-semibold text-[var(--ink)]">
              Reserve Your Drop Alert
            </h3>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@domain.com *"
                  className="h-11 border border-[var(--border)] px-3.5 text-sm focus:border-[var(--ink)] focus:outline-none"
                />
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="WhatsApp / SMS (optional)"
                  className="h-11 border border-[var(--border)] px-3.5 text-sm focus:border-[var(--ink)] focus:outline-none"
                />
              </div>

              <div>
                <p className="mb-2 font-mono text-[10px] tracking-[0.14em] uppercase text-[var(--ink-muted)]">
                  Preferred Size
                </p>
                <div className="grid grid-cols-4 gap-2">
                  {(["S", "M", "L", "XL"] as const).map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => setPreferredSize(sz)}
                      className={`cursor-pointer border py-2 font-mono text-xs ${
                        preferredSize === sz
                          ? "border-[var(--ink)] bg-[var(--ink)] text-white"
                          : "border-[var(--border)] text-[var(--ink-muted)]"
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
                className="flex w-full cursor-pointer items-center justify-center gap-2 bg-[var(--ink)] py-3.5 font-mono text-[11px] font-medium tracking-[0.16em] uppercase text-white transition-colors hover:bg-neutral-800 disabled:opacity-50"
              >
                <span>{submitting ? "Registering..." : "Lock Early Access"}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>

              {statusMessage && (
                <p className="border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 font-mono text-[11px] text-emerald-800">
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
