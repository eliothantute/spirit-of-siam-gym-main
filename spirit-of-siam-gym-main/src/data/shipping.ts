// Shipping: price = f(destination, total parcel weight). See CATALOGUE.md → "Livraison".
// Used by the cart (display) AND by /api/checkout (the only price that counts).
//
// Thailand: free (coach, 16 Dec 2026), any weight.
// International: the coach's rate grid (one rate for every country, approximate rates);
// no rate above 2 kg → the order is blocked and the customer is asked to contact the gym.

import { getProductById } from "./products";

export type ZoneId = "thailand" | "international";

interface Bracket {
  /** Inclusive upper bound of the bracket, in grams. */
  maxG: number;
  /** Charged amount. */
  priceThb: number;
  /** Shown on the site (≈ THB / 32.4, rounded to .99). */
  priceUsd: number;
}

interface Zone {
  label: string;
  /** Business days; omitted when the gym gave no estimate. */
  minDays?: number;
  maxDays?: number;
  /** Sorted by maxG ascending. A parcel heavier than the last bracket cannot be ordered online. */
  brackets: Bracket[];
}

export const ZONES: Record<ZoneId, Zone> = {
  thailand: {
    label: "Free tracked delivery in Thailand",
    brackets: [{ maxG: Number.POSITIVE_INFINITY, priceThb: 0, priceUsd: 0 }],
  },
  international: {
    label: "International tracked shipping from Thailand",
    // Coach's grid (16 Dec 2026). Read as: ≤500 g · 500 g–1 kg · 1–2 kg. No rate above 2 kg.
    brackets: [
      { maxG: 500, priceThb: 900, priceUsd: 27.99 },
      { maxG: 1000, priceThb: 1200, priceUsd: 36.99 },
      { maxG: 2000, priceThb: 1800, priceUsd: 55.99 },
    ],
  },
};

/** Countries we ship to (ISO 3166-1 alpha-2) and their zone. Thailand first. */
export const COUNTRY_ZONES = {
  TH: "thailand",
  // Asia & Middle East
  SG: "international", MY: "international", HK: "international", TW: "international", JP: "international",
  KR: "international", VN: "international", KH: "international", LA: "international", PH: "international",
  ID: "international", IN: "international", AE: "international", IL: "international",
  // Europe
  GB: "international", IE: "international", FR: "international", DE: "international", ES: "international",
  IT: "international", PT: "international", NL: "international", BE: "international", CH: "international",
  AT: "international", SE: "international", NO: "international", DK: "international", FI: "international",
  PL: "international", CZ: "international",
  // Americas, Oceania, Africa
  US: "international", CA: "international", AU: "international", NZ: "international", BR: "international",
  MX: "international", AR: "international", CL: "international", ZA: "international",
} as const satisfies Record<string, ZoneId>;

export type CountryCode = keyof typeof COUNTRY_ZONES;
export const SHIPPING_COUNTRIES = Object.keys(COUNTRY_ZONES) as CountryCode[];

/** "pickup" = collect at the gym (free), otherwise a country code. */
export type Destination = "pickup" | CountryCode;

/** The gym's contact e-mail, shown to customers whose international parcel is over 2 kg. */
export const GYM_CONTACT_EMAIL = "markslandazuri@gmail.com";

export const PICKUP_LABEL = "Pick up at the gym (Chiang Mai)";

export function isDestination(value: unknown): value is Destination {
  return value === "pickup" || (typeof value === "string" && Object.hasOwn(COUNTRY_ZONES, value));
}

/** Total parcel weight in grams. Unknown products count as 0 (the checkout rejects them anyway). */
export function cartWeightG(items: { id: string; quantity: number }[]): number {
  return items.reduce((sum, i) => sum + (getProductById(i.id)?.weightG ?? 0) * i.quantity, 0);
}

export type ShippingQuote =
  | { ok: true; label: string; priceThb: number; priceUsd: number; minDays?: number; maxDays?: number }
  | { ok: false; error: string };

export function quoteShipping(destination: Destination, weightG: number): ShippingQuote {
  if (destination === "pickup") return { ok: true, label: PICKUP_LABEL, priceThb: 0, priceUsd: 0 };

  const zone = ZONES[COUNTRY_ZONES[destination]];
  const bracket = zone.brackets.find((b) => weightG <= b.maxG);
  if (!bracket) {
    return {
      ok: false,
      error: `Parcels over ${zone.brackets.at(-1)!.maxG / 1000} kg can't be ordered online. Please split your order or contact the gym${
        GYM_CONTACT_EMAIL ? ` at ${GYM_CONTACT_EMAIL}` : ""
      } to arrange shipping.`,
    };
  }
  return { ok: true, label: zone.label, priceThb: bracket.priceThb, priceUsd: bracket.priceUsd, minDays: zone.minDays, maxDays: zone.maxDays };
}
