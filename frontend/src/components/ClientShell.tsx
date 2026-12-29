"use client";

import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { QuickViewDrawer } from "@/components/QuickViewDrawer";
import { CartDrawer } from "@/components/CartDrawer";
import { SizeGuideModal } from "@/components/SizeGuideModal";
import { StoreProvider, useStore } from "@/context/StoreContext";

function ToastViewport() {
  const { toasts } = useStore();
  if (toasts.length === 0) return null;

  return (
    <div className="pointer-events-none fixed bottom-5 left-1/2 z-[60] flex -translate-x-1/2 flex-col items-center gap-2">
      {toasts.map((item) => (
        <div
          key={item.id}
          className={`animate-modal-rise border px-4 py-2.5 font-mono text-[11px] tracking-[0.08em] uppercase shadow-lg ${
            item.tone === "error"
              ? "border-[var(--signal)] bg-[var(--signal)] text-white"
              : item.tone === "success"
              ? "border-[var(--ink)] bg-[var(--ink)] text-white"
              : "border-[var(--border)] bg-white text-[var(--ink)]"
          }`}
        >
          {item.message}
        </div>
      ))}
    </div>
  );
}

export function ClientShell({ children }: { children: React.ReactNode }) {
  return (
    <StoreProvider>
      <div className="flex min-h-screen flex-col">
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
      </div>
      <QuickViewDrawer />
      <CartDrawer />
      <SizeGuideModal />
      <ToastViewport />
    </StoreProvider>
  );
}
