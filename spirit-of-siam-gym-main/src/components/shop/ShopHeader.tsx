"use client";

/* eslint-disable @next/next/no-html-link-for-pages */
// Links to "/" (logo, Home) are plain <a> on purpose: the homepage has its own root layout and
// script, so it must be loaded with a full page load, not client-side navigation.

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { selectItemCount, useCartStore } from "@/store/useCartStore";
import { useCartHydrated } from "@/store/useCartHydrated";
import { useShopSearch } from "@/store/useShopSearch";

const NAV = [
  { href: "/shop#limited", label: "Limited" },
  { href: "/shop#collection", label: "Collection" },
  { href: "/shop#shipping", label: "Shipping" },
];

export default function ShopHeader() {
  const count = useCartStore(selectItemCount);
  const openCart = useCartStore((s) => s.openCart);
  const hydrated = useCartHydrated();
  const shown = hydrated ? count : 0;
  const [searchOpen, setSearchOpen] = useState(false); // mobile only
  const pathname = usePathname();
  const heroGone = useHeroScrolledPast(pathname);
  const hidden = heroGone && !searchOpen;

  // Fixed at the top. On /shop the hero scrolls underneath it; once the hero has fully
  // scrolled away the header slides up out of view, and comes back when you scroll back to the hero.
  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 border-b border-line bg-paper/95 backdrop-blur-md transition-transform duration-300 ${
        hidden ? "-translate-y-full" : "translate-y-0"
      }`}
    >
      <div className="mx-auto flex h-[64px] max-w-[1200px] items-center gap-4 px-4 sm:px-6">
        {/* Logo → gym homepage (plain <a>: the homepage has its own root layout, see top of file) */}
        <a href="/" className="group flex shrink-0 items-center gap-2.5" aria-label="Spirit of Siam Muay Thai Gym — home page">
          <Image src="/images/logo/spirit-of-siam-logo.webp" alt="" width={40} height={40} className="h-10 w-10" preload />
          {/* Logotype drawn through a mask so its colour can change: ink, red on hover */}
          <span
            className="hidden h-[22px] w-[122px] bg-ink transition-colors duration-200 [mask:url(/images/logo/spirit-of-siam-typography-dark.webp)_center/contain_no-repeat] group-hover:bg-red sm:block"
            aria-hidden
          />
        </a>

        <nav className="ml-2 hidden items-center gap-6 md:flex" aria-label="Shop">
          <a href="/" className="label py-3 text-ink-2 transition-colors hover:text-red">
            Home
          </a>
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className="label py-3 text-ink-2 transition-colors hover:text-red">
              {n.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-1 sm:gap-2">
          <SearchBox className="hidden w-56 md:flex lg:w-64" />
          <button
            type="button"
            onClick={() => setSearchOpen((o) => !o)}
            className="flex h-10 w-10 items-center justify-center text-ink hover:text-red md:hidden"
            aria-label={searchOpen ? "Close search" : "Search products"}
            aria-expanded={searchOpen}
          >
            <SearchIcon />
          </button>
          <button
            type="button"
            onClick={openCart}
            className="relative flex h-10 w-10 items-center justify-center text-ink transition-colors hover:text-red"
            aria-label={`Open cart, ${shown} item${shown === 1 ? "" : "s"}`}
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden>
              <path d="M6 7h12l-1 13H7L6 7Z" strokeLinejoin="round" />
              <path d="M9 7a3 3 0 0 1 6 0" />
            </svg>
            {shown > 0 && (
              <span className="absolute right-0.5 top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-red px-1 font-cond text-[10px] font-bold text-paper">
                {shown}
              </span>
            )}
          </button>
        </div>
      </div>

      {searchOpen && (
        <div className="border-t border-line px-4 py-3 md:hidden">
          <SearchBox autoFocus onSubmitted={() => setSearchOpen(false)} />
        </div>
      )}
    </header>
  );
}

function SearchBox({ className = "", autoFocus, onSubmitted }: { className?: string; autoFocus?: boolean; onSubmitted?: () => void }) {
  const query = useShopSearch((s) => s.query);
  const setQuery = useShopSearch((s) => s.setQuery);
  const pathname = usePathname();
  const router = useRouter();

  return (
    <form
      role="search"
      className={`flex items-center border border-line bg-paper-2 focus-within:border-ink ${className}`}
      onSubmit={(e) => {
        e.preventDefault();
        // The grid on /shop filters live; from any other page, go to it.
        if (pathname !== "/shop") router.push("/shop#collection");
        else document.getElementById("collection")?.scrollIntoView({ behavior: "smooth" });
        onSubmitted?.();
      }}
    >
      <input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search…"
        aria-label="Search products"
        autoFocus={autoFocus}
        className="min-w-0 flex-1 bg-transparent px-3 py-2 text-sm text-ink placeholder:text-muted focus:outline-none [&::-webkit-search-cancel-button]:hidden"
      />
      <button type="submit" className="flex h-9 w-9 items-center justify-center text-muted hover:text-ink" aria-label="Search">
        <SearchIcon size={16} />
      </button>
    </form>
  );
}

function SearchIcon({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
      <circle cx="11" cy="11" r="6.5" />
      <path d="m16 16 4.5 4.5" strokeLinecap="round" />
    </svg>
  );
}

/** true once the /shop hero (#shop-hero) has completely scrolled up under the header. */
function useHeroScrolledPast(pathname: string): boolean {
  // Keyed by page, so leaving /shop resets it without a setState in the effect body.
  const [state, setState] = useState<{ path: string; gone: boolean }>({ path: "", gone: false });
  useEffect(() => {
    const hero = document.getElementById("shop-hero");
    if (!hero) return; // pages without a hero: header always shown
    // The hero counts as gone when no part of it is visible below the 64px header.
    const io = new IntersectionObserver(
      ([entry]) => setState({ path: pathname, gone: !entry.isIntersecting && entry.boundingClientRect.top < 0 }),
      { rootMargin: "-64px 0px 0px 0px" },
    );
    io.observe(hero);
    return () => io.disconnect();
  }, [pathname]);
  return state.path === pathname && state.gone;
}
