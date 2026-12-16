import type { Metadata } from "next";
import { Anton, Barlow, Barlow_Condensed } from "next/font/google";
import Image from "next/image";
import CartDrawer from "@/components/shop/CartDrawer";
import GlovePunch from "@/components/shop/GlovePunch";
import ShopHeader from "@/components/shop/ShopHeader";
import "../globals.css";

// Root layout for the shop and checkout pages (Tailwind, light store theme).
// The gym homepage has its own root layout in (home)/ and keeps its dark look.

const anton = Anton({ subsets: ["latin"], weight: "400", variable: "--font-anton" });
// Only the weights the shop actually uses (fewer font files to download).
const barlow = Barlow({ subsets: ["latin"], weight: ["400", "600"], variable: "--font-barlow" });
const barlowCondensed = Barlow_Condensed({ subsets: ["latin"], weight: ["600", "700"], variable: "--font-barlow-condensed" });

export const metadata: Metadata = {
  metadataBase: new URL("https://spiritofsiamgym.com"),
  title: { default: "Shop – Spirit Of Siam Muay Thai Gym", template: "%s – Spirit Of Siam Shop" },
  description: "T-shirts, Muay Thai shorts and the varsity jacket of Spirit of Siam Muay Thai Gym. Tracked worldwide shipping from Thailand.",
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/images/icon-192.png", type: "image/png" },
    ],
    apple: "/apple-touch-icon.png",
  },
};

export default function ShopRootLayout({ children }: { children: React.ReactNode }) {
  return (
    // data-scroll-behavior: lets Next turn off the CSS smooth scroll during route changes.
    <html lang="en" data-scroll-behavior="smooth" className={`${anton.variable} ${barlow.variable} ${barlowCondensed.variable}`}>
      <body className="flex min-h-screen flex-col antialiased">
        <ShopHeader />
        <main className="flex-1 pt-[64px]">{children}</main>
        <footer className="border-t border-line">
          <div className="mx-auto flex max-w-[1200px] flex-col gap-4 px-4 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <div className="flex items-center gap-3">
              <Image src="/images/logo/spirit-of-siam-logo.webp" alt="" width={36} height={36} className="h-9 w-9" />
              <p className="text-sm text-muted">Spirit of Siam Muay Thai Gym — Chiang Mai, Thailand</p>
            </div>
            <p className="label text-muted">Prices in USD · Charged in THB · Worldwide tracked shipping</p>
          </div>
        </footer>
        <CartDrawer />
        <GlovePunch />
      </body>
    </html>
  );
}
