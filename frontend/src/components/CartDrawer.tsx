"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  Minus,
  Plus,
  ShoppingBag,
  Tag,
  Trash2,
  Truck,
  X,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { apiRequest } from "@/lib/api";
import { formatPrice } from "@/lib/format";
import type { OrderRecord, ProductRecord } from "@/lib/types";

export function CartDrawer() {
  const {
    isCartOpen,
    closeCart,
    cart,
    cartLoading,
    currency,
    updateCartItem,
    removeCartItem,
    applyCoupon,
    removeCoupon,
    addToCart,
    clearCartLocalAfterOrder,
    triggerCatalogRefresh,
    toast,
  } = useStore();

  const [step, setStep] = useState<"bag" | "checkout" | "confirmed">("bag");
  const [couponInput, setCouponInput] = useState("");
  const [upsells, setUpsells] = useState<ProductRecord[]>([]);
  const [placedOrder, setPlacedOrder] = useState<OrderRecord | null>(null);
  const [submittingOrder, setSubmittingOrder] = useState(false);

  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    addressLine1: "",
    addressLine2: "",
    city: "",
    state: "",
    postalCode: "",
    country: "India",
    paymentMethod: "COD" as "COD" | "SANDBOX_DEMO",
    notes: "",
  });

  useEffect(() => {
    if (!isCartOpen) {
      if (step === "confirmed") setStep("bag");
      return;
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeCart();
    };
    window.addEventListener("keydown", onKeyDown);

    // Fetch live upsell accessories from MongoDB
    void apiRequest<{ products: ProductRecord[] }>("/api/products?upsell=true&limit=3")
      .then((res) => setUpsells(res.products.filter((p) => !p.soldOut)))
      .catch(() => setUpsells([]));

    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isCartOpen, closeCart, step]);

  if (!isCartOpen) return null;

  const items = cart?.items ?? [];
  const threshold = cart?.freeShippingThresholdInr ?? 4999;
  const remainingFree = cart?.remainingForFreeShippingInr ?? threshold;
  const freeProgressPct = Math.min(100, Math.round(((threshold - remainingFree) / threshold) * 100));

  async function handleCouponSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!couponInput.trim()) return;
    const result = await applyCoupon(couponInput.trim());
    if (result.ok) setCouponInput("");
  }

  async function handlePlaceOrder(e: React.FormEvent) {
    e.preventDefault();
    setSubmittingOrder(true);
    try {
      const response = await apiRequest<{ order: OrderRecord }>("/api/orders", {
        method: "POST",
        body: JSON.stringify({
          paymentMethod: form.paymentMethod,
          customer: {
            fullName: form.fullName,
            email: form.email,
            phone: form.phone,
            addressLine1: form.addressLine1,
            addressLine2: form.addressLine2 || undefined,
            city: form.city,
            state: form.state,
            postalCode: form.postalCode,
            country: form.country,
          },
          notes: form.notes || undefined,
        }),
      });
      setPlacedOrder(response.order);
      setStep("confirmed");
      clearCartLocalAfterOrder();
      triggerCatalogRefresh();
      toast(`Order ${response.order.orderNumber} confirmed`, "success");
    } catch (err) {
      toast(err instanceof Error ? err.message : "Could not complete order.", "error");
    } finally {
      setSubmittingOrder(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping bag"
    >
      <div
        className="animate-fade-in absolute inset-0 bg-black/45 backdrop-blur-[2px]"
        onClick={closeCart}
      />

      <aside className="animate-drawer-right relative flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[var(--border)] px-6 py-4">
          <div className="flex items-center gap-2.5">
            {step === "checkout" && (
              <button
                type="button"
                onClick={() => setStep("bag")}
                className="cursor-pointer p-0.5 text-[var(--ink)] hover:opacity-60"
                aria-label="Back to bag"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
            )}
            <span className="font-mono text-[11px] font-medium tracking-[0.16em] uppercase text-[var(--ink)]">
              {step === "bag" && `Your Bag (${cart?.itemCount ?? 0})`}
              {step === "checkout" && "Express Checkout"}
              {step === "confirmed" && "Order Confirmed"}
            </span>
          </div>

          <button
            type="button"
            onClick={closeCart}
            className="cursor-pointer p-1 text-[var(--ink)] hover:opacity-60"
            aria-label="Close bag"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Free shipping bar */}
        {step === "bag" && items.length > 0 && (
          <div className="border-b border-[var(--border)] bg-[var(--surface)] px-6 py-3">
            <div className="flex items-center gap-2 font-mono text-[10px] tracking-[0.1em] uppercase text-[var(--ink)]">
              <Truck className="h-3.5 w-3.5" />
              {remainingFree === 0 ? (
                <span>Unlocked complimentary express shipping</span>
              ) : (
                <span>
                  Add {formatPrice(remainingFree, currency)} for free express shipping
                </span>
              )}
            </div>
            <div className="mt-2 h-1 w-full bg-[var(--border)]">
              <div
                className="h-full bg-[var(--ink)] transition-all duration-500"
                style={{ width: `${freeProgressPct}%` }}
              />
            </div>
          </div>
        )}

        {/* Drawer body */}
        <div className="drawer-scroll flex-1 overflow-y-auto px-6 py-5">
          {step === "confirmed" && placedOrder ? (
            <div className="py-4">
              <div className="flex items-center gap-3 text-[var(--ink)]">
                <CheckCircle2 className="h-7 w-7 text-emerald-600" strokeWidth={1.75} />
                <div>
                  <p className="font-mono text-[10px] tracking-[0.16em] uppercase text-[var(--ink-muted)]">
                    Inventory Locked in MongoDB
                  </p>
                  <h3 className="font-display text-xl font-semibold">
                    {placedOrder.orderNumber}
                  </h3>
                </div>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-[var(--ink-muted)]">
                Thank you, <span className="font-medium text-[var(--ink)]">{placedOrder.customer.fullName}</span>. Your order has been recorded and live stock has been decremented atomically.
              </p>

              <div className="mt-6 space-y-2 border-y border-[var(--border)] py-4 font-mono text-xs">
                <div className="flex justify-between">
                  <span className="text-[var(--ink-muted)]">Email</span>
                  <span>{placedOrder.customer.email}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[var(--ink-muted)]">Method</span>
                  <span>
                    {placedOrder.paymentMethod === "COD"
                      ? "Cash on Delivery"
                      : "Sandbox Demo (No Charge)"}
                  </span>
                </div>
                <div className="flex justify-between font-semibold text-[var(--ink)]">
                  <span>Total</span>
                  <span>{formatPrice(placedOrder.totalInr, currency)}</span>
                </div>
              </div>

              <div className="mt-6 flex flex-col gap-2.5">
                <Link
                  href={`/orders?orderNumber=${encodeURIComponent(
                    placedOrder.orderNumber
                  )}&email=${encodeURIComponent(placedOrder.customer.email)}`}
                  onClick={closeCart}
                  className="flex w-full items-center justify-center bg-[var(--ink)] py-3.5 font-mono text-[11px] tracking-[0.14em] uppercase text-white"
                >
                  Track This Order
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setStep("bag");
                    closeCart();
                  }}
                  className="w-full cursor-pointer border border-[var(--border)] py-3 font-mono text-[10px] tracking-[0.14em] uppercase text-[var(--ink)]"
                >
                  Continue Browsing
                </button>
              </div>
            </div>
          ) : step === "checkout" ? (
            <form id="dropstreet-checkout-form" onSubmit={handlePlaceOrder} className="space-y-4">
              <p className="border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 text-xs text-[var(--ink-muted)]">
                Real database order flow: stock is verified and decremented atomically in MongoDB. No card is charged.
              </p>

              <div className="grid gap-3">
                <input
                  required
                  placeholder="Full Name *"
                  value={form.fullName}
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                  className="h-10 border border-[var(--border)] px-3 text-sm focus:border-[var(--ink)] focus:outline-none"
                />
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <input
                    required
                    type="email"
                    placeholder="Email *"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="h-10 border border-[var(--border)] px-3 text-sm focus:border-[var(--ink)] focus:outline-none"
                  />
                  <input
                    required
                    placeholder="Phone *"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="h-10 border border-[var(--border)] px-3 text-sm focus:border-[var(--ink)] focus:outline-none"
                  />
                </div>
                <input
                  required
                  placeholder="Street Address *"
                  value={form.addressLine1}
                  onChange={(e) => setForm({ ...form, addressLine1: e.target.value })}
                  className="h-10 border border-[var(--border)] px-3 text-sm focus:border-[var(--ink)] focus:outline-none"
                />
                <input
                  placeholder="Apartment, Suite, Landmark"
                  value={form.addressLine2}
                  onChange={(e) => setForm({ ...form, addressLine2: e.target.value })}
                  className="h-10 border border-[var(--border)] px-3 text-sm focus:border-[var(--ink)] focus:outline-none"
                />
                <div className="grid grid-cols-2 gap-3">
                  <input
                    required
                    placeholder="City *"
                    value={form.city}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                    className="h-10 border border-[var(--border)] px-3 text-sm focus:border-[var(--ink)] focus:outline-none"
                  />
                  <input
                    required
                    placeholder="State *"
                    value={form.state}
                    onChange={(e) => setForm({ ...form, state: e.target.value })}
                    className="h-10 border border-[var(--border)] px-3 text-sm focus:border-[var(--ink)] focus:outline-none"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <input
                    required
                    placeholder="PIN / Postal Code *"
                    value={form.postalCode}
                    onChange={(e) => setForm({ ...form, postalCode: e.target.value })}
                    className="h-10 border border-[var(--border)] px-3 text-sm focus:border-[var(--ink)] focus:outline-none"
                  />
                  <input
                    required
                    placeholder="Country"
                    value={form.country}
                    onChange={(e) => setForm({ ...form, country: e.target.value })}
                    className="h-10 border border-[var(--border)] px-3 text-sm focus:border-[var(--ink)] focus:outline-none"
                  />
                </div>
              </div>

              <div className="pt-2">
                <p className="mb-2 font-mono text-[10px] tracking-[0.16em] uppercase text-[var(--ink-muted)]">
                  Payment Mode
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {(
                    [
                      { id: "COD", label: "Cash on Delivery" },
                      { id: "SANDBOX_DEMO", label: "Demo Confirm" },
                    ] as const
                  ).map((mode) => (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() => setForm({ ...form, paymentMethod: mode.id })}
                      className={`cursor-pointer border py-2.5 font-mono text-[10px] uppercase transition-colors ${
                        form.paymentMethod === mode.id
                          ? "border-[var(--ink)] bg-[var(--ink)] text-white"
                          : "border-[var(--border)] text-[var(--ink-muted)]"
                      }`}
                    >
                      {mode.label}
                    </button>
                  ))}
                </div>
              </div>

              <textarea
                rows={2}
                placeholder="Delivery notes (optional)"
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                className="w-full border border-[var(--border)] p-3 text-sm focus:border-[var(--ink)] focus:outline-none"
              />
            </form>
          ) : items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center py-16 text-center">
              <ShoppingBag className="h-10 w-10 text-neutral-300" strokeWidth={1.25} />
              <p className="mt-4 font-display text-lg text-[var(--ink)]">Your bag is empty</p>
              <p className="mt-1 max-w-xs text-xs text-[var(--ink-muted)]">
                Explore Drop 004 limited-run heavyweight pieces before allocation closes.
              </p>
              <button
                type="button"
                onClick={closeCart}
                className="mt-6 cursor-pointer border border-[var(--ink)] px-6 py-2.5 font-mono text-[10px] tracking-[0.14em] uppercase"
              >
                Explore Drop
              </button>
            </div>
          ) : (
            <div className="space-y-5">
              {/* Line items */}
              {items.map((item) => (
                <div
                  key={item.itemId}
                  className="flex gap-4 border-b border-[var(--border)] pb-5"
                >
                  <Link
                    href={`/products/${item.productSlug}`}
                    onClick={closeCart}
                    className="h-24 w-20 shrink-0 overflow-hidden border border-[var(--border)] bg-[var(--surface)]"
                  >
                    <img
                      src={item.imageUrl}
                      alt={item.name}
                      className="h-full w-full object-cover"
                    />
                  </Link>

                  <div className="flex flex-1 flex-col justify-between">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <Link
                          href={`/products/${item.productSlug}`}
                          onClick={closeCart}
                          className="font-display text-sm font-medium text-[var(--ink)] hover:underline"
                        >
                          {item.name}
                        </Link>
                        <p className="mt-0.5 font-mono text-[10px] uppercase text-[var(--ink-muted)]">
                          {item.color} · Size {item.size}
                        </p>
                        {!item.inStock && (
                          <p className="mt-1 font-mono text-[10px] text-[var(--signal)]">
                            Only {item.availableStock} left — adjust qty
                          </p>
                        )}
                      </div>
                      <p className="font-mono text-xs font-medium tabular-nums">
                        {formatPrice(item.lineTotalInr, currency)}
                      </p>
                    </div>

                    <div className="mt-3 flex items-center justify-between">
                      <div className="flex items-center border border-[var(--border)]">
                        <button
                          type="button"
                          disabled={cartLoading}
                          onClick={() => void updateCartItem(item.itemId, item.quantity - 1)}
                          className="flex h-7 w-7 cursor-pointer items-center justify-center hover:bg-[var(--surface)] disabled:opacity-40"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="w-7 text-center font-mono text-[11px] tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          disabled={cartLoading || item.quantity >= item.availableStock}
                          onClick={() => void updateCartItem(item.itemId, item.quantity + 1)}
                          className="flex h-7 w-7 cursor-pointer items-center justify-center hover:bg-[var(--surface)] disabled:opacity-40"
                          aria-label="Increase quantity"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>

                      <button
                        type="button"
                        disabled={cartLoading}
                        onClick={() => void removeCartItem(item.itemId)}
                        className="cursor-pointer p-1 text-neutral-400 transition-colors hover:text-[var(--signal)]"
                        aria-label={`Remove ${item.name}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}

              {/* Promo code */}
              <div>
                {cart?.coupon ? (
                  <div className="flex items-center justify-between border border-emerald-200 bg-emerald-50/70 px-3 py-2 font-mono text-[11px]">
                    <span className="flex items-center gap-1.5 text-emerald-800">
                      <Tag className="h-3.5 w-3.5" />
                      {cart.coupon.code} applied (-{formatPrice(cart.discountInr, currency)})
                    </span>
                    <button
                      type="button"
                      onClick={() => void removeCoupon()}
                      className="cursor-pointer text-xs text-emerald-800 underline"
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleCouponSubmit} className="flex gap-2">
                    <input
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value)}
                      placeholder="Promo code (try DROP10)"
                      className="h-9 flex-1 border border-[var(--border)] px-3 font-mono text-[11px] uppercase placeholder:normal-case focus:border-[var(--ink)] focus:outline-none"
                    />
                    <button
                      type="submit"
                      disabled={cartLoading || !couponInput.trim()}
                      className="cursor-pointer border border-[var(--ink)] px-4 font-mono text-[10px] tracking-[0.14em] uppercase hover:bg-[var(--ink)] hover:text-white disabled:opacity-40"
                    >
                      Apply
                    </button>
                  </form>
                )}
                {cart?.couponWarning && (
                  <p className="mt-1.5 font-mono text-[10px] text-[var(--signal)]">
                    {cart.couponWarning}
                  </p>
                )}
              </div>

              {/* Cross-sell strip */}
              {upsells.length > 0 && (
                <div className="border-t border-[var(--border)] pt-5">
                  <p className="mb-3 font-mono text-[10px] tracking-[0.16em] uppercase text-[var(--ink-muted)]">
                    Complete The Rotation
                  </p>
                  <div className="space-y-2.5">
                    {upsells.slice(0, 2).map((item) => {
                      const v = item.variants[0];
                      const firstSize = v?.sizes.find((s) => s.stock > 0);
                      if (!v || !firstSize) return null;
                      return (
                        <div
                          key={item._id}
                          className="flex items-center gap-3 border border-[var(--border)] bg-[var(--surface)]/60 p-2"
                        >
                          <img
                            src={v.imageUrl}
                            alt={item.name}
                            className="h-12 w-12 object-cover"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="truncate font-display text-xs font-medium text-[var(--ink)]">
                              {item.name}
                            </p>
                            <p className="font-mono text-[10px] text-[var(--ink-muted)]">
                              {formatPrice(item.priceInr, currency)} · {firstSize.size}
                            </p>
                          </div>
                          <button
                            type="button"
                            disabled={cartLoading}
                            onClick={() =>
                              void addToCart({
                                productSlug: item.slug,
                                color: v.color,
                                size: firstSize.size,
                                quantity: 1,
                                openDrawer: true,
                              })
                            }
                            className="cursor-pointer border border-[var(--ink)] bg-white px-2.5 py-1.5 font-mono text-[9px] uppercase hover:bg-[var(--ink)] hover:text-white"
                          >
                            + Add
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Sticky summary footer */}
        {items.length > 0 && step !== "confirmed" && cart && (
          <div className="border-t border-[var(--border)] bg-white px-6 py-5">
            <div className="space-y-1.5 font-mono text-[11px]">
              <div className="flex justify-between text-[var(--ink-muted)]">
                <span>Subtotal</span>
                <span className="tabular-nums">{formatPrice(cart.subtotalInr, currency)}</span>
              </div>
              {cart.discountInr > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Discount</span>
                  <span className="tabular-nums">-{formatPrice(cart.discountInr, currency)}</span>
                </div>
              )}
              <div className="flex justify-between text-[var(--ink-muted)]">
                <span>Shipping</span>
                <span className="tabular-nums">
                  {cart.shippingInr === 0 ? "FREE" : formatPrice(cart.shippingInr, currency)}
                </span>
              </div>
              <div className="flex justify-between border-t border-[var(--border)] pt-2 text-sm font-semibold text-[var(--ink)]">
                <span>Total (incl. GST)</span>
                <span className="tabular-nums">{formatPrice(cart.totalInr, currency)}</span>
              </div>
            </div>

            {step === "bag" ? (
              <button
                type="button"
                disabled={items.some((i) => !i.inStock)}
                onClick={() => setStep("checkout")}
                className="mt-4 w-full cursor-pointer bg-[var(--ink)] py-4 font-mono text-[11px] font-medium tracking-[0.16em] uppercase text-white transition-colors hover:bg-neutral-800 disabled:cursor-not-allowed disabled:bg-neutral-300"
              >
                Proceed to Checkout
              </button>
            ) : (
              <button
                type="submit"
                form="dropstreet-checkout-form"
                disabled={submittingOrder}
                className="mt-4 w-full cursor-pointer bg-[var(--ink)] py-4 font-mono text-[11px] font-medium tracking-[0.16em] uppercase text-white transition-colors hover:bg-neutral-800 disabled:opacity-50"
              >
                {submittingOrder
                  ? "Locking Stock & Placing Order..."
                  : `Place Order — ${formatPrice(cart.totalInr, currency)}`}
              </button>
            )}
          </div>
        )}
      </aside>
    </div>
  );
}
