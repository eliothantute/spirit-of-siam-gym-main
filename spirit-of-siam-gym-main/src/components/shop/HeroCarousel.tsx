"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

// Shop banner: full-bleed photos that cross-fade on their own (no arrows, no text on top), each
// slowly zooming while on screen ("Ken Burns"); a thin red line counts down to the next photo.
// Images: /public/images/hero/heroN.webp (2752×1536).
const IMAGES = ["/images/hero/hero2.webp", "/images/hero/hero1.webp", "/images/hero/hero3.webp", "/images/hero/hero4.webp", "/images/hero/hero5.webp"];

const AUTOPLAY_MS = 6000;
const FADE_MS = 1200;

export default function HeroCarousel() {
  const [index, setIndex] = useState(0);
  const [animated, setAnimated] = useState(false);
  // Photos are mounted progressively: the current one + the next (so it is ready for the
  // cross-fade). Avoids downloading all 5 large photos on arrival, which matters on phones.
  const [mounted, setMounted] = useState(2);

  useEffect(() => {
    // Respect "reduce motion": first photo only, no zoom, no progress line.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const start = requestAnimationFrame(() => setAnimated(true));
    const t = setInterval(() => {
      setIndex((i) => {
        const next = (i + 1) % IMAGES.length;
        setMounted((m) => Math.min(IMAGES.length, Math.max(m, next + 2)));
        return next;
      });
    }, AUTOPLAY_MS);
    return () => {
      cancelAnimationFrame(start);
      clearInterval(t);
    };
  }, []);

  // Full bleed: the photo breaks out of the 1200px container to the screen edges
  // (negative margin, NOT a transform: a transform would create a stacking context).
  // Photo layer z-10: scrolls over the pinned badge (z-0) and under the pinned, blended h1 (z-30).
  // The root has no z-index on purpose, so these layers interleave with the h1 in shop/page.tsx.
  return (
    <div className="relative ml-[calc(50%-50vw)] h-[68svh] min-h-[380px] w-screen sm:h-[78svh] sm:min-h-[480px]">
      <div className="absolute inset-0 z-10 overflow-hidden bg-ink">
        {IMAGES.slice(0, mounted).map((src, i) => {
          const active = i === index;
          return (
            <Image
              key={src}
              src={src}
              alt=""
              fill
              sizes="100vw"
              quality={90}
              preload={i === 0}
              fetchPriority={i === 0 ? "high" : "low"}
              className="object-cover"
              style={{
                opacity: active ? 1 : 0,
                // Ken Burns: zoom in slowly while shown; reset only once faded out.
                transform: animated && active ? "scale(1.1)" : "scale(1)",
                transition: active
                  ? `opacity ${FADE_MS}ms ease, transform ${AUTOPLAY_MS + FADE_MS}ms ease-out`
                  : `opacity ${FADE_MS}ms ease, transform 0ms linear ${FADE_MS}ms`,
              }}
            />
          );
        })}
        {/* Progress to the next photo: restarts on every slide (keyed by index) */}
        <div className="absolute inset-x-0 bottom-0 h-[3px] bg-paper/15" aria-hidden>
          {animated && (
            <div key={index} className="h-full origin-left bg-red" style={{ animation: `hero-progress ${AUTOPLAY_MS}ms linear both` }} />
          )}
        </div>
      </div>
    </div>
  );
}
