"use client";

import { useEffect, useRef } from "react";

// Pins the shop hero (title + banner) to the top of the screen while the rest of the
// page scrolls over it like a stacked card. As it gets covered, the hero recedes:
// it scales down slightly and darkens. Progress is written to the --pin CSS variable
// (0 → 1 over the hero's height) on each animation frame; no React re-render.
// The content that slides over it must be opaque and stacked above (see shop/page.tsx).
export default function HeroPin({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const progress = Math.min(1, Math.max(0, window.scrollY / Math.max(1, el.offsetHeight)));
      el.style.setProperty("--pin", progress.toFixed(3));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <section ref={ref} className="sticky top-0 z-0 [--pin:0]">
      <div
        className="origin-[50%_20%] will-change-transform"
        style={{ transform: "scale(calc(1 - var(--pin) * 0.07))", filter: "brightness(calc(1 - var(--pin) * 0.45))" }}
      >
        {children}
      </div>
    </section>
  );
}
