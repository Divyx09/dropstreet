"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { PackageCheck, Search } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { apiRequest } from "@/lib/api";
import { formatDateTimeShort, formatPrice } from "@/lib/format";
import type { OrderRecord } from "@/lib/types";

const STEPS = ["confirmed", "packed", "shipped", "delivered"] as const;

function OrderLookupInner() {
  const params = useSearchParams();
  const { currency } = useStore();
  const [orderNumber, setOrderNumber] = useState(params.get("orderNumber") ?? "");
  const [email, setEmail] = useState(params.get("email") ?? "");
  const [order, setOrder] = useState<OrderRecord | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const performLookup = useCallback(async (num: string, mail: string) => {
    setLoading(true);
    setError(null);
    try {
      const qs = new URLSearchParams({ orderNumber: num.trim(), email: mail.trim() });
      const res = await apiRequest<{ order: OrderRecord }>(`/api/orders/track?${qs.toString()}`);
      setOrder(res.order);
    } catch (err) {
      setOrder(null);
      setError(err instanceof Error ? err.message : "Order not found.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const num = params.get("orderNumber");
    const mail = params.get("email");
    if (num && mail) {
      void performLookup(num, mail);
    }
  }, [params, performLookup]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!orderNumber.trim() || !email.trim()) return;
    void performLookup(orderNumber, email);
  }

  const currentStepIdx = order ? STEPS.indexOf(order.status as (typeof STEPS)[number]) : -1;

  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-8 lg:py-24">
      <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-[var(--ink-muted)]">
        Live Fulfillment Lookup
      </p>
      <h1 className="mt-2 font-display text-3xl font-semibold tracking-[-0.03em] text-[var(--ink)] sm:text-4xl">
        Track Your Drop Order
      </h1>
      <p className="mt-2 text-sm text-[var(--ink-muted)]">
        Enter the order code returned at checkout and your email to query MongoDB status updates in real time.
      </p>

      <form
        onSubmit={handleSubmit}
        className="mt-8 grid gap-3 border border-[var(--border)] bg-white p-6 sm:grid-cols-12"
      >
        <input
          required
          placeholder="Order Number (e.g. DS-2026-A1B2C3)"
          value={orderNumber}
          onChange={(e) => setOrderNumber(e.target.value)}
          className="h-11 border border-[var(--border)] px-3.5 font-mono text-xs uppercase placeholder:normal-case focus:border-[var(--ink)] focus:outline-none sm:col-span-5"
        />
        <input
          required
          type="email"
          placeholder="Email used at checkout"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="h-11 border border-[var(--border)] px-3.5 text-sm focus:border-[var(--ink)] focus:outline-none sm:col-span-5"
        />
        <button
          type="submit"
          disabled={loading}
          className="flex h-11 cursor-pointer items-center justify-center gap-2 bg-[var(--ink)] font-mono text-[11px] tracking-[0.14em] uppercase text-white sm:col-span-2"
        >
          <Search className="h-3.5 w-3.5" />
          {loading ? "..." : "Find"}
        </button>
      </form>

      {error && (
        <div className="mt-6 border border-[var(--signal)]/40 bg-red-50/40 p-4 font-mono text-xs text-[var(--signal)]">
          {error}
        </div>
      )}

      {order && (
        <div className="mt-8 border border-[var(--border)] bg-white p-6 sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--border)] pb-5">
            <div>
              <p className="font-mono text-[10px] tracking-[0.16em] uppercase text-[var(--ink-muted)]">
                Order Reference
              </p>
              <h2 className="mt-1 font-mono text-2xl font-semibold text-[var(--ink)]">
                {order.orderNumber}
              </h2>
              <p className="mt-1 font-mono text-[11px] text-[var(--ink-muted)]">
                Placed {formatDateTimeShort(order.createdAt)}
              </p>
            </div>
            <span className="inline-flex items-center gap-2 border border-[var(--ink)] bg-[var(--ink)] px-3 py-1.5 font-mono text-[10px] tracking-[0.16em] uppercase text-white">
              <PackageCheck className="h-3.5 w-3.5" />
              {order.status}
            </span>
          </div>

          {/* Progress steps */}
          {order.status !== "cancelled" && (
            <div className="mt-6 grid grid-cols-4 gap-2">
              {STEPS.map((st, idx) => {
                const active = idx <= currentStepIdx;
                return (
                  <div key={st} className="space-y-2">
                    <div className={`h-1.5 w-full ${active ? "bg-[var(--ink)]" : "bg-[var(--border)]"}`} />
                    <p
                      className={`font-mono text-[9px] tracking-[0.14em] uppercase ${
                        active ? "font-semibold text-[var(--ink)]" : "text-neutral-400"
                      }`}
                    >
                      {st}
                    </p>
                  </div>
                );
              })}
            </div>
          )}

          {/* Items */}
          <div className="mt-8 space-y-4">
            {order.items.map((item, idx) => (
              <div
                key={`${item.sku}-${idx}`}
                className="flex items-center gap-4 border-b border-[var(--border)] pb-4 last:border-b-0"
              >
                <img
                  src={item.imageUrl}
                  alt={item.name}
                  className="h-16 w-14 border border-[var(--border)] object-cover"
                />
                <div className="flex-1">
                  <p className="font-display text-sm font-medium">{item.name}</p>
                  <p className="font-mono text-[10px] uppercase text-[var(--ink-muted)]">
                    {item.color} · Size {item.size} · Qty {item.quantity}
                  </p>
                </div>
                <p className="font-mono text-xs tabular-nums">
                  {formatPrice(item.lineTotalInr, currency)}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-6 grid gap-6 border-t border-[var(--border)] pt-6 sm:grid-cols-2">
            <div className="text-xs text-[var(--ink-muted)]">
              <p className="font-mono text-[10px] tracking-[0.14em] uppercase text-[var(--ink)]">
                Shipping To
              </p>
              <p className="mt-2 font-medium text-[var(--ink)]">{order.customer.fullName}</p>
              <p>{order.customer.addressLine1}</p>
              {order.customer.addressLine2 && <p>{order.customer.addressLine2}</p>}
              <p>
                {order.customer.city}, {order.customer.state} {order.customer.postalCode}
              </p>
              <p>{order.customer.country}</p>
            </div>

            <div className="space-y-1.5 font-mono text-xs">
              <div className="flex justify-between text-[var(--ink-muted)]">
                <span>Subtotal</span>
                <span>{formatPrice(order.subtotalInr, currency)}</span>
              </div>
              {order.discountInr > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Promo ({order.couponCode})</span>
                  <span>-{formatPrice(order.discountInr, currency)}</span>
                </div>
              )}
              <div className="flex justify-between text-[var(--ink-muted)]">
                <span>Shipping</span>
                <span>{order.shippingInr === 0 ? "FREE" : formatPrice(order.shippingInr, currency)}</span>
              </div>
              <div className="flex justify-between border-t border-[var(--border)] pt-2 text-sm font-semibold text-[var(--ink)]">
                <span>Total</span>
                <span>{formatPrice(order.totalInr, currency)}</span>
              </div>
            </div>
          </div>

          {order.statusHistory.length > 0 && (
            <div className="mt-6 border-t border-[var(--border)] pt-5">
              <p className="mb-3 font-mono text-[10px] tracking-[0.14em] uppercase text-[var(--ink-muted)]">
                Activity Log
              </p>
              <ul className="space-y-2 text-xs">
                {order.statusHistory.map((entry, idx) => (
                  <li key={idx} className="flex items-start justify-between gap-4">
                    <span>
                      <span className="font-mono uppercase text-[var(--ink)]">{entry.status}</span>{" "}
                      — <span className="text-[var(--ink-muted)]">{entry.note}</span>
                    </span>
                    <span className="shrink-0 font-mono text-[10px] text-neutral-400">
                      {formatDateTimeShort(entry.timestamp)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function OrdersPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-3xl px-4 py-16 font-mono text-xs uppercase">Loading tracker...</div>}>
      <OrderLookupInner />
    </Suspense>
  );
}
