"use client";

import Image from "next/image";
import Link from "next/link";
import { CATEGORIES, formatUsd, formatWeight, type Product } from "@/data/products";
import { useFavorites, useFavoritesHydrated } from "@/store/useFavorites";

const CARD_SIZES = "(min-width: 1200px) 280px, (min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw";

export function categoryLabel(product: Product): string {
  return CATEGORIES.find((c) => c.value === product.category)?.label ?? "";
}

// One framed card per product (the original mockup style): photo on top, then name in
// condensed caps with the price, and "CATEGORY · weight" underneath.
export default function ProductCard({ product, preload = false }: { product: Product; preload?: boolean }) {
  const isFavorite = useFavorites((s) => s.ids.includes(product.id));
  const toggle = useFavorites((s) => s.toggle);
  const hydrated = useFavoritesHydrated();
  const liked = hydrated && isFavorite;
  const hasPrice = product.priceThb > 0;

  return (
    <article className="group relative flex flex-col border border-line bg-paper transition-colors hover:border-line-strong">
      <Link
        href={`/shop/${product.slug}`}
        className="flex flex-1 flex-col"
        aria-label={`${product.name}, ${hasPrice ? formatUsd(product.priceUsd) : "coming soon"}`}
      >
        <div className="relative aspect-[4/5] overflow-hidden bg-paper-2">
          {/* Product shot, swapped for the worn photo on hover */}
          <Image
            src={product.images.front}
            alt=""
            fill
            sizes={CARD_SIZES}
            quality={90}
            preload={preload}
            className="object-cover transition-opacity duration-500 [@media(hover:hover)]:group-hover:opacity-0"
          />
          {/* Worn photo: hidden (so never downloaded, it is lazy) on touch screens, which have no hover */}
          <Image
            src={product.images.modelFront}
            alt=""
            fill
            sizes={CARD_SIZES}
            quality={90}
            className="hidden object-cover opacity-0 transition-opacity duration-500 group-hover:opacity-100 [@media(hover:hover)]:block"
          />
        </div>

        <div className="flex flex-1 flex-col gap-1 p-3 sm:p-4">
          {/* Price under the name until the cards are wide enough (xl, 4 columns ≥ 1280px) */}
          <div className="flex flex-col gap-0.5 xl:flex-row xl:items-start xl:justify-between xl:gap-3">
            <h3 className="font-cond text-[13px] font-bold uppercase leading-tight tracking-[0.06em] sm:text-sm">{noBreakHyphens(product.name)}</h3>
            {hasPrice && (
              <p className={`shrink-0 font-cond text-[13px] font-bold tracking-[0.04em] sm:text-sm ${product.limited ? "text-red" : "text-ink"}`}>
                {formatUsd(product.priceUsd)}
              </p>
            )}
          </div>
          <p className="text-[11px] uppercase tracking-[0.08em] text-muted">
            {categoryLabel(product)} · <span className="whitespace-nowrap">{formatWeight(product.weightG)}</span>
          </p>
        </div>
      </Link>

      {(product.badge || product.comingSoon) && (
        <span
          className={`label pointer-events-none absolute left-2.5 top-2.5 max-w-[calc(100%-4rem)] truncate px-2 py-1 !text-[10px] !tracking-[0.08em] ${
            product.limited ? "bg-red text-paper" : "border border-line bg-paper text-ink"
          }`}
        >
          {product.comingSoon ? "Coming soon" : product.badge}
        </span>
      )}

      <button
        type="button"
        onClick={() => toggle(product.id)}
        aria-pressed={liked}
        aria-label={liked ? `Remove ${product.name} from favourites` : `Add ${product.name} to favourites`}
        className="absolute right-2.5 top-2.5 flex h-10 w-10 items-center justify-center rounded-full border border-line bg-paper text-ink transition-colors hover:border-ink [@media(pointer:fine)]:h-8 [@media(pointer:fine)]:w-8"
      >
        <svg width="15" height="15" viewBox="0 0 24 24" fill={liked ? "var(--color-red)" : "none"} stroke={liked ? "var(--color-red)" : "currentColor"} strokeWidth="2" aria-hidden>
          <path d="M12 20s-7.5-4.6-9.2-9.4C1.7 7.4 3.8 4.5 7 4.5c2 0 3.4 1.1 5 3 1.6-1.9 3-3 5-3 3.2 0 5.3 2.9 4.2 6.1C19.5 15.4 12 20 12 20Z" strokeLinejoin="round" />
        </svg>
      </button>
    </article>
  );
}

/** "T-Shirt" must not wrap after the hyphen: use a non-breaking hyphen (U+2011). */
function noBreakHyphens(text: string): string {
  return text.replace(/-/g, "‑");
}
