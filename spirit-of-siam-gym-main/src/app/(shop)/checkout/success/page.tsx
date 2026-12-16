import type { Metadata } from "next";
import Link from "next/link";
import ClearCart from "./ClearCart";

export const metadata: Metadata = { title: "Order confirmed", robots: { index: false } };

// Display only. This page does NOT confirm payment — anyone can open this URL.
// Orders are confirmed by the Stripe webhook (checkout.session.completed).
export default function CheckoutSuccessPage() {
  return (
    <section className="mx-auto flex max-w-xl flex-col items-center px-4 py-24 text-center">
      <ClearCart />
      <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-full border-2 border-green text-green">
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden>
          <path d="m5 12 5 5 9-10" />
        </svg>
      </div>
      <p className="label mb-3 text-muted">Thank you</p>
      <h1 className="mb-5 font-display text-5xl uppercase leading-[0.95]">Order received</h1>
      <p className="mb-10 text-muted">
        Your payment went through. You&apos;ll receive a receipt by email from Stripe. We&apos;ll prepare and dispatch your order
        after payment confirmation, and send you a tracking number once it ships (or let you know when it&apos;s ready for pick-up).
      </p>
      <Link href="/shop" className="btn-primary">
        Back to the shop
      </Link>
    </section>
  );
}
