import Stripe from "stripe";

// Server-only Stripe client. Import this ONLY from route handlers / server code,
// never from a "use client" component: it reads STRIPE_SECRET_KEY.

let client: Stripe | null = null;

export function getStripe(): Stripe {
  if (!client) {
    const key = process.env.STRIPE_SECRET_KEY;
    if (!key) throw new Error("STRIPE_SECRET_KEY is not set");
    client = new Stripe(key);
  }
  return client;
}

/** THB → satangs (Stripe's smallest unit). 890 THB → 89000. */
export const toSatangs = (thb: number) => Math.round(thb * 100);
