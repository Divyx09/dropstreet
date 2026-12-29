"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { apiRequest, ApiError, setStoredSessionId } from "@/lib/api";
import type { CartSummary, CurrencyCode, ProductRecord } from "@/lib/types";

export interface ToastItem {
  id: number;
  message: string;
  tone: "default" | "error" | "success";
}

interface StoreContextValue {
  currency: CurrencyCode;
  setCurrency: (code: CurrencyCode) => void;
  serverOffsetMs: number;
  syncServerTime: (serverTimeIso?: string) => void;
  cart: CartSummary | null;
  cartLoading: boolean;
  cartError: string | null;
  refreshCart: () => Promise<void>;
  addToCart: (input: {
    productSlug: string;
    color: string;
    size: string;
    quantity?: number;
    openDrawer?: boolean;
  }) => Promise<boolean>;
  updateCartItem: (itemId: string, quantity: number) => Promise<void>;
  removeCartItem: (itemId: string) => Promise<void>;
  applyCoupon: (code: string) => Promise<{ ok: boolean; message?: string }>;
  removeCoupon: () => Promise<void>;
  clearCartLocalAfterOrder: (newSummary?: CartSummary) => void;
  isCartOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  quickViewProduct: ProductRecord | null;
  quickViewLoading: boolean;
  openQuickView: (productOrSlug: ProductRecord | string) => Promise<void>;
  closeQuickView: () => void;
  sizeGuideCategory: "Hoodies" | "Tees" | "Outerwear" | "Bottoms" | null;
  openSizeGuide: (category?: "Hoodies" | "Tees" | "Outerwear" | "Bottoms") => void;
  closeSizeGuide: () => void;
  catalogRefreshTick: number;
  triggerCatalogRefresh: () => void;
  toast: (message: string, tone?: ToastItem["tone"]) => void;
  toasts: ToastItem[];
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [currency, setCurrencyState] = useState<CurrencyCode>("INR");
  const [serverOffsetMs, setServerOffsetMs] = useState(0);
  const [cart, setCart] = useState<CartSummary | null>(null);
  const [cartLoading, setCartLoading] = useState(false);
  const [cartError, setCartError] = useState<string | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<ProductRecord | null>(null);
  const [quickViewLoading, setQuickViewLoading] = useState(false);
  const [sizeGuideCategory, setSizeGuideCategory] = useState<
    "Hoodies" | "Tees" | "Outerwear" | "Bottoms" | null
  >(null);
  const [catalogRefreshTick, setCatalogRefreshTick] = useState(0);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const toastCounter = useRef(0);

  const toast = useCallback((message: string, tone: ToastItem["tone"] = "default") => {
    const id = ++toastCounter.current;
    setToasts((prev) => [...prev.slice(-2), { id, message, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 3400);
  }, []);

  const syncServerTime = useCallback((serverTimeIso?: string) => {
    if (!serverTimeIso) return;
    const serverMs = Date.parse(serverTimeIso);
    if (!Number.isNaN(serverMs)) {
      setServerOffsetMs(serverMs - Date.now());
    }
  }, []);

  const setCurrency = useCallback((code: CurrencyCode) => {
    setCurrencyState(code);
    if (typeof window !== "undefined") {
      window.localStorage.setItem("dropstreet_currency", code);
    }
  }, []);

  const refreshCart = useCallback(async () => {
    setCartLoading(true);
    setCartError(null);
    try {
      const summary = await apiRequest<CartSummary>("/api/cart");
      if (summary.sessionId) setStoredSessionId(summary.sessionId);
      syncServerTime(summary.serverTime);
      setCart(summary);
    } catch (error) {
      setCartError(error instanceof Error ? error.message : "Could not load your bag.");
    } finally {
      setCartLoading(false);
    }
  }, [syncServerTime]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const saved = window.localStorage.getItem("dropstreet_currency");
      if (saved === "INR" || saved === "USD") setCurrencyState(saved);
    }
    void refreshCart();
  }, [refreshCart]);

  const addToCart = useCallback(
    async ({
      productSlug,
      color,
      size,
      quantity = 1,
      openDrawer = true,
    }: {
      productSlug: string;
      color: string;
      size: string;
      quantity?: number;
      openDrawer?: boolean;
    }) => {
      try {
        setCartLoading(true);
        const summary = await apiRequest<CartSummary>("/api/cart/items", {
          method: "POST",
          body: JSON.stringify({ productSlug, color, size, quantity }),
        });
        if (summary.sessionId) setStoredSessionId(summary.sessionId);
        syncServerTime(summary.serverTime);
        setCart(summary);
        setCartError(null);
        if (openDrawer) {
          setQuickViewProduct(null);
          setIsCartOpen(true);
        } else {
          toast("Added to bag", "success");
        }
        return true;
      } catch (error) {
        const message =
          error instanceof ApiError ? error.message : "Failed to add item to bag.";
        toast(message, "error");
        return false;
      } finally {
        setCartLoading(false);
      }
    },
    [syncServerTime, toast]
  );

