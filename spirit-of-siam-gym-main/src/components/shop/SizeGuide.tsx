"use client";

import Image from "next/image";
import { useEffect } from "react";
import type { SizeChartRow } from "@/data/products";

interface Props {
  open: boolean;
  onClose: () => void;
  /** cm table, preferred when present */
  rows?: SizeChartRow[];
  /** Otherwise: the category's size chart image */
  image?: { src: string; width: number; height: number };
}

export default function SizeGuide({ open, onClose, rows, image }: Props) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[110] flex items-center justify-center bg-black/60 p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="size-guide-title"
        className="relative max-h-[90vh] w-full max-w-xl overflow-y-auto bg-paper p-5 sm:p-7"
      >
        <button type="button" onClick={onClose} className="absolute right-3 top-3 p-2 text-muted hover:text-ink" aria-label="Close size guide">
          <svg width="18" height="18" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" aria-hidden>
            <path d="M6 6l12 12M18 6 6 18" />
          </svg>
        </button>
        <h3 id="size-guide-title" className="section-title mb-4">Size guide</h3>

        {rows && rows.length > 0 ? (
          <>
            <p className="mb-4 text-sm text-muted">Measurements in centimetres, taken flat.</p>
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="label border-b border-ink text-ink">
                  <th className="py-2">Size</th>
                  <th className="py-2">Chest (cm)</th>
                  <th className="py-2">Length (cm)</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.size} className="border-b border-line">
                    <td className="py-2 font-semibold">{r.size}</td>
                    <td className="py-2 tabular-nums">{r.chestCm}</td>
                    <td className="py-2 tabular-nums">{r.lengthCm}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        ) : image ? (
          <Image src={image.src} alt="Size chart" width={image.width} height={image.height} sizes="(min-width: 640px) 520px, 100vw" className="h-auto w-full" />
        ) : null}
      </div>
    </div>
  );
}
