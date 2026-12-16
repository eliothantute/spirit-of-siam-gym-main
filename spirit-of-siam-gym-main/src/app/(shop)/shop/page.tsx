import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Fragment } from "react";
import HeroCarousel from "@/components/shop/HeroCarousel";
import ProductCard from "@/components/shop/ProductCard";
import ShopGrid from "@/components/shop/ShopGrid";
import { featuredProducts, formatUsd, formatWeight } from "@/data/products";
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
  price: formatUsd(b.priceUsd),
}));

export default function ShopPage() {
  return (
    <>
      {/* HERO — the title and the Art of 8 badge stay pinned under the header while the photo
          scrolls up over them. Where photo and title overlap, the title subtracts its colour from
          the photo (mix-blend-difference): white text = black on the page, inverted on the photo.
          The section's own white background is the backdrop the blend works against, and its
          z-index keeps the blend inside the hero. */}
      <section id="shop-hero" className="relative z-10 mx-auto max-w-[1200px] bg-paper px-4 pt-6 pb-6 sm:px-6 sm:pt-10 sm:pb-8">
        {/* Badge: pinned at the same moment and height as the title, but UNDER the photo
            (the photo scrolls over it). h-0 so it takes no room in the flow. */}
        <div className="pointer-events-none sticky top-[64px] z-0 hidden h-0 sm:block" aria-hidden>
          <div className="flex justify-end pt-2">
            <Image src="/images/logo/art-of-8-badge.webp" alt="" width={512} height={522} className="h-[clamp(64px,7vw,96px)] w-auto motion-safe:animate-[spin_28s_linear_infinite]" />
          </div>
        </div>

        {/* Title: ONE line filling the whole width left of the badge (full width on phones);
            size set by .hero-title in globals.css. Pinned above the photo and blended with it.
            The "8" is #3eede0, the exact opposite of the red (#c1121f): subtracted from the white
            page it shows red, and over the photo it inverts like the rest of the title. */}
        <h1 className="hero-title pointer-events-none sticky top-[64px] z-30 whitespace-nowrap pt-2 font-display uppercase leading-[0.9] tracking-[-0.005em] text-paper mix-blend-difference">
          {["The", "Art", "of", "8", "Weapons"].map((word, i) => (
            <Fragment key={word}>
              {i > 0 && " "}
              <span className="hero-word">
                <span style={{ animationDelay: `${120 + i * 90}ms` }} className={word === "8" ? "text-[#3eede0]" : undefined}>
                  {word}
                </span>
              </span>
            </Fragment>
          ))}
        </h1>

        {/* Quiet tagline row between the title and the photo (kept off the photo so the photo stays clean) */}
        <div className="mb-5 mt-3 flex items-center justify-between gap-4 sm:mb-7 sm:mt-4">
          <p className="flex min-w-0 items-center gap-2.5 whitespace-nowrap font-cond text-[13px] font-bold uppercase tracking-[0.12em] text-ink-2 sm:gap-3 sm:text-base sm:tracking-[0.16em]">
            <span className="h-[2px] w-6 bg-red sm:w-8" aria-hidden />
            Wear the Spirit of Siam
          </p>
          <Link href="/shop#collection" className="label -my-3 flex shrink-0 items-center gap-1.5 py-3 text-ink hover:text-red">
            <span className="sm:hidden">Shop</span>
            <span className="hidden sm:inline">Shop the collection</span>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden>
              <path d="M5 12h14m-6-6 6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </Link>
        </div>

        {/* Photo: normal flow, scrolls up over the badge and under the blended title.
            No wrapper with a z-index here: HeroCarousel layers itself around the h1. */}
        <HeroCarousel />
      </section>

      {/* Page content: opaque, so it covers the pinned badge as it scrolls up */}
      <div className="relative z-10 bg-paper pb-px">
        {/* Limited edition row */}
        <section id="limited" className="mx-auto max-w-[1200px] px-4 pt-4 sm:px-6 sm:pt-8">
          <div className="mb-6 flex items-end justify-between gap-4 pt-8 sm:pt-10">
            <h2 className="section-title">Limited edition</h2>
            <Link href="/shop#collection" className="label -my-3 flex items-center gap-1.5 py-3 text-ink hover:text-red">
              See more
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden>
                <path d="M5 12h14m-6-6 6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4 lg:gap-5">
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
            {/* 3 + 2 grid on desktop: 5 columns made the text too narrow to read.
                Hover flips a card to its negative (black card, white text, inverted icon). */}
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {SHIPPING_INFO.map((item, i) => (
                <li
                  key={item.title}
                  className="group relative flex gap-4 border border-line bg-paper p-4 transition-colors duration-300 hover:border-ink hover:bg-ink sm:flex-col sm:gap-0 sm:p-7"
                >
                  <span className="label absolute right-4 top-4 text-muted sm:right-5 sm:top-5 transition-colors duration-300 group-hover:text-paper/50" aria-hidden>
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center bg-ink text-paper transition-colors duration-300 group-hover:bg-paper group-hover:text-ink sm:mb-5 sm:h-12 sm:w-12">
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden>
                      <path d={item.icon} />
                    </svg>
                  </span>
                  <div className="min-w-0">
                  <h3 className="pr-6 font-cond text-base font-bold uppercase leading-tight tracking-[0.06em] text-ink transition-colors duration-300 group-hover:text-paper sm:pr-0 sm:text-lg">
                    {item.title}
                  </h3>
                  <span className="my-2 block h-0.5 w-10 bg-red sm:my-3" aria-hidden />
                  <p className="text-sm leading-relaxed text-ink-2 transition-colors duration-300 group-hover:text-paper/85 sm:text-[15px]">{item.text}</p>
                  </div>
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
                    <li key={n} className="flex gap-2.5 transition-colors duration-200 hover:text-red">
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
