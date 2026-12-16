"use client";

import { create } from "zustand";
import type { Product } from "@/data/products";

// Search text typed in the header. The collection grid on /shop filters by it.

interface ShopSearchState {
  query: string;
  setQuery: (query: string) => void;
}

export const useShopSearch = create<ShopSearchState>()((set) => ({
  query: "",
  setQuery: (query) => set({ query }),
}));

/** Every word must appear in the name, badge or category. "black short" → black shorts. */
export function matchesQuery(product: Product, query: string, categoryLabel: string): boolean {
  const words = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return true;
  const haystack = `${product.name} ${product.badge ?? ""} ${categoryLabel}`.toLowerCase();
  return words.every((w) => haystack.includes(w.replace(/s$/, "")));
}
