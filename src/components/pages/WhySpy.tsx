"use client";

import { useEffect } from "react";
import { scrollToElement } from "@/lib/scroll";

/**
 * Makes the Why Ace index work: a click glides to the reason, and the reason being read is marked, in the list on the left (computers) or the number strip (phones).
 * It draws nothing itself: the links and the reasons are plain server-rendered HTML.
 */
export function WhySpy() {
  useEffect(() => {
    const arts = [...document.querySelectorAll<HTMLElement>(".wr")];
    const links = [...document.querySelectorAll<HTMLAnchorElement>(".wr-nav a, .wr-pills a")];
    const pills = document.getElementById("wr-pills");
    if (!arts.length) return;
    let cur = -1;
    let lock = false;
    let raf = 0;
    const hdr = () => {
      const v = parseFloat(getComputedStyle(document.querySelector(".scroller") ?? document.documentElement).getPropertyValue("--hdr-h"));
      return Number.isNaN(v) ? 0 : v;
    };
    const strip = () => (pills && getComputedStyle(pills).display !== "none" ? pills.offsetHeight : 0);

    const mark = (c: number) => {
      cur = c;
      arts.forEach((a, i) => a.classList.toggle("on", i === c));
      links.forEach((a) => {
        const on = a.getAttribute("href") === `#wr-${c + 1}`;
        a.classList.toggle("on", on);
        if (on) a.setAttribute("aria-current", "true");
        else a.removeAttribute("aria-current");
        if (!on) return;
        // keep the marked link in view inside its own scrolling list
        const box = a.closest<HTMLElement>(".wr-nav ol") ?? (pills as HTMLElement | null);
        if (!box || (box.scrollHeight <= box.clientHeight && box.scrollWidth <= box.clientWidth)) return;
        if (box === pills) pills.scrollTo({ left: a.offsetLeft - pills.clientWidth / 2 + 20, behavior: "auto" });
        else {
          const r = a.getBoundingClientRect();
          const b = box.getBoundingClientRect();
          if (r.top < b.top || r.bottom > b.bottom) box.scrollTo({ top: box.scrollTop + r.top - b.top - 60, behavior: "auto" });
        }
      });
    };
    const spy = () => {
      raf = 0;
      if (lock) return;
      const line = hdr() + strip() + 140;
      let c = 0;
      arts.forEach((a, i) => {
        if (a.getBoundingClientRect().top <= line) c = i;
      });
      if (c !== cur) mark(c);
    };
    const queue = () => {
      if (!raf) raf = requestAnimationFrame(spy);
    };
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest<HTMLAnchorElement>(".wr-nav a, .wr-pills a");
      if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
      const t = document.getElementById((a.getAttribute("href") || "").slice(1));
      if (!t) return;
      e.preventDefault();
      lock = true;
      mark(arts.indexOf(t));
      scrollToElement(t).finally(() => {
        lock = false;
        queue();
      });
    };
    document.addEventListener("click", onClick);
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    spy();
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("click", onClick);
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
    };
  }, []);
  return null;
}
