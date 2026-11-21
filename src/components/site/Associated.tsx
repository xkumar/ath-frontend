"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import type { FooterData } from "@/lib/site";

/** "We're associated with": a row of logos that drifts sideways by itself. It pauses while the visitor scrolls, drags, hovers or focuses it. */
export function Associated({ data }: { data: FooterData["associated"] }) {
  const rail = useRef<HTMLDivElement>(null);
  const grid = useRef<HTMLUListElement>(null);
  const n = data.items.length;
  const copies = Math.max(2, Math.ceil(16 / n)); // enough repeats that the row always looks endless

  useEffect(() => {
    const r = rail.current;
    const g = grid.current;
    if (!r || !g || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    let set = 0;
    let pos = 0;
    let paused = false;
    let hold: ReturnType<typeof setTimeout> | null = null;
    let last = 0;
    let visible = true;
    let dragX: number | null = null;
    let dragL = 0;
    let raf = 0;
    const SPEED = 36;
    const measure = () => (set = g.scrollWidth / copies);
    const wrap = () => {
      if (set <= 0) return;
      if (r.scrollLeft >= set) r.scrollLeft -= set;
      else if (r.scrollLeft <= 0 && pos <= 0) r.scrollLeft += set;
      pos = r.scrollLeft;
    };
    const pause = (ms: number) => {
      paused = true;
      if (hold) clearTimeout(hold);
      if (ms) hold = setTimeout(() => (paused = false), ms);
    };
    const on = (t: EventTarget, e: string, f: EventListener, o?: AddEventListenerOptions) => {
      t.addEventListener(e, f, o);
      return () => t.removeEventListener(e, f, o);
    };
    const offs = [
      on(r, "wheel", () => pause(1800), { passive: true }),
      on(r, "touchstart", () => pause(0), { passive: true }),
      on(r, "touchend", () => pause(1800), { passive: true }),
      on(r, "pointerdown", (e) => {
        pause(0);
        if ((e as PointerEvent).pointerType === "mouse") {
          dragX = (e as PointerEvent).clientX;
          dragL = r.scrollLeft;
        }
      }),
      on(r, "pointerup", () => pause(1800)),
      on(r, "mouseenter", () => pause(0)),
      on(r, "mouseleave", () => pause(600)),
      on(r, "focusin", () => pause(0)),
      on(r, "focusout", () => pause(600)),
      on(r, "scroll", () => {
        if (paused) {
          pos = r.scrollLeft;
          wrap();
        }
      }, { passive: true }),
      on(window, "pointermove", (e) => {
        if (dragX !== null) r.scrollLeft = dragL - ((e as PointerEvent).clientX - dragX);
      }),
      on(window, "pointerup", () => (dragX = null)),
    ];
    const io = "IntersectionObserver" in window ? new IntersectionObserver((en) => (visible = en[0].isIntersecting)) : null;
    io?.observe(r);
    const tick = (ts: number) => {
      if (!last) last = ts;
      const dt = Math.min(64, ts - last);
      last = ts;
      if (!paused && visible && !document.hidden) {
        measure();
        pos += (SPEED * dt) / 1000;
        if (pos >= set) pos -= set;
        r.scrollLeft = pos;
        if (Math.abs(r.scrollLeft - pos) > 2) pos = r.scrollLeft;
      }
      raf = requestAnimationFrame(tick);
    };
    measure();
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      if (hold) clearTimeout(hold);
      io?.disconnect();
      offs.forEach((f) => f());
    };
  }, [copies]);

  return (
    <section className="pt" aria-labelledby="pt-h">
      <div className="pt-wrap">
        <h2 id="pt-h">{data.heading}</h2>
        <div className="pt-rail" id="pt-rail" tabIndex={0} aria-label="Partner organisations" ref={rail}>
          <ul className="pt-grid" id="pt-grid" ref={grid}>
            {Array.from({ length: copies }, (_, c) =>
              data.items.map((it) => (
                <li key={`${c}-${it.title}`} aria-hidden={c ? true : undefined}>
                  <Image src={it.image.url} alt={it.image.alt} width={it.image.width ?? 264} height={it.image.height ?? 104} sizes="132px" draggable={false} />
                </li>
              )),
            )}
          </ul>
        </div>
      </div>
    </section>
  );
}
