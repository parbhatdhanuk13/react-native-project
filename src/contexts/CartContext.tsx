import React, { createContext, useContext, useMemo, useState } from "react";
import { CartItem } from "../types/types";

type CartCtx = {
  items: CartItem[];
  add: (item: CartItem) => void;
  remove: (code: string) => void;
  setQty: (code: string, qty: number) => void;
  clear: () => void;
  subtotal: number;
  count: number;
};

const Ctx = createContext<CartCtx>(null as any);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);

  const add = (item: CartItem) =>
    setItems((prev) => {
      const i = prev.findIndex((p) => p.code === item.code);
      if (i === -1) return [...prev, item];
      const next = [...prev];
      next[i] = { ...next[i], quantity: next[i].quantity + item.quantity };
      return next;
    });

  const remove = (code: string) =>
    setItems((prev) => prev.filter((p) => p.code !== code));

  const setQty = (code: string, qty: number) =>
    setItems((prev) =>
      qty <= 0
        ? prev.filter((p) => p.code !== code)
        : prev.map((p) => (p.code === code ? { ...p, quantity: qty } : p))
    );

  const clear = () => setItems([]);

  const subtotal = useMemo(
    () => items.reduce((s, i) => s + i.price * i.quantity, 0),
    [items]
  );
  const count = useMemo(
    () => items.reduce((s, i) => s + i.quantity, 0),
    [items]
  );

  return (
    <Ctx.Provider value={{ items, add, remove, setQty, clear, subtotal, count }}>
      {children}
    </Ctx.Provider>
  );
}

export const useCart = () => useContext(Ctx);