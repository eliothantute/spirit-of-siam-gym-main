import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import HeroCarousel from "@/components/shop/HeroCarousel";
import HeroPin from "@/components/shop/HeroPin";
import ProductCard from "@/components/shop/ProductCard";
import ShopGrid from "@/components/shop/ShopGrid";
import { featuredProducts, formatThb, formatWeight } from "@/data/products";
import { ZONES } from "@/data/shipping";

export const metadata: Metadata = {
  title: { absolute: "Shop – Spirit Of Siam Muay Thai Gym" },
  alternates: { canonical: "/shop" },
};

// Official shipping & order terms (CATALOGUE.md → "Livraison"). Keep wording in sync.
const SHIPPING_INFO = [
  {
    title: "Shipping costs",
    text: "Shipping fees are paid separately by the customer and calculated according to the destination country and total parcel weight.",
    icon: "M4 7h11v9H4zM15 10h3.5L21 13v3h-6zM7 19a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3ZM17.5 19a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z",
  },
  {
    title: "Shipping method",
    text: "International tracked shipping from Thailand. The available carrier and service will depend on the destination.",
    icon: "M2.5 13.5 21 6l-4.5 13-4-5.5-6 2 2-4.5zM12.5 13.5 21 6",
  },
  {
    title: "Import duties & taxes",
    text: "Import duties, customs fees and local taxes are not included in the product or shipping prices. Any applicable charges are the responsibility of the customer and may be collected upon delivery.",
    icon: "M6 3h9l3 3v15H6zM9 9h6M9 13h6M9 17h4",
  },
  {
    title: "Order processing",
    text: "Orders will be prepared and dispatched after payment confirmation.",
    icon: "M4 8l8-4 8 4v8l-8 4-8-4zM4 8l8 4 8-4M12 12v8",
  },
  {
    title: "Tracking",
    text: "A tracking number will be provided once the order has been dispatched.",
    icon: "M12 21s-6-5.3-6-10a6 6 0 1 1 12 0c0 4.7-6 10-6 10ZM12 13a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z",
  },
];

// Coach's wording (16 Dec 2026).
const SHIPPING_NOTES = [
  "International shipping rates are approximate.",
  "Shipping costs are charged separately at checkout.",
  "Rates apply to international orders shipped from Thailand.",
  "Import duties, customs fees and destination taxes are not included and must be paid by the customer, if applicable.",
  "International tracked shipping is preferred.",
];

/** "Up to 500 g", "Over 500 g – up to 1 kg", … from the international brackets. */
const RATE_ROWS = ZONES.international.brackets.map((b, i, all) => ({
  weight: i === 0 ? `Up to ${formatWeight(b.maxG)}` : `Over ${formatWeight(all[i - 1].maxG)} – up to ${formatWeight(b.maxG)}`,
  price: formatThb(b.priceThb),
}));

export default function ShopPage() {
  return (
    <>
      {/* Title + banner, pinned while the rest of the page slides over it (card stacking) */}
      <HeroPin>
        <div className="mx-auto max-w-[1200px] px-4 pt-6 pb-8 sm:px-6 sm:pt-8 sm:pb-12">
          <div className="mb-4 flex items-end justify-between gap-4 sm:mb-6">
            <h1 className="font-display text-[clamp(40px,8.4vw,100px)] uppercase leading-[0.9] tracking-[0.005em]">The Art of 8 Weapons</h1>
            <Image
              src="/images/logo/art-of-8-badge.webp"
              alt="The Art of 8 — authentic Muay Thai"
              width={512}
              height={522}
              className="hidden h-[clamp(64px,7vw,96px)] w-auto sm:block"
            />
          </div>
          <HeroCarousel />
        </div>
      </HeroPin>

      {/* Everything below is one opaque "card" stacked above the pinned hero */}
      <div className="relative z-10 bg-paper shadow-[0_-24px_48px_-16px_rgba(0,0,0,0.35)]">
        {/* Limited edition row */}
        <section id="limited" className="mx-auto max-w-[1200px] px-4 pt-2 sm:px-6 sm:pt-4">
          <div className="mb-6 flex items-end justify-between gap-4 pt-8 sm:pt-10">
            <h2 className="section-title">Limited edition</h2>
            <Link href="/shop#collection" className="label flex items-center gap-1.5 text-ink hover:text-red">
              See more
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden>
                <path d="M5 12h14m-6-6 6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4 lg:gap-5">
            {featuredProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>

        <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
          <div className="mt-12 border-t border-line sm:mt-16" />
        </div>
        <ShopGrid />

        {/* Shipping & order info */}
        <section id="shipping" className="border-t border-line bg-paper">
          <div className="mx-auto max-w-[1200px] px-4 py-12 sm:px-6 sm:py-16">
            <h2 className="section-title mb-2">International shipping & order info</h2>
            <p className="mb-8 text-sm text-muted">Authentic Spirit of Siam Muay Thai gear dispatched directly from Chiang Mai, Thailand.</p>
            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
              {SHIPPING_INFO.map((item) => (
                <li key={item.title} className="border border-line bg-paper-2 p-4">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" className="mb-3" aria-hidden>
                    <path d={item.icon} />
                  </svg>
                  <h3 className="label mb-2 text-ink">{item.title}</h3>
                  <p className="text-[13px] leading-relaxed text-muted">{item.text}</p>
                </li>
              ))}
            </ul>

            <div className="mt-10 grid gap-8 lg:grid-cols-2 lg:gap-14">
              <div>
                <h3 className="label mb-3 text-ink">International shipping rates</h3>
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="label border-b border-ink text-ink">
                      <th className="py-2 font-semibold">Parcel weight</th>
                      <th className="py-2 text-right font-semibold">Estimated shipping cost</th>
                    </tr>
                  </thead>
                  <tbody>
                    {RATE_ROWS.map((r) => (
                      <tr key={r.weight} className="border-b border-line">
                        <td className="py-2.5 text-ink-2">{r.weight}</td>
                        <td className="py-2.5 text-right font-cond font-bold tracking-[0.04em] tabular-nums">{r.price}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <p className="mt-3 text-xs leading-relaxed text-muted">
                  <strong className="font-semibold text-ink">Free tracked delivery within Thailand</strong> and free pick-up at the gym. International
                  parcels over {formatWeight(ZONES.international.brackets.at(-1)!.maxG)}: please contact the gym. The exact cost for your cart is shown
                  before you pay.
                </p>
              </div>
              <div>
                <h3 className="label mb-3 text-ink">Shipping information</h3>
                <ul className="space-y-2 text-sm text-ink-2">
                  {SHIPPING_NOTES.map((n) => (
                    <li key={n} className="flex gap-2.5">
                      <span className="mt-[9px] h-1 w-1 shrink-0 bg-red" aria-hidden />
                      {n}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
