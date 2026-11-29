"use client";

import * as React from "react";
import { ORDER_LIMITS } from "@/data/products";

/**
 * Client cart, persisted to localStorage. Holds ONLY what fulfilment needs:
 * product, Nakshatra slug, optional recipient name and quantity. Never birth
 * details. Prices are not stored — the server prices every order.
 */
export interface CartItem {
  id: string;
  productId: string;
  nakshatraSlug: string;
  recipientName?: string;
  quantity: number;
}

interface CartContextValue {
  items: CartItem[];
  hydrated: boolean;
  totalKits: number;
  add: (items: Omit<CartItem, "id">[]) => { added: number; limited: boolean };
  update: (id: string, patch: Partial<Omit<CartItem, "id">>) => void;
  remove: (id: string) => void;
  clear: () => void;
}

const STORAGE_KEY = "sn-cart-v1";
const CartContext = React.createContext<CartContextValue | null>(null);

function newId() {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function sanitize(value: unknown): CartItem[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter(
      (v): v is CartItem =>
        v && typeof v === "object" && typeof v.id === "string" && typeof v.productId === "string" &&
        typeof v.nakshatraSlug === "string" && Number.isInteger(v.quantity) && v.quantity > 0,
    )
    .slice(0, ORDER_LIMITS.maxLines)
    .map((v) => ({
      id: v.id,
      productId: v.productId,
      nakshatraSlug: v.nakshatraSlug,
      recipientName: typeof v.recipientName === "string" ? v.recipientName.slice(0, 60) : undefined,
      quantity: Math.min(v.quantity, ORDER_LIMITS.maxQuantityPerLine),
    }));
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = React.useState<CartItem[]>([]);
  const [hydrated, setHydrated] = React.useState(false);

  React.useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      // eslint-disable-next-line react-hooks/set-state-in-effect -- hydrate from storage once on mount
      if (raw) setItems(sanitize(JSON.parse(raw)));
    } catch {
      /* storage unavailable — start empty */
    }
    setHydrated(true);
  }, []);

  React.useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      /* ignore */
    }
  }, [items, hydrated]);

  // Keep tabs in sync.
  React.useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key !== STORAGE_KEY) return;
      try {
        setItems(sanitize(JSON.parse(e.newValue ?? "[]")));
      } catch {
        /* ignore */
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const value = React.useMemo<CartContextValue>(() => {
    const totalKits = items.reduce((s, i) => s + i.quantity, 0);
    return {
      items,
      hydrated,
      totalKits,
      add(newItems) {
        let added = 0;
        let limited = false;
        {
          const next = items.map((i) => ({ ...i }));
          let kits = next.reduce((s, i) => s + i.quantity, 0);
          for (const item of newItems) {
            const name = item.recipientName?.trim() || undefined;
            const existing = next.find(
              (i) => i.productId === item.productId && i.nakshatraSlug === item.nakshatraSlug && (i.recipientName ?? "") === (name ?? ""),
            );
            const qty = Math.max(1, Math.min(item.quantity, ORDER_LIMITS.maxQuantityPerLine));
            if (kits + qty > ORDER_LIMITS.maxTotalKits) {
              limited = true;
              continue;
            }
            if (existing) {
              const newQty = Math.min(existing.quantity + qty, ORDER_LIMITS.maxQuantityPerLine);
              kits += newQty - existing.quantity;
              existing.quantity = newQty;
              added++;
            } else if (next.length < ORDER_LIMITS.maxLines) {
              next.push({ ...item, recipientName: name, quantity: qty, id: newId() });
              kits += qty;
              added++;
            } else {
              limited = true;
            }
          }
          setItems(next);
        }
        return { added, limited };
      },
      update(id, patch) {
        setItems((current) =>
          current.map((i) =>
            i.id === id
              ? {
                  ...i,
                  ...patch,
                  quantity: patch.quantity ? Math.max(1, Math.min(patch.quantity, ORDER_LIMITS.maxQuantityPerLine)) : i.quantity,
                }
              : i,
          ),
        );
      },
      remove(id) {
        setItems((current) => current.filter((i) => i.id !== id));
      },
      clear() {
        setItems([]);
      },
    };
  }, [items, hydrated]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = React.useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
