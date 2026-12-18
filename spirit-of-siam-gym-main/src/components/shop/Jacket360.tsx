"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

// "View in 360°" card for products with a baked 3D model. The three.js scene (src/lib/jacket360) is only
// downloaded when the visitor opens the full-screen viewer, so the product page stays as light as before.
type Viewer = { dispose(): void };

export default function Jacket360({ base, name, thumb }: { base: string; name: string; thumb: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="group mt-4 flex w-full items-center gap-4 border border-line p-2 pr-5 text-left transition-colors hover:border-ink"
      >
        <span className="relative h-[72px] w-[58px] shrink-0 overflow-hidden bg-[#030304]">
          <Image src={thumb} alt="" fill sizes="58px" className="object-cover transition-transform duration-500 group-hover:scale-110" />
          <span className="absolute inset-0 flex items-center justify-center bg-black/25">
            <Orbit className="h-7 w-7 text-white" />
          </span>
        </span>
        <span className="flex-1">
          <span className="block font-cond text-sm font-bold uppercase tracking-[0.12em] text-ink">View in 360°</span>
          <span className="block text-[13px] text-muted">Turn the jacket and zoom into every detail</span>
        </span>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-ink transition-transform group-hover:translate-x-1" aria-hidden>
          <path d="M5 12h14m-6-6 6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      {open && <Viewer360 base={base} name={name} onClose={() => setOpen(false)} />}
    </>
  );
}

function Viewer360({ base, name, onClose }: { base: string; name: string; onClose: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let viewer: Viewer | null = null;
    let cancelled = false;
    import("@/lib/jacket360/viewer")
      .then(({ createJacketViewer }) => {
        if (cancelled) return;
        viewer = createJacketViewer(canvas, { base, onReady: () => setReady(true) });
      })
      .catch((err) => console.error("360° viewer failed to start", err));
    // modal: lock the page behind it, Esc closes
    const prevOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    addEventListener("keydown", onKey);
    closeRef.current?.focus();
    return () => {
      cancelled = true;
      viewer?.dispose();
      document.documentElement.style.overflow = prevOverflow;
      removeEventListener("keydown", onKey);
    };
  }, [base, onClose]);

  return (
    <div role="dialog" aria-modal="true" aria-label={`${name} in 360°`} data-no-punch className="fixed inset-0 z-[100] bg-[#030304]">
      <canvas
        ref={canvasRef}
        data-explore="true"
        aria-label={`${name}, 3D view. Drag to rotate.`}
        className={`absolute inset-0 h-full w-full touch-none transition-opacity duration-700 ${ready ? "opacity-100" : "opacity-0"}`}
      />
      {!ready && (
        <span className="absolute left-1/2 top-1/2 h-8 w-8 -translate-x-1/2 -translate-y-1/2 animate-spin rounded-full border-2 border-white/15 border-t-white/70" aria-hidden />
      )}
      <p className="pointer-events-none absolute left-4 top-5 font-display text-2xl uppercase leading-none text-white sm:left-8 sm:top-7 sm:text-3xl">{name}</p>
      <button
        ref={closeRef}
        type="button"
        onClick={onClose}
        aria-label="Close the 360° view"
        className="absolute right-3 top-3 flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-black/40 text-white backdrop-blur-md transition-colors hover:border-white/60 hover:bg-white/10 sm:right-6 sm:top-5"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden>
          <path d="M6 6l12 12M18 6 6 18" strokeLinecap="round" />
        </svg>
      </button>
      <p
        className={`pointer-events-none absolute inset-x-0 bottom-6 text-center font-cond text-[11px] font-semibold uppercase tracking-[0.24em] text-white/60 transition-opacity duration-700 ${
          ready ? "opacity-100" : "opacity-0"
        }`}
      >
        Drag to rotate · Scroll or pinch to zoom
      </p>
    </div>
  );
}

function Orbit({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className={className} aria-hidden>
      <ellipse cx="12" cy="12" rx="9.5" ry="3.8" />
      <path d="M12 2.5v19" strokeDasharray="2 2.2" />
      <path d="m19 9.2 2.4-1-1 2.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
