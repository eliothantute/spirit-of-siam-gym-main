"use client";

import { useCartStore } from "@/store/useCartStore";

export default function OpenCartButton() {
  const openCart = useCartStore((s) => s.openCart);
  return (
    <button
      type="button"
      onClick={openCart}
      className="btn-primary"
    >
      Back to my cart
    </button>
  );
}
