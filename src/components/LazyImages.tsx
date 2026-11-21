"use client";

import { useEffect } from "react";

/**
 * Images below the first screen carry their real address in `data-src` (see lib/lazy.ts). This gives each one its
 * address when it comes within 800px of the screen. Rendered last on a page, after React has taken over.
 */
export function LazyImages() {
  useEffect(() => {
    const imgs = [...document.querySelectorAll<HTMLImageElement>("img[data-src]")];
    const load = (i: HTMLImageElement) => {
      const set = i.getAttribute("data-srcset");
      if (set) i.srcset = set;
      i.src = i.getAttribute("data-src") ?? "";
      i.removeAttribute("data-src");
      i.removeAttribute("data-srcset");
    };
    if (!("IntersectionObserver" in window)) {
      imgs.forEach(load);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            io.unobserve(e.target);
            load(e.target as HTMLImageElement);
          }
        }
      },
      { rootMargin: "800px 800px" },
    );
    imgs.forEach((i) => io.observe(i));
    return () => io.disconnect();
  }, []);
  return null;
}
