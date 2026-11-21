"use client";

import { useEffect, useState, type RefObject } from "react";

/** A sideways rail with arrow buttons and a progress bar: tells which arrows are usable and how wide the bar is. */
export function useRail(track: RefObject<HTMLElement | null>, card: string, reset: unknown = 0) {
  const [bar, setBar] = useState({ prev: true, next: false, width: 100, left: 0 });
  useEffect(() => {
    const tr = track.current;
    if (!tr) return;
    const update = () => {
      const max = tr.scrollWidth - tr.clientWidth;
      setBar({ prev: tr.scrollLeft <= 2, next: tr.scrollLeft >= max - 2, width: Math.min(100, (tr.clientWidth / Math.max(1, tr.scrollWidth)) * 100), left: max > 0 ? (tr.scrollLeft / tr.scrollWidth) * 100 : 0 });
    };
    tr.scrollTo({ left: 0 });
    const first = requestAnimationFrame(update);
    const ro = "ResizeObserver" in window ? new ResizeObserver(update) : null;
    ro?.observe(tr);
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(update);
    };
    tr.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      ro?.disconnect();
      cancelAnimationFrame(first);
      cancelAnimationFrame(raf);
      tr.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", update);
    };
  }, [track, reset]);

  /** Scrolls by the number of whole cards that fit. */
  const jump = (dir: 1 | -1) => {
    const tr = track.current;
    const c = tr?.querySelector<HTMLElement>(card);
    if (!tr) return;
    const one = c ? c.getBoundingClientRect().width + parseFloat(getComputedStyle(tr).columnGap || "16") : 300;
    tr.scrollBy({ left: dir * one * Math.max(1, Math.floor(tr.clientWidth / one)), behavior: "smooth" });
  };
  return { bar, jump };
}
