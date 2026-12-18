// Product catalog: the ONLY source of truth for prices.
// /api/checkout looks products up here by id and never trusts prices sent by the browser.
//
// Generated from CATALOGUE.md (repo root) — edit that file first, then this one.
// Still pending from the coach: size guides in cm.

export type ProductCategory = "shirt" | "shorts" | "jacket";

export interface SizeChartRow {
  size: string;
  chestCm: number;
  lengthCm: number;
}

export interface ProductImages {
  front: string;
  back: string;
  modelFront: string;
  modelBack: string;
  /** More views after the four standard ones (e.g. 3D renders of a detail). */
  extra?: { key: string; src: string; label: string }[];
}

export interface Product {
  /** Also the folder name in /public/images/products. */
  id: string;
  slug: string;
  name: string;
  /** Price in Thai Baht (whole THB). THE amount charged: sent to Stripe as satangs, Math.round(priceThb * 100). 0 = no price yet (must be comingSoon). */
  priceThb: number;
  /** Display price in US dollars (what the site shows). Fixed, ≈ priceThb / THB_PER_USD rounded to .99. Never charged. */
  priceUsd: number;
  /** Packed weight in grams, used to compute shipping from the parcel's total weight. */
  weightG: number;
  category: ProductCategory;
  description: string;
  /** Empty array = one-size product (no size selection). */
  sizes: string[];
  images: ProductImages;
  /** Size guide in cm. If absent, T-shirts fall back to the generic size chart image; other categories show no guide. */
  sizeChart?: SizeChartRow[];
  /** Folder in /public/models holding a baked 3D model (jacket.glb, textures). The product page then opens with a scroll film + 360° explore. */
  model3d?: string;
  /** Shown in the shop but cannot be added to the cart or bought. */
  comingSoon?: boolean;
  /** Small label on the product card (e.g. "Ring Ready"). */
  badge?: string;
  /** Limited edition: red badge and red price. */
  limited?: boolean;
  /** Shown in the "Limited Edition" row at the top of the shop. */
  featured?: boolean;
}

export const CATEGORIES: { value: ProductCategory | "all"; label: string }[] = [
  { value: "all", label: "All" },
  { value: "shirt", label: "T-Shirts" },
  { value: "jacket", label: "Outerwear" },
  { value: "shorts", label: "Muay Thai Shorts" },
];

/** Singular label shown above the product name. */
export const CATEGORY_LABEL: Record<ProductCategory, string> = {
  shirt: "T-Shirt",
  shorts: "Muay Thai Shorts",
  jacket: "Outerwear",
};

const SIZES = ["S", "M", "L", "XL"];
const SHIRT_WEIGHT_G = 300;
const SHORTS_WEIGHT_G = 400;
const JACKET_WEIGHT_G = 1200;

/** /images/products/<slug>/<slug>-{front,back,model-front,model-back}.webp (1200×1500, 4:5). */
function imagesFor(slug: string): ProductImages {
  const base = `/images/products/${slug}/${slug}`;
  return {
    front: `${base}-front.webp`,
    back: `${base}-back.webp`,
    modelFront: `${base}-model-front.webp`,
    modelBack: `${base}-model-back.webp`,
  };
}

