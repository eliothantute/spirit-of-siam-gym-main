"use client";

import { useSyncExternalStore } from "react";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { getProductById } from "@/data/products";

// Favourites (the heart on product cards). Kept in this browser only — there are no customer accounts.

interface FavoritesState {
  ids: string[];
  toggle: (id: string) => void;
}

export const useFavorites = create<FavoritesState>()(
  persist(
    (set) => ({
      ids: [],
      toggle: (id) => set((s) => ({ ids: s.ids.includes(id) ? s.ids.filter((x) => x !== id) : [...s.ids, id] })),
    }),
    {
      name: "sos-favorites",
      storage: createJSONStorage(() => localStorage),
      onRehydrateStorage: () => (state) => {
        if (state) state.ids = state.ids.filter((id) => getProductById(id));
      },
    },
  ),
);

/** false on the server and first client render; true once favourites are loaded (avoids hydration mismatches). */
export function useFavoritesHydrated(): boolean {
  return useSyncExternalStore(
    (onChange) => useFavorites.persist.onFinishHydration(onChange),
    () => useFavorites.persist.hasHydrated(),
    () => false,
  );
}
