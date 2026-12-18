"use client";

import Image from "next/image";
import { useRef, useState } from "react";

export interface GalleryView {
  key: string;
  src: string;
  label: string;
}

// Product photos are exactly 4:5 (1200×1500), so they fill the frame with object-cover.
// The slider is a native horizontal scroll with snap points: swipe works on touch screens
// without any JS gesture handling; arrows, thumbnails and keyboard just scroll it.
export default function ProductGallery({ name, views }: { name: string; views: GalleryView[] }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const last = views.length - 1;

  function goTo(i: number) {
    const track = trackRef.current;
    if (!track) return;
    const target = Math.max(0, Math.min(last, i));
    track.scrollTo({ left: target * track.clientWidth, behavior: "smooth" });
    setIndex(target);
  }

  function onScroll() {
    const track = trackRef.current;
    if (!track || track.clientWidth === 0) return;
    setIndex(Math.round(track.scrollLeft / track.clientWidth));
  }

  return (
    <div>
      <div className="relative">
        <div
          ref={trackRef}
          onScroll={onScroll}
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") {
              e.preventDefault();
              goTo(index + 1);
            } else if (e.key === "ArrowLeft") {
              e.preventDefault();
              goTo(index - 1);
            }
          }}
          tabIndex={0}
          role="region"
          aria-roledescription="carousel"
          aria-label={`${name} photos`}
          className="flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain outline-none [scrollbar-width:none] focus-visible:ring-2 focus-visible:ring-ink [&::-webkit-scrollbar]:hidden"
        >
          {views.map((v, i) => (
            <div
              key={v.key}
              className="relative aspect-[4/5] w-full shrink-0 snap-center bg-paper-2"
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${views.length}: ${v.label}`}
            >
              <Image
                src={v.src}
                alt={`${name} — ${v.label}`}
                fill
                // Next 16: `priority` is deprecated → `preload`. The other slides load eagerly
                // so they are ready when swiped into view (lazy loading misfires in scroll rows).
                preload={i === 0}
                loading={i === 0 ? undefined : "eager"}
                sizes="(min-width: 1152px) 552px, (min-width: 1024px) 50vw, 100vw"
                quality={90}
                className="object-cover"
              />
            </div>
          ))}
        </div>

        {views.length > 1 && (
          <>
            <ArrowButton direction="prev" disabled={index === 0} onClick={() => goTo(index - 1)} />
            <ArrowButton direction="next" disabled={index === last} onClick={() => goTo(index + 1)} />
            <p className="pointer-events-none absolute bottom-3 right-3 bg-paper/90 px-2 py-1 font-cond text-[11px] font-semibold tracking-[0.14em] text-ink" aria-hidden>
              {index + 1} / {views.length}
            </p>
          </>
        )}
      </div>

      {views.length > 1 && (
        <div className={`mt-3 grid gap-3 ${views.length > 4 ? "grid-cols-6" : "grid-cols-4"}`}>
          {views.map((v, i) => (
            <button
              key={v.key}
              type="button"
              onClick={() => goTo(i)}
              aria-label={`Show ${v.label.toLowerCase()}`}
              aria-current={i === index}
              className={`relative aspect-[4/5] border-2 bg-paper-2 transition-colors ${
                i === index ? "border-ink" : "border-transparent opacity-70 hover:opacity-100"
              }`}
            >
              <Image src={v.src} alt="" fill sizes="(min-width: 1024px) 130px, 25vw" quality={90} className="object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function ArrowButton({ direction, disabled, onClick }: { direction: "prev" | "next"; disabled: boolean; onClick: () => void }) {
  const isPrev = direction === "prev";
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={isPrev ? "Previous photo" : "Next photo"}
      className={`absolute top-1/2 hidden -translate-y-1/2 rounded-full bg-paper p-2.5 text-ink shadow-sm transition-opacity hover:bg-paper-3 disabled:pointer-events-none disabled:opacity-0 sm:block ${
        isPrev ? "left-3" : "right-3"
      }`}
    >
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
        <path d={isPrev ? "M15 6l-6 6 6 6" : "M9 6l6 6-6 6"} />
      </svg>
    </button>
  );
}
