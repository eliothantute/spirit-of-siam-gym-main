"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { getProductById, isPurchasable, MAX_QTY_PER_LINE } from "@/data/products";
import { isDestination, type Destination } from "@/data/shipping";

// The cart only stores { id, size, quantity }. Names and prices are always read
// from the catalog, so a stale price can never sit in localStorage.
export interface CartItem {
  id: string;
  /** "" for one-size products */
  size: string;
  quantity: number;
}

interface CartState {
  items: CartItem[];
  /** Where the order goes: "pickup" or a country code. null = not chosen yet (checkout is blocked). */
  destination: Destination | null;
  isOpen: boolean;
  addItem: (id: string, size: string, quantity?: number) => void;
  removeItem: (id: string, size: string) => void;
  setQuantity: (id: string, size: string, quantity: number) => void;
  clear: () => void;
  setDestination: (destination: Destination | null) => void;
  openCart: () => void;
  closeCart: () => void;
}

const sameLine = (item: CartItem, id: string, size: string) => item.id === id && item.size === size;
const clampQty = (n: number) => Math.max(1, Math.min(MAX_QTY_PER_LINE, Math.floor(n)));

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      destination: null,
      isOpen: false,

      // A line is unique by (id + size): adding the same pair increases its quantity.
      addItem: (id, size, quantity = 1) =>
        set((state) => {
          const existing = state.items.find((i) => sameLine(i, id, size));
          if (existing) {
            return {
              items: state.items.map((i) =>
                sameLine(i, id, size) ? { ...i, quantity: clampQty(i.quantity + quantity) } : i,
              ),
            };
          }
          return { items: [...state.items, { id, size, quantity: clampQty(quantity) }] };
        }),

      removeItem: (id, size) => set((state) => ({ items: state.items.filter((i) => !sameLine(i, id, size)) })),

      setQuantity: (id, size, quantity) =>
        set((state) => ({
          items:
            quantity < 1
              ? state.items.filter((i) => !sameLine(i, id, size))
              : state.items.map((i) => (sameLine(i, id, size) ? { ...i, quantity: clampQty(quantity) } : i)),
        })),

      clear: () => set({ items: [] }), // keeps the destination for the next order
      setDestination: (destination) => set({ destination }),
      openCart: () => set({ isOpen: true }),
      closeCart: () => set({ isOpen: false }),
    }),
    {
      name: "sos-cart",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ items: state.items, destination: state.destination }), // don't persist drawer open/closed
      // Drop lines for products that no longer exist or can no longer be bought.
      onRehydrateStorage: () => (state) => {
        if (!state) return;
        state.items = state.items.filter((i) => {
          const p = getProductById(i.id);
          return !!p && isPurchasable(p);
        });
        // A country we no longer ship to falls back to "not chosen".
        if (!isDestination(state.destination)) state.destination = null;
      },
    },
  ),
);

// Derived values
export const selectItemCount = (s: CartState) => s.items.reduce((n, i) => n + i.quantity, 0);

/** Display subtotal in USD (summed in cents to avoid float drift). */
export const selectSubtotalUsd = (s: CartState) =>
  s.items.reduce((cents, i) => cents + Math.round((getProductById(i.id)?.priceUsd ?? 0) * 100) * i.quantity, 0) / 100;

/** Charged subtotal in THB. */
export const selectSubtotalThb = (s: CartState) =>
  s.items.reduce((sum, i) => sum + (getProductById(i.id)?.priceThb ?? 0) * i.quantity, 0);
