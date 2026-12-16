import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { getStripe } from "@/lib/stripe";

// Stripe webhook. The ONLY source of truth that an order was paid.
// (Visiting /checkout/success proves nothing — anyone can open that URL.)
//
// Local test:  stripe listen --events checkout.session.completed,checkout.session.async_payment_succeeded --forward-to localhost:3000/api/webhook
// Production:  Stripe Dashboard → Webhooks → endpoint https://<domain>/api/webhook,
//              events checkout.session.completed + checkout.session.async_payment_succeeded,
//              then put its whsec_... in Vercel.

export async function POST(req: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret) {
    console.error("[webhook] STRIPE_WEBHOOK_SECRET is not set");
    return NextResponse.json({ error: "Webhook not configured" }, { status: 500 });
  }

  const signature = req.headers.get("stripe-signature");
  if (!signature) return NextResponse.json({ error: "Missing stripe-signature" }, { status: 400 });

  // The signature is computed over the RAW body, so read it as text (never req.json()).
  const body = await req.text();

  let event: Stripe.Event;
  try {
    event = getStripe().webhooks.constructEvent(body, signature, secret);
  } catch (err) {
    console.error("[webhook] Signature verification failed:", (err as Error).message);
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  // completed: card (and any method confirmed instantly) → payment_status "paid".
  // async_payment_succeeded: methods confirmed later (completed arrived with "unpaid").
  if (event.type === "checkout.session.completed" || event.type === "checkout.session.async_payment_succeeded") {
    try {
      await handleCompletedCheckout(event.data.object);
    } catch (err) {
      console.error("[webhook] Failed to process order:", err);
      // 500 makes Stripe retry the event later.
      return NextResponse.json({ error: "Processing failed" }, { status: 500 });
    }
  }

  return NextResponse.json({ received: true });
}

async function handleCompletedCheckout(session: Stripe.Checkout.Session) {
  // A completed session is not always paid (e.g. an unpaid async payment).
  if (session.payment_status !== "paid") {
    console.warn(`[webhook] Session ${session.id} completed but payment_status=${session.payment_status}; not fulfilling.`);
    return;
  }

  const lineItems = await getStripe().checkout.sessions.listLineItems(session.id, {
    limit: 100,
    expand: ["data.price.product"],
  });

  const shipping = session.collected_information?.shipping_details;
  const order = {
    sessionId: session.id,
    paymentIntent: session.payment_intent,
    paidAt: new Date(session.created * 1000).toISOString(),
    customer: {
      name: session.customer_details?.name ?? shipping?.name ?? null,
      email: session.customer_details?.email ?? null,
      phone: session.customer_details?.phone ?? null,
    },
    // "pickup" (collect at the gym) or the country code that was priced in /api/checkout.
    destination: session.metadata?.destination ?? null,
    parcelWeightG: Number(session.metadata?.weightG ?? 0) || null,
    shipping: shipping
      ? { name: shipping.name, address: shipping.address }
      : null,
    shippingCostThb: (session.shipping_cost?.amount_total ?? 0) / 100,
    items: lineItems.data.map((li) => {
      const product = li.price?.product as Stripe.Product | undefined;
      return {
        productId: product?.metadata?.productId ?? null,
        size: product?.metadata?.size || null,
        name: li.description,
        quantity: li.quantity,
        totalThb: li.amount_total / 100,
      };
    }),
    totalThb: (session.amount_total ?? 0) / 100,
    currency: session.currency,
  };

  // TODO: persist the order / notify the gym (email, Google Sheet, LINE…).
  // For now the order is logged (visible in Vercel → Logs), and Stripe's own
  // order emails can be enabled in Dashboard → Settings → Emails.
  console.log("[webhook] ✅ New paid order:\n" + JSON.stringify(order, null, 2));
}
