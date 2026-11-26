"use client";

import { useEffect } from "react";

/** How far down the page a section must land so it sits under the sticky header and the tab strip. */
export function headerOffset(): number {
  const sc = document.querySelector(".scroller");
  const v = sc ? parseFloat(getComputedStyle(sc).getPropertyValue("--hdr-h")) : NaN;
  const h = Number.isNaN(v) ? 88 : v;   // 0 on the trip page: its header slides away, the tab strip sits at the very top
  const strip = document.getElementById("tp-subnav")?.firstElementChild as HTMLElement | null;   // the nav itself takes no room (the strip hangs from it), and the strip keeps its height while hidden
  return h + (strip ? strip.offsetHeight : 57) + 8;
}

export const prefersCalm = () => typeof window !== "undefined" && !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

let stopGlide: (() => void) | null = null;

/**
 * Glides the window so the element sits just under the sticky header and tab strip. The glide is drawn here (not with the
 * browser's own smooth scroll) so it always takes a short, steady time however far the section is, it follows the section
 * if the page above it changes height while pictures load, and the visitor can stop it by touching the page.
 * `extra` is the height of anything else stuck under the tab strip (the FAQ topic chips). Resolves when the glide is over.
 */
export function scrollToElement(el: Element | null, extra = 0): Promise<void> {
  stopGlide?.();
  if (!el) return Promise.resolve();
  const targetTop = () => Math.max(0, el.getBoundingClientRect().top + window.scrollY - headerOffset() - extra + 8);
  if (prefersCalm()) {
    window.scrollTo({ top: targetTop(), behavior: "auto" });
    return Promise.resolve();
  }
  return new Promise((resolve) => {
    const from = window.scrollY;
    const dist = Math.abs(targetTop() - from);
    const duration = Math.min(900, 380 + Math.sqrt(dist) * 9);
    const t0 = performance.now();
    let raf = 0;
    const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
    const end = () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("wheel", end);
      window.removeEventListener("touchstart", end);
      window.removeEventListener("keydown", end);
      stopGlide = null;
      resolve();
    };
    const step = (now: number) => {
      const t = Math.min(1, (now - t0) / duration);
      window.scrollTo(0, from + (targetTop() - from) * ease(t));
      if (t < 1) raf = requestAnimationFrame(step);
      else end();
    };
    window.addEventListener("wheel", end, { passive: true });
    window.addEventListener("touchstart", end, { passive: true });
    window.addEventListener("keydown", end);
    stopGlide = end;
    raf = requestAnimationFrame(step);
  });
}

export const goTo = (id: string) => scrollToElement(document.getElementById(id));

/** Calls `fn` (at most once per frame) while the window scrolls or resizes, and once right away. */
export function useScrollEffect(fn: () => void, deps: unknown[] = []) {
  useEffect(() => {
    let raf = 0;
    const run = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(fn);
    };
    fn();
    window.addEventListener("scroll", run, { passive: true });
    window.addEventListener("resize", run);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", run);
      window.removeEventListener("resize", run);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}
