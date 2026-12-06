"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, CircleAlert, X } from "lucide-react";
import type { ClientCart } from "@/lib/cart-engine";

type CartAction = { action: string; variantId?: string; quantity?: number; code?: string; method?: string };
type Notice = { type: "success" | "error"; message: string } | null;
type CartContextValue = {
  cart: ClientCart | null;
  loading: boolean;
  busy: boolean;
  drawerOpen: boolean;
  setDrawerOpen: (open: boolean) => void;
  mutate: (payload: CartAction) => Promise<boolean>;
  add: (variantId: string, quantity?: number) => Promise<boolean>;
  notify: (message: string, type?: "success" | "error") => void;
  refresh: () => Promise<void>;
};

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<ClientCart | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [notice, setNotice] = useState<Notice>(null);

  const notify = useCallback((message: string, type: "success" | "error" = "success") => {
    setNotice({ message, type });
  }, []);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(null), 4200);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const refresh = useCallback(async () => {
    try {
      const response = await fetch("/api/cart", { cache: "no-store" });
      const data = await response.json();
      if (data.cart) setCart(data.cart);
    } catch {
      notify("ارتباط با سبد خرید برقرار نشد.", "error");
    } finally {
      setLoading(false);
    }
  }, [notify]);

  useEffect(() => { void refresh(); }, [refresh]);

  const mutate = useCallback(async (payload: CartAction) => {
    setBusy(true);
    try {
      const response = await fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "تغییر سبد ممکن نشد.");
      setCart(data.cart);
      return true;
    } catch (error) {
      notify(error instanceof Error ? error.message : "تغییر سبد ممکن نشد.", "error");
      return false;
    } finally {
      setBusy(false);
    }
  }, [notify]);

  const add = useCallback(async (variantId: string, quantity = 1) => {
    const success = await mutate({ action: "add", variantId, quantity });
    if (success) {
      setDrawerOpen(true);
      notify("به سبد خرید شما اضافه شد.");
    }
    return success;
  }, [mutate, notify]);

  const value = useMemo(() => ({ cart, loading, busy, drawerOpen, setDrawerOpen, mutate, add, notify, refresh }), [cart, loading, busy, drawerOpen, mutate, add, notify, refresh]);

  return (
    <CartContext.Provider value={value}>
      {children}
      <AnimatePresence>
        {notice && (
          <motion.div className={`toast ${notice.type}`} role="status" initial={{ opacity: 0, y: 24, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 12, scale: 0.98 }}>
            {notice.type === "success" ? <Check size={18} /> : <CircleAlert size={18} />}
            <span>{notice.message}</span>
            <button aria-label="بستن پیام" onClick={() => setNotice(null)}><X size={16} /></button>
          </motion.div>
        )}
      </AnimatePresence>
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used within CartProvider");
  return context;
}
