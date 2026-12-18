"use client";

import { useState } from "react";
import { CATEGORY_LABEL, formatThb, formatUsd, formatWeight, isPurchasable, SIZE_CHART_IMAGES, type Product } from "@/data/products";
import { useCartStore } from "@/store/useCartStore";
import { useFavorites, useFavoritesHydrated } from "@/store/useFavorites";
import Jacket360 from "./Jacket360";
import ProductGallery from "./ProductGallery";
import SizeGuide from "./SizeGuide";

export default function ProductDetail({ product }: { product: Product }) {
  const addItem = useCartStore((s) => s.addItem);
  const openCart = useCartStore((s) => s.openCart);
  const isFavorite = useFavorites((s) => s.ids.includes(product.id));
  const toggleFavorite = useFavorites((s) => s.toggle);
  const liked = useFavoritesHydrated() && isFavorite;

  const views = [
    { key: "front", src: product.images.front, label: "Front" },
    { key: "back", src: product.images.back, label: "Back" },
    { key: "model-front", src: product.images.modelFront, label: "Worn, front" },
    { key: "model-back", src: product.images.modelBack, label: "Worn, back" },
    ...(product.images.extra ?? []),
  ];
  const purchasable = isPurchasable(product);
  const chartImage = SIZE_CHART_IMAGES[product.category];
  const hasSizeGuide = (product.sizeChart?.length ?? 0) > 0 || !!chartImage;
  const [size, setSize] = useState<string | null>(null);
  const [sizeError, setSizeError] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);

  const needsSize = product.sizes.length > 0;

  function addToCart() {
    if (needsSize && !size) {
      setSizeError(true);
      return;
    }
    addItem(product.id, size ?? "", 1);
    openCart();
  }

  return (
    <div className="grid gap-8 lg:grid-cols-2 lg:gap-14">
      {/* Gallery (4:5). Products with a baked 3D model also get a "View in 360°" card next to the buy button. */}
      <ProductGallery name={product.name} views={views} />

      <div className="flex flex-col">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <span className="label text-muted">{CATEGORY_LABEL[product.category]}</span>
          {product.badge && (
            <span className={`label px-2 py-0.5 !text-[10px] ${product.limited ? "bg-red text-paper" : "border border-line text-ink"}`}>
              {product.badge}
            </span>
          )}
        </div>
        <h1 className="mb-3 font-display text-[clamp(34px,5vw,52px)] uppercase leading-[0.95]">{product.name}</h1>
        {product.priceThb > 0 && (
          <p className={`mb-6 font-cond text-2xl font-bold tracking-[0.04em] ${product.limited ? "text-red" : "text-ink"}`}>
            {formatUsd(product.priceUsd)}
            <span className="ml-2 align-middle font-sans text-sm font-normal tracking-normal text-muted">≈ {formatThb(product.priceThb)}</span>
          </p>
        )}
        <p className="mb-8 max-w-prose text-[15px] leading-relaxed text-ink-2">{product.description}</p>

        {needsSize && purchasable && (
          <div className="mb-8">
            <div className="mb-3 flex items-center justify-between">
              <span className={`label ${sizeError ? "text-red" : "text-muted"}`}>
                {sizeError ? "Please choose a size" : size ? `Size: ${size}` : "Size"}
              </span>
              {hasSizeGuide && (
                <button type="button" onClick={() => setGuideOpen(true)} className="label -my-3 py-3 text-ink underline underline-offset-4 hover:text-red">
                  Size guide
                </button>
              )}
            </div>
            <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Size">
              {product.sizes.map((s) => (
                <button
                  key={s}
                  type="button"
                  role="radio"
                  aria-checked={size === s}
                  onClick={() => {
                    setSize(s);
                    setSizeError(false);
                  }}
                  className={`min-w-14 border px-3 py-3 font-cond text-sm font-bold tracking-[0.06em] transition-colors ${
                    size === s ? "border-ink bg-ink text-paper" : `${sizeError ? "border-red" : "border-line"} text-ink hover:border-ink`
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="flex gap-2">
          {!purchasable ? (
            <button type="button" disabled className="btn-primary flex-1 sm:flex-none sm:px-14">
              Coming soon
            </button>
          ) : (
            <button type="button" onClick={addToCart} className="btn-primary flex-1 sm:flex-none sm:px-14">
              Add to cart
            </button>
          )}
          <button
            type="button"
            onClick={() => toggleFavorite(product.id)}
            aria-pressed={liked}
            aria-label={liked ? "Remove from favourites" : "Add to favourites"}
            className="flex w-14 items-center justify-center border border-line transition-colors hover:border-ink"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill={liked ? "var(--color-red)" : "none"} stroke={liked ? "var(--color-red)" : "currentColor"} strokeWidth="2" aria-hidden>
              <path d="M12 20s-7.5-4.6-9.2-9.4C1.7 7.4 3.8 4.5 7 4.5c2 0 3.4 1.1 5 3 1.6-1.9 3-3 5-3 3.2 0 5.3 2.9 4.2 6.1C19.5 15.4 12 20 12 20Z" strokeLinejoin="round" />
            </svg>
          </button>
        </div>

        {product.model3d && <Jacket360 base={product.model3d} name={product.name} thumb={product.images.front} />}

        <ul className="mt-10 space-y-2 border-t border-line pt-6 text-sm text-muted">
          <li>Weight {formatWeight(product.weightG)} · tracked shipping from Thailand, or pick up at the gym</li>
          <li>Shipping calculated by destination and parcel weight. Import duties and taxes not included.</li>
          <li>Prices in US dollars. Payment is processed in Thai baht (THB), by card or PromptPay.</li>
        </ul>
      </div>

      <SizeGuide open={guideOpen && hasSizeGuide} onClose={() => setGuideOpen(false)} rows={product.sizeChart} image={chartImage} />
    </div>
  );
}
