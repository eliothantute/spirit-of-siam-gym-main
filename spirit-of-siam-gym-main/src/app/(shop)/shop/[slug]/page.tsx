import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import JacketFilm from "@/components/shop/JacketFilm";
import ProductDetail from "@/components/shop/ProductDetail";
import { getProductBySlug, products } from "@/data/products";

// Next 15+: params is a Promise and must be awaited.
type Props = { params: Promise<{ slug: string }> };

// Every product page is pre-rendered at build time. Unknown slugs → notFound() → 404.
export function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  if (!product) return {};
  return {
    title: product.name,
    description: product.description,
    alternates: { canonical: `/shop/${product.slug}` },
    openGraph: { images: [product.images.front] },
  };
}

// Next 16.3+ instant navigations: the shared App Shell (section + back link) must not
// read `params`, so the product is resolved inside a Suspense boundary.
export default function ProductPage({ params }: Props) {
  return (
    <>
      {/* Products with a baked 3D model open with a full-screen scroll film (+ 360° explore). */}
      <Suspense fallback={null}>
        <ProductFilm params={params} />
      </Suspense>
      <section id="details" className="mx-auto max-w-[1200px] scroll-mt-[64px] px-4 py-8 sm:px-6 sm:py-12">
        <Link href="/shop" className="label -my-3 mb-3 inline-block py-3 text-muted hover:text-ink">
          ← Back to shop
        </Link>
        <Suspense fallback={<ProductSkeleton />}>
          <Product params={params} />
        </Suspense>
      </section>
    </>
  );
}

async function ProductFilm({ params }: Props) {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  if (!product?.model3d) return null;
  return <JacketFilm base={product.model3d} name={product.name} detailsHref="#details" />;
}

async function Product({ params }: Props) {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  if (!product) notFound();
  return <ProductDetail key={product.id} product={product} />;
}

function ProductSkeleton() {
  return (
    <div className="grid animate-pulse gap-8 lg:grid-cols-2 lg:gap-14" aria-hidden>
      <div className="aspect-[4/5] bg-paper-2" />
      <div className="space-y-4">
        <div className="h-3 w-24 bg-paper-3" />
        <div className="h-12 w-3/4 bg-paper-3" />
        <div className="h-6 w-28 bg-paper-3" />
        <div className="h-20 w-full bg-paper-2" />
      </div>
    </div>
  );
}
