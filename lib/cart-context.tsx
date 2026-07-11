"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

export interface CartItem {
  slotId: string;
  day: string;
  tableLabel: string;
  gm: string;
  window: string;
  pricePerPersonRM: number;
  isHeavy: boolean;
  minPlayers: number;
  maxPlayers: number;
  remaining: number;
  headcount: number;
}

interface CartContextValue {
  items: CartItem[];
  setHeadcount: (slot: Omit<CartItem, "headcount">, headcount: number) => void;
  removeItem: (slotId: string) => void;
  clear: () => void;
  totalRM: number;
  totalPeeps: number;
}

const CartContext = createContext<CartContextValue | null>(null);
const STORAGE_KEY = "board-peeps-cart";

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) setItems(JSON.parse(raw));
    } catch {
      // ignore corrupt storage
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items, hydrated]);

  const setHeadcount = useCallback(
    (slot: Omit<CartItem, "headcount">, headcount: number) => {
      setItems((prev) => {
        const clamped = Math.min(Math.max(headcount, 0), slot.remaining);
        const existingIndex = prev.findIndex((i) => i.slotId === slot.slotId);

        if (clamped <= 0) {
          return prev.filter((i) => i.slotId !== slot.slotId);
        }

        if (existingIndex === -1) {
          return [...prev, { ...slot, headcount: clamped }];
        }

        const next = [...prev];
        next[existingIndex] = { ...next[existingIndex], ...slot, headcount: clamped };
        return next;
      });
    },
    []
  );

  const removeItem = useCallback((slotId: string) => {
    setItems((prev) => prev.filter((i) => i.slotId !== slotId));
  }, []);

  const clear = useCallback(() => setItems([]), []);

  const totalRM = useMemo(
    () => items.reduce((sum, i) => sum + i.pricePerPersonRM * i.headcount, 0),
    [items]
  );
  const totalPeeps = useMemo(() => items.reduce((sum, i) => sum + i.headcount, 0), [items]);

  const value = useMemo(
    () => ({ items, setHeadcount, removeItem, clear, totalRM, totalPeeps }),
    [items, setHeadcount, removeItem, clear, totalRM, totalPeeps]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
