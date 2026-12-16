"use client";

import { useEffect } from "react";
import { useCartStore } from "@/store/useCartStore";

/** Empties the cart once the customer lands back from Stripe after paying. */
export default function ClearCart() {
  const clear = useCartStore((s) => s.clear);
  useEffect(() => {
    clear();
  }, [clear]);
  return null;
}
