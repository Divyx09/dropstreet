"use client";

import { useCallback, useEffect, useState } from "react";
import { LogOut, RefreshCw, Shield } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { apiRequest, getAdminToken, setAdminToken } from "@/lib/api";
import { formatDateTimeShort, formatPrice } from "@/lib/format";
import type { DropRecord, OrderRecord, OrderStatus, ProductRecord, WaitlistEntryRecord } from "@/lib/types";

interface AdminOverview {
  serverTime: string;
  metrics: {
    orderCount: number;
    grossRevenueInr: number;
    waitlistCount: number;
    productCount: number;
    totalUnitsRemaining: number;
    totalUnitsInitial: number;
  };
  drops: DropRecord[];
  products: ProductRecord[];
  orders: OrderRecord[];
  waitlist: WaitlistEntryRecord[];
}

export default function AdminPage() {
  const { currency, toast, triggerCatalogRefresh } = useStore();
  const [token, setToken] = useState<string | null>(null);
  const [password, setPassword] = useState("");
  const [authConfigured, setAuthConfigured] = useState<boolean | null>(null);
  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [loading, setLoading] = useState(false);
  const [tab, setTab] = useState<"drops" | "inventory" | "orders" | "waitlist">("drops");
  const [error, setError] = useState<string | null>(null);

  const loadOverview = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiRequest<AdminOverview>("/api/admin/overview", {
        useAdminAuth: true,
      });
      setOverview(data);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to load admin console.";
      setError(message);
      if (message.toLowerCase().includes("token") || message.toLowerCase().includes("unauthorized")) {
        setAdminToken(null);
        setToken(null);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void apiRequest<{ configured: boolean }>("/api/admin/config")
      .then((res) => setAuthConfigured(res.configured))
      .catch(() => setAuthConfigured(false));

    const stored = getAdminToken();
    if (stored) {
      setToken(stored);
      void loadOverview();
    }
  }, [loadOverview]);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await apiRequest<{ token: string }>("/api/admin/login", {
        method: "POST",
        body: JSON.stringify({ password }),
      });
      setAdminToken(res.token);
      setToken(res.token);
      setPassword("");
      await loadOverview();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sign-in failed.");
    } finally {
      setLoading(false);
    }
  }

  async function extendDrop(dropId: string, hoursFromNow: number) {
    try {
      const endsAt = new Date(Date.now() + hoursFromNow * 60 * 60 * 1000).toISOString();
      await apiRequest(`/api/admin/drops/${dropId}`, {
        method: "PATCH",
        useAdminAuth: true,
        body: JSON.stringify({
          startsAt: new Date(Date.now() - 60 * 60 * 1000).toISOString(),
          endsAt,
          isArchive: false,
        }),
      });
      toast(`Drop countdown reset to +${hoursFromNow}h`, "success");
      await loadOverview();
      triggerCatalogRefresh();
    } catch (err) {
      toast(err instanceof Error ? err.message : "Update failed.", "error");
    }
  }

  async function adjustStock(productId: string, color: string, size: string, nextStock: number) {
    if (nextStock < 0) return;
    try {
      await apiRequest(`/api/admin/products/${productId}/stock`, {
        method: "PATCH",
        useAdminAuth: true,
        body: JSON.stringify({ color, size, stock: nextStock }),
      });
      toast(`Stock updated (${size}: ${nextStock})`, "success");
      await loadOverview();
      triggerCatalogRefresh();
    } catch (err) {
      toast(err instanceof Error ? err.message : "Stock update failed.", "error");
    }
  }

  async function updateOrderStatus(orderId: string, status: OrderStatus) {
    try {
      await apiRequest(`/api/admin/orders/${orderId}/status`, {
        method: "PATCH",
        useAdminAuth: true,
        body: JSON.stringify({ status }),
      });
      toast(`Order marked ${status}`, "success");
      await loadOverview();
    } catch (err) {
      toast(err instanceof Error ? err.message : "Status update failed.", "error");
    }
  }

  if (!token) {
    return (
      <div className="mx-auto flex min-h-[70vh] max-w-md flex-col justify-center px-4 py-16">
        <div className="border border-[var(--border)] bg-white p-8">
          <div className="flex items-center gap-2 font-mono text-[10px] tracking-[0.18em] uppercase text-[var(--ink-muted)]">
            <Shield className="h-3.5 w-3.5 text-[var(--ink)]" />
            Protected Console
          </div>
          <h1 className="mt-3 font-display text-2xl font-semibold text-[var(--ink)]">
            DropStreet Ops
          </h1>
          <p className="mt-2 text-xs leading-relaxed text-[var(--ink-muted)]">
            Manage live drop countdown windows, per-size inventory, order fulfillment statuses, and early-access waitlists directly in MongoDB.
          </p>

          {authConfigured === false && (
            <div className="mt-4 border border-amber-300 bg-amber-50 p-3 font-mono text-[10px] text-amber-900">
              ADMIN_PASSWORD and JWT_SECRET are not set in the backend environment yet.
            </div>
          )}

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <input
              required
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Admin Password"
              className="h-11 w-full border border-[var(--border)] px-3.5 text-sm focus:border-[var(--ink)] focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading}
              className="w-full cursor-pointer bg-[var(--ink)] py-3.5 font-mono text-[11px] tracking-[0.16em] uppercase text-white disabled:opacity-50"
            >
              {loading ? "Signing In..." : "Enter Ops Console"}
            </button>
          </form>

          {error && <p className="mt-4 font-mono text-[11px] text-[var(--signal)]">{error}</p>}
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border)] pb-6">
        <div>
          <p className="font-mono text-[10px] tracking-[0.18em] uppercase text-[var(--ink-muted)]">
            Live Database Control Panel
          </p>
          <h1 className="mt-1 font-display text-3xl font-semibold text-[var(--ink)]">
            DropStreet Ops
          </h1>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => void loadOverview()}
            className="inline-flex cursor-pointer items-center gap-2 border border-[var(--border)] bg-white px-3.5 py-2 font-mono text-[10px] uppercase hover:border-[var(--ink)]"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Refresh
          </button>
          <button
            type="button"
            onClick={() => {
              setAdminToken(null);
              setToken(null);
              setOverview(null);
            }}
            className="inline-flex cursor-pointer items-center gap-2 border border-[var(--ink)] px-3.5 py-2 font-mono text-[10px] uppercase"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>
      </div>

      {overview && (
        <>
          {/* Metrics */}
          <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {[
              { label: "Gross Revenue", value: formatPrice(overview.metrics.grossRevenueInr, currency) },
              { label: "Orders Placed", value: String(overview.metrics.orderCount) },
              {
                label: "Remaining Stock",
                value: `${overview.metrics.totalUnitsRemaining} / ${overview.metrics.totalUnitsInitial}`,
              },
              { label: "Waitlist Leads", value: String(overview.metrics.waitlistCount) },
            ].map((card) => (
              <div key={card.label} className="border border-[var(--border)] bg-white p-5">
                <p className="font-mono text-[10px] tracking-[0.14em] uppercase text-[var(--ink-muted)]">
                  {card.label}
                </p>
                <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-[var(--ink)]">
                  {card.value}
                </p>
              </div>
            ))}
          </div>

          {/* Tabs */}
          <div className="mt-10 flex flex-wrap gap-2 border-b border-[var(--border)] pb-3">
            {(["drops", "inventory", "orders", "waitlist"] as const).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setTab(key)}
                className={`cursor-pointer border px-4 py-2 font-mono text-[10px] tracking-[0.14em] uppercase ${
                  tab === key
                    ? "border-[var(--ink)] bg-[var(--ink)] text-white"
                    : "border-[var(--border)] bg-white text-[var(--ink-muted)]"
                }`}
              >
                {key}
              </button>
            ))}
          </div>

          {tab === "drops" && (
            <div className="mt-6 grid gap-4 md:grid-cols-2">
              {overview.drops.map((drop) => (
                <div key={drop._id} className="border border-[var(--border)] bg-white p-6">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-mono text-[10px] uppercase text-[var(--ink-muted)]">
                        {drop.code} · {drop.isFeatured ? "Featured" : "Scheduled"}
                      </p>
                      <h3 className="mt-1 font-display text-xl font-semibold">{drop.name}</h3>
                    </div>
                  </div>
                  <div className="mt-4 space-y-1 font-mono text-[11px] text-[var(--ink-muted)]">
                    <p>Starts: {formatDateTimeShort(drop.startsAt)}</p>
                    <p>Ends: {formatDateTimeShort(drop.endsAt)}</p>
                  </div>
                  <div className="mt-5 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => void extendDrop(drop._id, 24)}
                      className="cursor-pointer border border-[var(--ink)] px-3 py-1.5 font-mono text-[10px] uppercase hover:bg-[var(--ink)] hover:text-white"
                    >
                      Go Live (24h)
                    </button>
                    <button
                      type="button"
                      onClick={() => void extendDrop(drop._id, 72)}
                      className="cursor-pointer border border-[var(--border)] px-3 py-1.5 font-mono text-[10px] uppercase hover:border-[var(--ink)]"
                    >
                      Set 72h Window
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {tab === "inventory" && (
            <div className="mt-6 overflow-x-auto border border-[var(--border)] bg-white">
              <table className="w-full text-left font-mono text-xs">
                <thead className="border-b border-[var(--border)] bg-[var(--surface)] text-[10px] uppercase text-[var(--ink-muted)]">
                  <tr>
                    <th className="px-4 py-3">SKU</th>
                    <th className="px-4 py-3">Product</th>
                    <th className="px-4 py-3">Colorway</th>
                    <th className="px-4 py-3">Sizes (Click to adjust)</th>
                  </tr>
                </thead>
                <tbody>
                  {overview.products.flatMap((product) =>
                    product.variants.map((variant) => (
                      <tr
                        key={`${product._id}-${variant.color}`}
                        className="border-b border-[var(--border)] last:border-b-0"
                      >
                        <td className="px-4 py-3 text-[var(--ink-muted)]">{product.sku}</td>
                        <td className="px-4 py-3 font-sans font-medium text-[var(--ink)]">
                          {product.name}
                        </td>
                        <td className="px-4 py-3">{variant.color}</td>
                        <td className="px-4 py-3">
                          <div className="flex flex-wrap gap-2">
                            {variant.sizes.map((s) => (
                              <div
                                key={s.size}
                                className="flex items-center gap-1 border border-[var(--border)] px-2 py-1"
                              >
                                <span className="font-semibold">{s.size}:</span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    void adjustStock(product._id, variant.color, s.size, s.stock - 1)
                                  }
                                  className="cursor-pointer px-1 text-neutral-500 hover:text-[var(--ink)]"
                                >
                                  -
                                </button>
                                <span
                                  className={`min-w-[18px] text-center tabular-nums ${
                                    s.stock === 0 ? "text-[var(--signal)]" : ""
                                  }`}
                                >
                                  {s.stock}
                                </span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    void adjustStock(product._id, variant.color, s.size, s.stock + 1)
                                  }
                                  className="cursor-pointer px-1 text-neutral-500 hover:text-[var(--ink)]"
                                >
                                  +
                                </button>
                              </div>
                            ))}
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}

          {tab === "orders" && (
            <div className="mt-6 overflow-x-auto border border-[var(--border)] bg-white">
              <table className="w-full text-left font-mono text-xs">
                <thead className="border-b border-[var(--border)] bg-[var(--surface)] text-[10px] uppercase text-[var(--ink-muted)]">
                  <tr>
                    <th className="px-4 py-3">Order #</th>
                    <th className="px-4 py-3">Customer</th>
                    <th className="px-4 py-3">Items</th>
                    <th className="px-4 py-3">Total</th>
                    <th className="px-4 py-3">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {overview.orders.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-4 py-8 text-center text-[var(--ink-muted)]">
                        No orders placed yet.
                      </td>
                    </tr>
                  ) : (
                    overview.orders.map((order) => (
                      <tr key={order._id} className="border-b border-[var(--border)] last:border-b-0">
                        <td className="px-4 py-3 font-semibold">{order.orderNumber}</td>
                        <td className="px-4 py-3 font-sans">
                          {order.customer.fullName}
                          <div className="font-mono text-[10px] text-[var(--ink-muted)]">
                            {order.customer.email}
                          </div>
                        </td>
                        <td className="px-4 py-3">{order.items.reduce((a, b) => a + b.quantity, 0)} pcs</td>
                        <td className="px-4 py-3 tabular-nums">
                          {formatPrice(order.totalInr, currency)}
                        </td>
                        <td className="px-4 py-3">
                          <select
                            value={order.status}
                            onChange={(e) =>
                              void updateOrderStatus(order._id, e.target.value as OrderStatus)
                            }
                            className="cursor-pointer border border-[var(--border)] bg-white px-2 py-1 font-mono text-[10px] uppercase"
                          >
                            {(["confirmed", "packed", "shipped", "delivered", "cancelled"] as const).map(
                              (st) => (
                                <option key={st} value={st}>
                                  {st}
                                </option>
                              )
                            )}
                          </select>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}

          {tab === "waitlist" && (
            <div className="mt-6 overflow-x-auto border border-[var(--border)] bg-white">
              <table className="w-full text-left font-mono text-xs">
                <thead className="border-b border-[var(--border)] bg-[var(--surface)] text-[10px] uppercase text-[var(--ink-muted)]">
                  <tr>
                    <th className="px-4 py-3">Email</th>
                    <th className="px-4 py-3">Drop</th>
                    <th className="px-4 py-3">Size</th>
                    <th className="px-4 py-3">Joined</th>
                  </tr>
                </thead>
                <tbody>
                  {overview.waitlist.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="px-4 py-8 text-center text-[var(--ink-muted)]">
                        No waitlist subscribers yet.
                      </td>
                    </tr>
                  ) : (
                    overview.waitlist.map((entry) => (
                      <tr key={entry._id} className="border-b border-[var(--border)] last:border-b-0">
                        <td className="px-4 py-3">{entry.email}</td>
                        <td className="px-4 py-3 uppercase">{entry.dropSlug}</td>
                        <td className="px-4 py-3">{entry.preferredSize || "—"}</td>
                        <td className="px-4 py-3 text-[var(--ink-muted)]">
                          {formatDateTimeShort(entry.createdAt)}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </div>
  );
}