export const products: Product[] = [
  {
    id: "black-and-green-shirt-limited-edition",
    slug: "black-and-green-shirt-limited-edition",
    name: "Black and Green T-Shirt (Limited Edition)",
    priceThb: 850,
    priceUsd: 25.99,
    weightG: SHIRT_WEIGHT_G,
    category: "shirt",
    description:
      "Exclusive limited-edition Spirit of Siam T-shirt, featuring a distinctive black and green design. Made for those who represent the Spirit of Siam Muay Thai Gym.",
    sizes: SIZES,
    images: imagesFor("black-and-green-shirt-limited-edition"),
    badge: "Limited Edition",
    limited: true,
    featured: true,
  },
  {
    id: "black-and-red-shirt",
    slug: "black-and-red-shirt",
    name: "Black and Red T-Shirt",
    priceThb: 680,
    priceUsd: 20.99,
    weightG: SHIRT_WEIGHT_G,
    category: "shirt",
    description: "Design featuring the Spirit of Siam identity and the iconic “The Art of 8 Weapons”",
    sizes: SIZES,
    images: imagesFor("black-and-red-shirt"),
    badge: "8 Weapons",
  },
  {
    id: "spirit-black-shirt",
    slug: "spirit-black-shirt",
    name: "Spirit Black T-Shirt",
    priceThb: 680,
    priceUsd: 20.99,
    weightG: SHIRT_WEIGHT_G,
    category: "shirt",
    description: "A clean and versatile design suitable for training and casual wear",
    sizes: SIZES,
    images: imagesFor("spirit-black-shirt"),
    badge: "Fighter Edition",
    featured: true,
  },
  {
    id: "varsity-jacket",
    slug: "varsity-jacket",
    name: "Varsity Jacket",
    priceThb: 2210,
    priceUsd: 67.99,
    weightG: JACKET_WEIGHT_G,
    category: "jacket",
    description:
      "An elegant varsity jacket combining classic athletic style with the identity of Spirit of Siam. Featuring the gym’s name on the front and the iconic “The Art of 8 Weapons” logo on the back. A distinctive design inspired by the tradition and spirit of Muay Thai",
    sizes: ["M", "L", "XL"],
    // front, back, three-quarter and detail are Cycles renders of the CLO jacket (3D/scripts/clo_turntable.py catalog)
    images: {
      ...imagesFor("varsity-jacket"),
      // new file names so CDN / image-optimizer caches of the old AI photos are not served
      front: "/images/products/varsity-jacket/varsity-jacket-front-3d.webp",
      back: "/images/products/varsity-jacket/varsity-jacket-back-3d.webp",
      extra: [
        { key: "three-quarter", src: "/images/products/varsity-jacket/varsity-jacket-three-quarter.webp", label: "Three-quarter" },
        { key: "detail", src: "/images/products/varsity-jacket/varsity-jacket-detail.webp", label: "Detail: crest and suede sleeve" },
      ],
    },
    model3d: "/models/varsity-jacket/",
    badge: "Signature Drop",
    featured: true,
  },
  {
    id: "casual-red-shirt",
    slug: "casual-red-shirt",
    name: "Casual Red T-Shirt",
    priceThb: 680,
    priceUsd: 20.99,
    weightG: SHIRT_WEIGHT_G,
    category: "shirt",
    description: "Perfect for everyday wearing with the identity and style of our gym.",
    sizes: SIZES,
    images: imagesFor("casual-red-shirt"),
    badge: "Everyday",
  },
  {
    id: "casual-black-shirt",
    slug: "casual-black-shirt",
    name: "Casual Black T-Shirt",
    priceThb: 680,
    priceUsd: 20.99,
    weightG: SHIRT_WEIGHT_G,
    category: "shirt",
    description:
      "Classic black Spirit of Siam T-shirt. A clean and versatile design suitable for training and casual wear.",
    sizes: SIZES,
    images: imagesFor("casual-black-shirt"),
    badge: "Classic",
  },
  {
    id: "spirit-cotton-shirt",
    slug: "spirit-cotton-shirt",
    name: "Spirit Cotton T-Shirt",
    priceThb: 680, // given as US$20.99 ≈ 680 THB; same as the mockup
    priceUsd: 20.99,
    weightG: SHIRT_WEIGHT_G,
    category: "shirt",
    description:
      "An elegant cotton T-shirt featuring the Spirit of Siam name printed on the chest. Designed for everyday casual wear, combining comfort, simplicity and the identity of our Muay Thai gym.",
    sizes: SIZES,
    images: imagesFor("spirit-cotton-shirt"),
    badge: "Cotton",
  },
  {
    id: "red-and-white-muay-thai-short",
    slug: "red-and-white-muay-thai-short",
    name: "Red and White Muay Thai Short",
    priceThb: 1700,
    priceUsd: 51.99,
    weightG: SHORTS_WEIGHT_G,
    category: "shorts",
    description:
      "Our iconic Red and white Muay Thai shorts featuring the Spirit of Siam identity. Designed for freedom of movement, comfort and performance, whether training at the gym or competing in the ring. Represent Spirit of Siam with every strike, kick and fight.",
    sizes: SIZES,
    images: imagesFor("red-and-white-muay-thai-short"),
    badge: "Ring Ready",
  },
  {
    id: "black-and-green-muay-thai-short",
    slug: "black-and-green-muay-thai-short",
    name: "Black and Green Muay Thai Short",
    priceThb: 1700,
    priceUsd: 51.99,
    weightG: SHORTS_WEIGHT_G,
    category: "shorts",
    description:
      "Exclusive limited-edition Muay Thai shorts in black and green, designed for comfort training and representing Spirit of Siam with style",
    sizes: SIZES,
    images: imagesFor("black-and-green-muay-thai-short"),
    badge: "Limited Edition",
    limited: true,
    featured: true,
  },
  {
    id: "blue-and-white-muay-thai-short",
    slug: "blue-and-white-muay-thai-short",
    name: "Blue and White Muay Thai Short",
    priceThb: 1700,
    priceUsd: 51.99,
    weightG: SHORTS_WEIGHT_G,
    category: "shorts",
    description:
      "Our iconic Blue and white Muay Thai shorts featuring the Spirit of Siam identity. Designed for freedom of movement, comfort and performance, whether training at the gym or competing in the ring. Represent Spirit of Siam with every strike, kick and fight.",
    sizes: SIZES,
    images: imagesFor("blue-and-white-muay-thai-short"),
    badge: "Ring Ready",
  },
];