  const updateCartItem = useCallback(
    async (itemId: string, quantity: number) => {
      try {
        setCartLoading(true);
        const summary = await apiRequest<CartSummary>(`/api/cart/items/${itemId}`, {
          method: "PATCH",
          body: JSON.stringify({ quantity }),
        });
        setCart(summary);
        setCartError(null);
      } catch (error) {
        toast(error instanceof Error ? error.message : "Unable to update quantity.", "error");
      } finally {
        setCartLoading(false);
      }
    },
    [toast]
  );

  const removeCartItem = useCallback(
    async (itemId: string) => {
      try {
        setCartLoading(true);
        const summary = await apiRequest<CartSummary>(`/api/cart/items/${itemId}`, {
          method: "DELETE",
        });
        setCart(summary);
      } catch (error) {
        toast(error instanceof Error ? error.message : "Unable to remove item.", "error");
      } finally {
        setCartLoading(false);
      }
    },
    [toast]
  );

  const applyCoupon = useCallback(
    async (code: string) => {
      try {
        setCartLoading(true);
        const summary = await apiRequest<CartSummary>("/api/cart/coupon", {
          method: "POST",
          body: JSON.stringify({ code }),
        });
        setCart(summary);
        toast(`Applied code ${code.toUpperCase()}`, "success");
        return { ok: true };
      } catch (error) {
        const message = error instanceof Error ? error.message : "Invalid promo code.";
        toast(message, "error");
        return { ok: false, message };
      } finally {
        setCartLoading(false);
      }
    },
    [toast]
  );

  const removeCoupon = useCallback(async () => {
    try {
      setCartLoading(true);
      const summary = await apiRequest<CartSummary>("/api/cart/coupon", {
        method: "DELETE",
      });
      setCart(summary);
    } catch (error) {
      toast(error instanceof Error ? error.message : "Unable to remove promo code.", "error");
    } finally {
      setCartLoading(false);
    }
  }, [toast]);

  const clearCartLocalAfterOrder = useCallback(
    (newSummary?: CartSummary) => {
      if (newSummary) {
        setCart(newSummary);
      } else {
        void refreshCart();
      }
    },
    [refreshCart]
  );

  const openQuickView = useCallback(
    async (productOrSlug: ProductRecord | string) => {
      if (typeof productOrSlug !== "string") {
        setQuickViewProduct(productOrSlug);
        return;
      }
      setQuickViewLoading(true);
      try {
        const data = await apiRequest<{ product: ProductRecord; serverTime: string }>(
          `/api/products/${productOrSlug}`
        );
        syncServerTime(data.serverTime);
        setQuickViewProduct(data.product);
      } catch (error) {
        toast(error instanceof Error ? error.message : "Could not load piece details.", "error");
      } finally {
        setQuickViewLoading(false);
      }
    },
    [syncServerTime, toast]
  );

  const triggerCatalogRefresh = useCallback(() => {
    setCatalogRefreshTick((prev) => prev + 1);
  }, []);

  const value = useMemo<StoreContextValue>(
    () => ({
      currency,
      setCurrency,
      serverOffsetMs,
      syncServerTime,
      cart,
      cartLoading,
      cartError,
      refreshCart,
      addToCart,
      updateCartItem,
      removeCartItem,
      applyCoupon,
      removeCoupon,
      clearCartLocalAfterOrder,
      isCartOpen,
      openCart: () => setIsCartOpen(true),
      closeCart: () => setIsCartOpen(false),
      quickViewProduct,
      quickViewLoading,
      openQuickView,
      closeQuickView: () => setQuickViewProduct(null),
      sizeGuideCategory,
      openSizeGuide: (cat = "Hoodies") => setSizeGuideCategory(cat),
      closeSizeGuide: () => setSizeGuideCategory(null),
      catalogRefreshTick,
      triggerCatalogRefresh,
      toast,
      toasts,
    }),
    [
      currency,
      setCurrency,
      serverOffsetMs,
      syncServerTime,
      cart,
      cartLoading,
      cartError,
      refreshCart,
      addToCart,
      updateCartItem,
      removeCartItem,
      applyCoupon,
      removeCoupon,
      clearCartLocalAfterOrder,
      isCartOpen,
      quickViewProduct,
      quickViewLoading,
      openQuickView,
      sizeGuideCategory,
      catalogRefreshTick,
      triggerCatalogRefresh,
      toast,
      toasts,
    ]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider.");
  return ctx;
}
