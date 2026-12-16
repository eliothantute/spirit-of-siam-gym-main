import type { Metadata } from "next";
import Link from "next/link";
import OpenCartButton from "./OpenCartButton";

export const metadata: Metadata = { title: "Payment cancelled", robots: { index: false } };

export default function CheckoutCancelPage() {
  return (
    <section className="mx-auto flex max-w-xl flex-col items-center px-4 py-24 text-center">
      <p className="label mb-3 text-red">Payment cancelled</p>
      <h1 className="mb-5 font-display text-5xl uppercase leading-[0.95]">No worries</h1>
      <p className="mb-10 text-muted">
        You haven&apos;t been charged. Your cart is saved, so you can pick up where you left off.
      </p>
      <div className="flex flex-wrap justify-center gap-3">
        <OpenCartButton />
        <Link
          href="/shop"
          className="btn-outline"
        >
          Keep shopping
        </Link>
      </div>
    </section>
  );
}
