"use client";

import { useSyncExternalStore } from "react";
import { useCartStore } from "./useCartStore";

/**
 * false on the server and during the first client render, true once the cart has
 * been loaded from localStorage. Use it before rendering cart-dependent UI
 * (badge count, item list) to avoid hydration mismatches.
 */
export function useCartHydrated(): boolean {
  return useSyncExternalStore(
    (onChange) => useCartStore.persist.onFinishHydration(onChange),
    () => useCartStore.persist.hasHydrated(),
    () => false,
  );
}
