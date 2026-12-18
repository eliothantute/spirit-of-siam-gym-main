"use client";

import { useEffect } from "react";
import { playPunch } from "@/lib/punchSound";

// Glove punch on every click, anywhere — same effect as the homepage (public/home.js → GLOVE PUNCH).
// Mouse: the glove cursor hides for 0.3 s while an identical glove jabs in the same spot,
// with a burst underneath. Touch: the glove jabs in where the finger tapped.
// Styles: .punch-fx in app/globals.css. Renders nothing.
// Elements marked data-no-punch (the 3D product film) keep a normal cursor and stay silent.

const FX_HTML = '<img class="burst" src="/images/cursor/burst.png" alt=""><img class="fist" src="/images/cursor/glove-80.png" alt="">';

export default function GlovePunch() {
  useEffect(() => {
    const fine = matchMedia("(hover: hover) and (pointer: fine)");
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    ["glove-80.png", "burst.png"].forEach((f) => {
      new Image().src = `/images/cursor/${f}`;
    });

    let live = 0;
    let lastType = "mouse";
    const timers = new Set<ReturnType<typeof setTimeout>>();
    const later = (fn: () => void, ms: number) => {
      const t = setTimeout(() => {
        timers.delete(t);
        fn();
      }, ms);
      timers.add(t);
    };
    const spawn = (x: number, y: number, tap: boolean) => {
      const fx = document.createElement("div");
      fx.className = tap ? "punch-fx tap" : "punch-fx";
      fx.style.transform = `translate(${x}px, ${y}px)`;
      fx.innerHTML = FX_HTML;
      document.body.appendChild(fx);
      return fx;
    };

    const quiet = (t: EventTarget | null) => t instanceof Element && !!t.closest("[data-no-punch]");

    const onPointerDown = (e: PointerEvent) => {
      lastType = e.pointerType || "mouse";
      if (e.pointerType !== "mouse" || e.button !== 0 || quiet(e.target)) return;
      playPunch(); // cartoon punch sound on every click
      if (!fine.matches || calm.matches) return;
      const fx = spawn(e.clientX, e.clientY, false);
      live++;
      document.documentElement.classList.add("punching");
      later(() => {
        fx.querySelector(".fist")?.remove();
        if (--live === 0) document.documentElement.classList.remove("punching");
      }, 300);
      later(() => fx.remove(), 600);
    };

    // Touch: runs on click (not touchstart) so scrolling never throws a punch.
    const onClick = (e: MouseEvent) => {
      if (lastType === "mouse" || e.detail === 0 || quiet(e.target)) return;
      playPunch();
      if (calm.matches) return;
      const fx = spawn(e.clientX, e.clientY, true);
      later(() => fx.remove(), 650);
    };

    document.addEventListener("pointerdown", onPointerDown, true);
    document.addEventListener("click", onClick, true);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown, true);
      document.removeEventListener("click", onClick, true);
      timers.forEach(clearTimeout);
      document.documentElement.classList.remove("punching");
      document.querySelectorAll(".punch-fx").forEach((n) => n.remove());
    };
  }, []);

  return null;
}
