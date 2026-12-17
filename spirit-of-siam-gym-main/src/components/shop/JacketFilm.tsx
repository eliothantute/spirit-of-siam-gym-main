"use client";

import { useEffect, useRef, useState } from "react";

// Full-bleed scroll film of a product's baked 3D model (src/lib/jacket360/film.ts), shown at the top of
// its product page. The section is tall; its inner frame sticks to the viewport while the page scroll
// plays the shots. "Explore 360°" opens the cinema bars and lets the visitor orbit the jacket.
const SECTION_HEIGHT = "720svh";

type Film = { setProgress(p: number): void; setExplore(on: boolean): void; dispose(): void };

export default function JacketFilm({ base, name, detailsHref }: { base: string; name: string; detailsHref: string }) {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const filmRef = useRef<Film | null>(null);
  const lastY = useRef(0);
  const [ready, setReady] = useState(false);
  const [title, setTitle] = useState(false);
  const [explore, setExplore] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    const section = sectionRef.current;
    if (!canvas || !section) return;
    // page scroll → film progress (0 when the section top reaches the viewport top, 1 at its end)
    function onScroll() {
      const r = section!.getBoundingClientRect();
      const span = r.height - innerHeight;
      filmRef.current?.setProgress(span > 0 ? Math.min(1, Math.max(0, -r.top / span)) : 0);
      setScrolled(r.top < -40);
      // scrolling away from the 360° view returns to the film
      if (Math.abs(scrollY - lastY.current) > 120) setExplore(false);
    }
    let cancelled = false;
    import("@/lib/jacket360/film")
      .then(({ createJacketFilm }) => {
        if (cancelled) return;
        filmRef.current = createJacketFilm(canvas, { base, onReady: () => setReady(true), onTitle: setTitle });
        onScroll();
      })
      .catch((err) => console.error("Jacket film failed to start", err));
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll);
    return () => {
      cancelled = true;
      removeEventListener("scroll", onScroll);
      removeEventListener("resize", onScroll);
      filmRef.current?.dispose();
      filmRef.current = null;
    };
  }, [base]);

  useEffect(() => {
    lastY.current = scrollY;
    filmRef.current?.setExplore(explore);
  }, [explore]);

  const bar = "pointer-events-none absolute inset-x-0 z-10 h-[9svh] bg-black transition-transform duration-[1100ms] ease-[cubic-bezier(.7,0,.2,1)]";
  return (
    <section ref={sectionRef} aria-label={`${name} in 3D`} data-no-punch className="relative bg-[#030304]" style={{ height: SECTION_HEIGHT }}>
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        <canvas
          ref={canvasRef}
          aria-label={`${name}, 3D film`}
          data-explore={explore}
          className={`absolute inset-0 h-full w-full transition-opacity duration-1000 ${ready ? "opacity-100" : "opacity-0"} ${
            explore ? "touch-none" : "pointer-events-none"
          }`}
        />
        {!ready && (
          <span className="absolute left-1/2 top-1/2 h-8 w-8 -translate-x-1/2 -translate-y-1/2 animate-spin rounded-full border-2 border-white/15 border-t-white/70" aria-hidden />
        )}

        {/* cinema bars: open up in 360° mode */}
        <div className={`${bar} top-0 ${explore ? "-translate-y-full" : ""}`} aria-hidden />
        <div className={`${bar} bottom-0 ${explore ? "translate-y-full" : ""}`} aria-hidden />

        {/* scroll hint at the start */}
        <div
          className={`pointer-events-none absolute bottom-[calc(9svh+28px)] left-1/2 z-20 -translate-x-1/2 text-center font-cond text-[11px] font-semibold uppercase tracking-[0.4em] text-white/55 transition-opacity duration-700 ${
            ready && !scrolled && !explore ? "opacity-100" : "opacity-0"
          }`}
          aria-hidden
        >
          Scroll
          <span className="mx-auto mt-3 block h-10 w-px origin-top animate-[drip_1.8s_cubic-bezier(.6,0,.2,1)_infinite] bg-gradient-to-b from-white to-transparent" />
        </div>

        {/* end title: right of the jacket on wide screens, under it on phones */}
        <div
          className={`pointer-events-none absolute inset-x-6 bottom-[calc(9svh+96px)] z-20 text-center transition-all duration-1000 sm:inset-x-auto sm:bottom-auto sm:right-[7vw] sm:top-1/2 sm:-translate-y-1/2 sm:text-right ${
            title && !explore ? "opacity-100" : "translate-y-4 opacity-0 sm:translate-y-[calc(-50%+16px)]"
          }`}
        >
          <p className="bg-gradient-to-b from-white via-[#d9d3c3] to-[#9c9480] bg-clip-text font-display text-[clamp(52px,8.5vw,150px)] uppercase leading-[0.86] text-transparent">
            {name.split(" ").map((w) => (
              <span key={w} className="block">
                {w}
              </span>
            ))}
          </p>
          <a
            href={detailsHref}
            className={`label mt-6 inline-flex items-center gap-2 border border-white/40 px-5 py-3 text-white transition-colors hover:bg-white hover:text-ink ${title && !explore ? "pointer-events-auto" : ""}`}
          >
            Shop the jacket
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden>
              <path d="M12 5v14m-6-6 6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </a>
        </div>

        <button
          type="button"
          onClick={() => setExplore((v) => !v)}
          aria-pressed={explore}
          className={`absolute right-4 z-20 rounded-full border border-white/20 bg-black/35 px-4 py-3 font-cond text-[12px] font-bold uppercase tracking-[0.22em] text-white backdrop-blur-md transition-all duration-[1100ms] ease-[cubic-bezier(.7,0,.2,1)] hover:border-white/60 hover:bg-white/10 sm:right-8 sm:px-5 ${
            explore ? "bottom-6" : "bottom-[calc(9svh+20px)]"
          } ${ready ? "opacity-100" : "pointer-events-none opacity-0"}`}
        >
          {explore ? "Back to film" : "Explore 360°"}
        </button>
        <p
          className={`pointer-events-none absolute right-4 top-24 z-20 text-right font-cond text-[11px] font-semibold uppercase leading-relaxed tracking-[0.24em] text-white/55 transition-opacity duration-700 sm:right-8 ${
            explore ? "opacity-100" : "opacity-0"
          }`}
          aria-hidden
        >
          Drag to rotate
          <br />
          Scroll or pinch to zoom
        </p>
      </div>
    </section>
  );
}
