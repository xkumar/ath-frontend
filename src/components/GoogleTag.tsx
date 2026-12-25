"use client";

import { useEffect } from "react";

const EVENTS = ["pointerdown", "keydown", "scroll", "touchstart", "mousemove"] as const;

const DELAY = 3500; // ms. Load anyway if the visitor has not interacted by then.

/**
 * Google Tag Manager, when its ID is filled in (Site settings > Tracking). Analytics, ads and other tags are added inside
 * Tag Manager. The ID is checked again here because it becomes part of a script.
 *
 * The script is NOT loaded with the page. It loads on the visitor's first interaction (mouse move, scroll, touch, click or
 * key press) or after DELAY ms, whichever comes first. This keeps its ~350 KiB off the first load and still counts
 * visitors who do nothing.
 */
export function GoogleTag({ id }: { id?: string | null }) {
  useEffect(() => {
    if (!id || !/^GTM-[A-Z0-9]{4,12}$/.test(id)) return;
    const w = window as unknown as { dataLayer?: unknown[]; __gtmLoaded?: boolean };
    if (w.__gtmLoaded) return;

    let timer: ReturnType<typeof setTimeout>;

    const load = () => {
      if (w.__gtmLoaded) return;
      w.__gtmLoaded = true;
      clearTimeout(timer);
      EVENTS.forEach((e) => window.removeEventListener(e, load));
      w.dataLayer = w.dataLayer || [];
      w.dataLayer.push({ "gtm.start": new Date().getTime(), event: "gtm.js" });
      const s = document.createElement("script");
      s.async = true;
      s.src = `https://www.googletagmanager.com/gtm.js?id=${id}`;
      document.head.appendChild(s);
    };

    EVENTS.forEach((e) => window.addEventListener(e, load, { passive: true, once: true }));
    timer = setTimeout(load, DELAY);

    return () => {
      clearTimeout(timer);
      EVENTS.forEach((e) => window.removeEventListener(e, load));
    };
  }, [id]);

  return null;
}