/** A product can be bought only if it is not "coming soon" and has a real price. */
export function isPurchasable(product: Product): boolean {
  return !product.comingSoon && product.priceThb > 0;
}

/** Maximum quantity per cart line (enforced in the cart and again in /api/checkout). */
export const MAX_QTY_PER_LINE = 10;

/** Size chart images per category (shown when a product has no cm table). */
export const SIZE_CHART_IMAGES: Partial<Record<ProductCategory, { src: string; width: number; height: number }>> = {
  shirt: { src: "/images/shop/size-chart.jpg", width: 723, height: 179 }, // old homepage chart, inches
  shorts: { src: "/images/sizes-chart/shorts-size-chart.webp", width: 864, height: 1152 },
};

/** Products for the "Limited Edition" row, in the mockup's order. */
const FEATURED_ORDER = ["black-and-green-shirt-limited-edition", "varsity-jacket", "black-and-green-muay-thai-short", "spirit-black-shirt"];
export const featuredProducts: Product[] = products
  .filter((p) => p.featured)
  .sort((a, b) => FEATURED_ORDER.indexOf(a.id) - FEATURED_ORDER.indexOf(b.id));

/** "300 g" / "1.2 kg" */
export function formatWeight(g: number): string {
  return g >= 1000 ? `${(g / 1000).toLocaleString("en-US", { maximumFractionDigits: 1 })} kg` : `${g} g`;
}

export function getProductById(id: string): Product | undefined {
  return products.find((p) => p.id === id);
}

export function getProductBySlug(slug: string): Product | undefined {
  return products.find((p) => p.slug === slug);
}

/** Reference rate used to set the USD display prices (US$20.99 = 680 THB). Display only. */
export const THB_PER_USD = 32.4;

/** "$20.99" — prices are SHOWN in US dollars on the site. */
export function formatUsd(amount: number): string {
  return "$" + amount.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

/** "2,210 THB" — the currency actually charged (Stripe Checkout shows THB). */
export function formatThb(amount: number): string {
  return `${amount.toLocaleString("en-US")} THB`;
}
