import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { getProductById, isPurchasable, MAX_QTY_PER_LINE } from "@/data/products";
import { cartWeightG, isDestination, quoteShipping } from "@/data/shipping";
import { getStripe, toSatangs } from "@/lib/stripe";

// Creates a Stripe Checkout session.
// The browser sends ONLY { items: [{ id, size, quantity }], destination }.
// Every price — products AND shipping — is computed here from src/data/*.ts;
// client-sent prices are never used.
//
// Stripe Checkout cannot re-price shipping when the customer changes country on its page,
// so the destination is chosen in the cart first, then locked in the Stripe session.

const MAX_LINES = 20;

interface RequestedItem {
  id: string;
  size: string;
  quantity: number;
}

function parseItems(body: unknown): RequestedItem[] | string {
  const raw = (body as { items?: unknown })?.items;
  if (!Array.isArray(raw) || raw.length === 0) return "Your cart is empty.";
  if (raw.length > MAX_LINES) return "Too many items in the cart.";

  const items: RequestedItem[] = [];
  for (const entry of raw) {
    const { id, size, quantity } = (entry ?? {}) as Record<string, unknown>;
    if (typeof id !== "string" || typeof size !== "string") return "Invalid cart item.";
    if (!Number.isInteger(quantity) || (quantity as number) < 1 || (quantity as number) > MAX_QTY_PER_LINE) {
      return "Invalid quantity.";
    }

    const product = getProductById(id);
    if (!product) return "A product in your cart no longer exists.";
    if (!isPurchasable(product)) return `${product.name} is not available yet.`;
    if (product.sizes.length > 0 ? !product.sizes.includes(size) : size !== "") {
      return `Please choose a valid size for ${product.name}.`;
    }
    items.push({ id, size, quantity: quantity as number });
  }
  return items;
}

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const items = parseItems(body);
  if (typeof items === "string") return NextResponse.json({ error: items }, { status: 400 });

  const destination = (body as { destination?: unknown })?.destination;
  if (!isDestination(destination)) {
    return NextResponse.json({ error: "Please choose where to deliver your order." }, { status: 400 });
  }
  const weightG = cartWeightG(items);
  const quote = quoteShipping(destination, weightG);
  if (!quote.ok) return NextResponse.json({ error: quote.error }, { status: 400 });

  // Pickup: no address and no shipping line (free; recorded in the session metadata).
  // Delivery: the address must be in the country that was priced, with that one fixed rate.
  const shippingParams: Pick<Stripe.Checkout.SessionCreateParams, "shipping_address_collection" | "shipping_options"> =
    destination === "pickup"
      ? {}
      : {
          shipping_address_collection: { allowed_countries: [destination] },
          shipping_options: [
            {
              shipping_rate_data: {
                type: "fixed_amount",
                display_name: quote.label,
                fixed_amount: { amount: toSatangs(quote.priceThb), currency: "thb" },
                metadata: { destination, weightG: String(weightG) },
                ...(quote.minDays && quote.maxDays
                  ? {
                      delivery_estimate: {
                        minimum: { unit: "business_day", value: quote.minDays },
                        maximum: { unit: "business_day", value: quote.maxDays },
                      },
                    }
                  : {}),
              },
            },
          ],
        };

  // Order terms shown on the Stripe page (CATALOGUE.md → "Livraison"). Max 1200 chars each.
  const customText: Stripe.Checkout.SessionCreateParams.CustomText =
    destination === "pickup"
      ? {
          submit: {
            message:
              "Pick-up at Spirit of Siam Muay Thai Gym: your order will be prepared after payment confirmation, and we will contact you when it is ready to collect.",
          },
        }
      : {
          shipping_address: {
            message:
              "International tracked shipping from Thailand. Shipping was calculated for the destination you chose in the cart and your parcel weight — to ship to another country, go back to the cart and change the destination.",
          },
          submit: {
            message:
              "Import duties, customs fees and destination taxes are not included and must be paid by the customer, if applicable (they may be collected upon delivery). Orders are prepared and dispatched after payment confirmation; a tracking number is provided once the order has been dispatched.",
          },
        };

  const origin = new URL(req.url).origin;
  // Stripe can only display product images from a public https URL (not localhost).
  const canShowImages = origin.startsWith("https://");

  const line_items: Stripe.Checkout.SessionCreateParams.LineItem[] = items.map((item) => {
    const product = getProductById(item.id)!; // validated above
    return {
      quantity: item.quantity,
      price_data: {
        currency: "thb",
        unit_amount: toSatangs(product.priceThb), // THB → satangs, from the catalog only
        product_data: {
          name: item.size ? `${product.name} — Size ${item.size}` : product.name,
          images: canShowImages ? [`${origin}${product.images.front}`] : undefined,
          metadata: { productId: product.id, size: item.size },
        },
      },
    };
  });

  try {
    const session = await getStripe().checkout.sessions.create({
      mode: "payment",
      currency: "thb",
      // Card + PromptPay only. (stripe-node v23 renamed `payment_method_types` to this.)
      // PromptPay must also be enabled in the Stripe Dashboard, in test AND live mode.
      allowed_payment_method_types: ["card", "promptpay"],
      // Adaptive Pricing (on in the Dashboard) shows foreign visitors their own currency, but a
      // Thai account cannot charge a Thai domestic debit card in anything but THB: Stripe declines
      // it with currency_not_supported. Orders delivered in Thailand or picked up at the gym are
      // most likely paid with a Thai card, so they always pay in THB.
      adaptive_pricing: { enabled: destination !== "pickup" && destination !== "TH" },
      line_items,
      ...shippingParams,
      custom_text: customText,
      metadata: { destination, weightG: String(weightG) },
      phone_number_collection: { enabled: true },
      success_url: `${origin}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/checkout/cancel`,
    });

    if (!session.url) throw new Error("Stripe did not return a checkout URL");
    return NextResponse.json({ url: session.url });
  } catch (err) {
    console.error("[checkout] Failed to create Stripe session:", err);
    return NextResponse.json({ error: "Payment could not be started. Please try again." }, { status: 500 });
  }
}
