"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

// Shop banner: the hero photos cross-fade on their own behind one fixed line of text.
// No arrows. Images: /public/images/hero/heroN.webp (1376×768).
const IMAGES = ["/images/hero/hero2.webp", "/images/hero/hero1.webp", "/images/hero/hero3.webp", "/images/hero/hero4.webp", "/images/hero/hero5.webp"];

const AUTOPLAY_MS = 5000;

export default function HeroCarousel() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    // Respect "reduce motion": keep the first photo.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setIndex((i) => (i + 1) % IMAGES.length), AUTOPLAY_MS);
    return () => clearInterval(t);
  }, []);

  return (
    <div className="relative aspect-[4/5] max-h-[calc(100svh-150px)] w-full overflow-hidden bg-ink sm:aspect-[16/9] lg:aspect-[2/1] lg:max-h-[calc(100svh-210px)]">
      {IMAGES.map((src, i) => (
        <Image
          key={src}
          src={src}
          alt=""
          fill
          sizes="(min-width: 1200px) 1152px, 100vw"
          quality={90}
          preload={i === 0}
          loading={i === 0 ? undefined : "eager"}
          className={`object-cover transition-opacity duration-1000 ${i === index ? "opacity-100" : "opacity-0"}`}
        />
      ))}
      {/* Legibility gradient behind the text */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />

      <p className="absolute inset-x-0 bottom-0 p-5 font-display text-[clamp(32px,6vw,72px)] uppercase leading-[0.95] text-paper sm:p-8">
        Wear the Spirit of Siam
      </p>

      <div className="absolute right-4 top-4 flex gap-1.5 sm:right-6 sm:top-6" aria-hidden>
        {IMAGES.map((src, i) => (
          <span key={src} className={`h-1.5 rounded-full transition-all duration-500 ${i === index ? "w-5 bg-paper" : "w-1.5 bg-paper/50"}`} />
        ))}
      </div>
    </div>
  );
}
