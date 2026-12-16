"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { formatThb, formatUsd, formatWeight, getProductById, MAX_QTY_PER_LINE } from "@/data/products";
import { cartWeightG, isDestination, PICKUP_LABEL, quoteShipping, SHIPPING_COUNTRIES } from "@/data/shipping";
import { selectSubtotalThb, selectSubtotalUsd, useCartStore } from "@/store/useCartStore";
import { useCartHydrated } from "@/store/useCartHydrated";

export default function CartDrawer() {
  const { items, destination: storedDestination, setDestination, isOpen, closeCart, setQuantity, removeItem } = useCartStore();
  const subtotal = useCartStore(selectSubtotalUsd); // shown
  const subtotalThb = useCartStore(selectSubtotalThb); // charged
  const hydrated = useCartHydrated();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const countries = useCountryOptions();

  const lines = hydrated ? items : [];
  const destination = hydrated ? storedDestination : null;
  // Display only — /api/checkout recomputes the same quote from the catalog.
  const weightG = cartWeightG(lines);
  const quote = destination ? quoteShipping(destination, weightG) : null;
  const shippingThb = quote?.ok ? quote.priceThb : null;
  const shippingUsd = quote?.ok ? quote.priceUsd : null;
  const canCheckout = !loading && quote?.ok === true;

  // Close on Escape, and lock page scroll while open.
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && closeCart();
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [isOpen, closeCart]);

  async function checkout() {
    setLoading(true);
    setError(null);
    try {
      // Only ids, sizes and quantities are sent. Prices are computed on the server.
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: items.map(({ id, size, quantity }) => ({ id, size, quantity })),
          destination,
        }),
      });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) throw new Error(data.error ?? "Payment could not be started.");
      window.location.href = data.url; // Stripe Checkout
    } catch (err) {
      setError((err as Error).message);
      setLoading(false);
    }
  }

  return (
    <div className={`fixed inset-0 z-[100] ${isOpen ? "" : "pointer-events-none"}`} aria-hidden={!isOpen}>
      <div
        className={`absolute inset-0 bg-black/50 transition-opacity duration-300 ${isOpen ? "opacity-100" : "opacity-0"}`}
        onClick={closeCart}
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Shopping cart"
        className={`absolute right-0 top-0 flex h-full w-full max-w-md flex-col border-l border-line bg-paper transition-transform duration-300 ${
          isOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between border-b border-line px-6 py-5">
          <h2 className="section-title">Your cart</h2>
          <button type="button" onClick={closeCart} className="p-2 text-muted hover:text-ink" aria-label="Close cart">
            <svg width="20" height="20" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" aria-hidden>
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
        </div>

        {lines.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-5 px-6 text-center">
            <p className="text-muted">Your cart is empty.</p>
            <Link href="/shop" onClick={closeCart} className="btn-primary">
              Browse the shop
            </Link>
          </div>
        ) : (
          <>
            <ul className="flex-1 divide-y divide-line overflow-y-auto px-6">
              {lines.map((item) => {
                const product = getProductById(item.id);
                if (!product) return null;
                return (
                  <li key={`${item.id}-${item.size}`} className="flex gap-4 py-5">
                    <div className="relative aspect-[4/5] w-20 shrink-0 overflow-hidden bg-paper-2">
                      <Image src={product.images.front} alt={product.name} fill sizes="80px" className="object-cover" />
                    </div>
                    <div className="flex flex-1 flex-col gap-1">
                      <div className="flex justify-between gap-3">
                        <p className="font-cond text-sm font-bold uppercase leading-tight tracking-[0.06em]">{product.name}</p>
                        <p className={`shrink-0 font-cond text-sm font-bold tracking-[0.04em] ${product.limited ? "text-red" : "text-ink"}`}>{formatUsd(Math.round(product.priceUsd * 100 * item.quantity) / 100)}</p>
                      </div>
                      {item.size && <p className="label text-muted">Size {item.size}</p>}
                      <div className="mt-auto flex items-center justify-between">
                        <div className="flex items-center border border-line">
                          <button
                            type="button"
                            onClick={() => setQuantity(item.id, item.size, item.quantity - 1)}
                            className="h-10 w-10 text-muted hover:text-ink"
                            aria-label="Decrease quantity"
                          >
                            −
                          </button>
                          <span className="w-8 text-center text-sm tabular-nums">{item.quantity}</span>
                          <button
                            type="button"
                            onClick={() => setQuantity(item.id, item.size, item.quantity + 1)}
                            disabled={item.quantity >= MAX_QTY_PER_LINE}
                            className="h-10 w-10 text-muted hover:text-ink disabled:opacity-30"
                            aria-label="Increase quantity"
                          >
                            +
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeItem(item.id, item.size)}
                          className="label -my-3 py-3 text-muted underline-offset-4 hover:text-red hover:underline"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>

            <div className="border-t border-line px-6 py-6">
              <label htmlFor="cart-destination" className="label mb-2 block text-muted">
                Delivery
              </label>
              <select
                id="cart-destination"
                value={destination ?? ""}
                onChange={(e) => {
                  setError(null);
                  setDestination(isDestination(e.target.value) ? e.target.value : null);
                }}
                className="mb-5 w-full border border-line bg-paper px-3 py-3 text-sm text-ink focus:border-ink focus:outline-none"
              >
                <option value="" disabled>
                  Choose pickup or a country…
                </option>
                <option value="pickup">{PICKUP_LABEL} — free</option>
                <optgroup label="Ship to">
                  {countries.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.name}
                    </option>
                  ))}
                </optgroup>
              </select>

              <dl className="mb-5 space-y-1.5 text-sm">
                <div className="flex justify-between">
                  <dt className="text-muted">Subtotal</dt>
                  <dd className="tabular-nums">{formatUsd(subtotal)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted">
                    Shipping
                    {destination && destination !== "pickup" && (
                      <span className="ml-1 text-xs">({formatWeight(weightG)})</span>
                    )}
                  </dt>
                  <dd className="tabular-nums">
                    {shippingUsd === null ? "—" : shippingUsd === 0 ? "Free" : formatUsd(shippingUsd)}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between border-t border-line pt-3">
                  <dt className="label text-muted">Total</dt>
                  <dd className="font-cond text-2xl font-bold tracking-[0.04em]">{formatUsd(Math.round((subtotal + (shippingUsd ?? 0)) * 100) / 100)}</dd>
                </div>
                {/* What Stripe will actually charge */}
                <div className="flex justify-between text-xs text-muted">
                  <dt>Charged in Thai baht</dt>
                  <dd className="tabular-nums">{formatThb(subtotalThb + (shippingThb ?? 0))}</dd>
                </div>
              </dl>
              {quote && !quote.ok && <p className="mb-4 text-sm text-red" role="alert">{quote.error}</p>}
              <p className="mb-5 text-xs text-muted">
                {destination === "pickup"
                  ? "Collect your order at the gym once it is ready. Card or PromptPay."
                  : "Shipping is calculated from the destination and parcel weight. Import duties, customs fees and local taxes are not included and are the customer's responsibility. Card or PromptPay."}
              </p>
              {error && <p className="mb-4 text-sm text-red" role="alert">{error}</p>}
              <button
                type="button"
                onClick={checkout}
                disabled={!canCheckout}
                className="btn-primary w-full"
              >
                {loading ? "Redirecting to payment…" : destination ? "Checkout" : "Choose delivery to continue"}
              </button>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}

/** Shipping countries with English names, Thailand first then A→Z. */
function useCountryOptions() {
  return useMemo(() => {
    const names = new Intl.DisplayNames(["en"], { type: "region" });
    const all = SHIPPING_COUNTRIES.map((code) => ({ code, name: names.of(code) ?? code }));
    const [thailand, rest] = [all.filter((c) => c.code === "TH"), all.filter((c) => c.code !== "TH")];
    return [...thailand, ...rest.sort((a, b) => a.name.localeCompare(b.name, "en"))];
  }, []);
}
