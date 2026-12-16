"use client";

import { useState } from "react";
import { CATEGORIES, products, type ProductCategory } from "@/data/products";
import { useFavorites, useFavoritesHydrated } from "@/store/useFavorites";
import { matchesQuery, useShopSearch } from "@/store/useShopSearch";
import ProductCard, { categoryLabel } from "./ProductCard";

type Filter = ProductCategory | "all" | "favorites";

export default function ShopGrid() {
  const [filter, setFilter] = useState<Filter>("all");
  const query = useShopSearch((s) => s.query);
  const setQuery = useShopSearch((s) => s.setQuery);
  const favoriteIds = useFavorites((s) => s.ids);
  const hydrated = useFavoritesHydrated();
  const favorites = hydrated ? favoriteIds : [];

  const shown = products.filter(
    (p) =>
      (filter === "all" || (filter === "favorites" ? favorites.includes(p.id) : p.category === filter)) &&
      matchesQuery(p, query, categoryLabel(p)),
  );
  // Show the Favourites pill once something is liked (or while it is the active filter).
  const pills: { value: Filter; label: string }[] = [
    ...CATEGORIES,
    ...(favorites.length > 0 || filter === "favorites" ? [{ value: "favorites" as const, label: `♥ Favourites (${favorites.length})` }] : []),
  ];

  return (
    <section id="collection" className="mx-auto max-w-[1200px] px-4 py-12 sm:px-6 sm:py-16">
      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <h2 className="section-title flex items-baseline gap-3">
          All collection
          <span className="label font-sans text-muted">
            {shown.length} item{shown.length === 1 ? "" : "s"}
          </span>
        </h2>
        <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0" role="group" aria-label="Filter products">
          {pills.map((c) => {
            const active = c.value === filter;
            return (
              <button
                key={c.value}
                type="button"
                aria-pressed={active}
                onClick={() => setFilter(c.value)}
                className={`label shrink-0 border px-4 py-2 transition-colors ${
                  active ? "border-ink bg-ink text-paper" : "border-line text-ink-2 hover:border-ink"
                }`}
              >
                {c.label}
              </button>
            );
          })}
        </div>
      </div>

      {query.trim() && (
        <p className="mb-5 text-sm text-muted">
          Results for “<span className="text-ink">{query.trim()}</span>” ·{" "}
          <button type="button" onClick={() => setQuery("")} className="underline underline-offset-4 hover:text-ink">
            Clear search
          </button>
        </p>
      )}

      {shown.length > 0 ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 lg:gap-5">
          {shown.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      ) : (
        <p className="border border-dashed border-line px-6 py-16 text-center text-muted">
          {filter === "favorites" ? "No favourites yet — tap the heart on a product to save it." : "No products match your search."}
        </p>
      )}
    </section>
  );
}
