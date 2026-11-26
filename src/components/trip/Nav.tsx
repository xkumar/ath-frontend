"use client";

import { Icon } from "@/icons/Icon";
import { useEffect, useRef, useState } from "react";
import { GoLink } from "@/components/ui/GoLink";
import { InquireLink } from "@/components/forms/InquireLink";
import { headerOffset, prefersCalm } from "@/lib/scroll";
import { hasMapPart, hasVideo, num } from "@/lib/tripHtml";
import type { Trip } from "@/lib/types";

const ALL_TABS: [string, string][] = [
  ["tp-overview", "Overview"],
  ["tp-itinerary", "Itinerary"],
  ["tp-departures", "Availability"],
  ["tp-inclusions", "Inclusions"],
  ["tp-packing", "Packing List"],
  ["tp-map", "Trip Map"],
  ["tp-videosec", "Video"],
  ["tp-faqs", "FAQs"],
  ["tp-good", "Good to Know"],
  ["tp-reviews", "Reviews"],
];

/** Which sections this trip has content for (the same rules the sections use to hide themselves). */
const present = (t: Trip): Record<string, boolean> => ({
  "tp-itinerary": t.itinerary.length > 0,
  "tp-inclusions": t.inclusions.groups.length > 0 || !!t.inclusions.excludes.html?.replace(/<[^>]*>/g, "").trim(),
  "tp-packing": t.packing.groups.length > 0,
  "tp-map": hasMapPart(t),
  "tp-videosec": hasVideo(t),
  "tp-faqs": t.faqs.length > 0,
  "tp-good": t.good_to_know.items.length > 0,   // the section needs at least one topic
  "tp-reviews": t.reviews.length > 0,
});

/** The tab strip under the photos: it glides to a section and marks the one you are reading. */
export function Subnav({ t }: { t: Trip }) {
  const have = present(t);
  const TABS = ALL_TABS.filter(([id]) => have[id] !== false);
  const [cur, setCur] = useState(0);
  const [shown, setShown] = useState(false);   // the strip appears only once the page has been scrolled to the place where it sits
  const navRef = useRef<HTMLElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);

  // The tab of the section under the sticky header + tab strip is marked. The sections' positions are measured once (and again when the
  // page changes height or width), so scrolling itself only compares numbers: no layout work per frame.
  // Clicking a tab marks it at once and holds it while the page glides there.
  const lock = useRef(false);
  useEffect(() => {
    let tops: number[] = [];
    let line = 0;
    let raf = 0;
    const measure = () => {
      tops = TABS.map(([id]) => {
        const el = document.getElementById(id);
        return el ? el.getBoundingClientRect().top + window.scrollY : Infinity;
      });
      line = headerOffset() + 16;
    };
    const update = () => {
      raf = 0;
      const nav = navRef.current;
      if (nav) setShown(nav.getBoundingClientRect().top <= (parseFloat(getComputedStyle(nav).top) || 0) + 0.5);   // the bar is stuck at its top: its own place has been reached
      if (lock.current) return;
      let c = 0;
      tops.forEach((t, i) => {
        if (t <= window.scrollY + line) c = i;
      });
      setCur(c);
    };
    const queue = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    const remeasure = () => {
      measure();
      queue();
    };
    remeasure();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", remeasure);
    window.addEventListener("load", remeasure);
    const ro = window.ResizeObserver ? new ResizeObserver(remeasure) : null;
    const main = document.querySelector("main");
    if (ro && main) ro.observe(main);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", remeasure);
      window.removeEventListener("load", remeasure);
      ro?.disconnect();
    };
  }, [TABS.length]);

  // keep the active tab in view when the strip scrolls sideways (phones)
  useEffect(() => {
    const box = boxRef.current;
    const a = box?.children[cur] as HTMLElement | undefined;
    if (box && a && box.scrollWidth > box.clientWidth) box.scrollTo({ left: Math.max(0, a.offsetLeft - (box.clientWidth - a.offsetWidth) / 2), behavior: prefersCalm() ? "auto" : "smooth" });
  }, [cur]);

  return (
    <nav className="tp-subnav" id="tp-subnav" aria-label="On this page" ref={navRef} {...(shown ? { "data-shown": "" } : {})}>
      <div className="tp-sn-bar">
      <div className="tp-sn-in" ref={boxRef}>
        {TABS.map(([id, label], i) => (
          <GoLink
            key={id}
            id={id}
            onGo={(done) => {
              lock.current = true;
              setCur(i);
              done.finally(() => {
                lock.current = false;
                window.dispatchEvent(new Event("scroll")); // pick the tab of wherever the page ended up
              });
            }}
            {...(i === cur ? { "aria-current": "true" } : {})}
          >
            {label}
          </GoLink>
        ))}
      </div>
      </div>
    </nav>
  );
}

/** The bar that sticks to the bottom of phone screens once the price card has scrolled out of view. It goes away again at the end of the video reviews (the rest of the page is related trips and the footer). */
export function Bar({ t }: { t: Trip }) {
  const [past, setPast] = useState(false); // the price card has scrolled out of view
  const [up, setUp] = useState(false); // the visitor is scrolling up
  const [ended, setEnded] = useState(false); // the visitor has scrolled past the video reviews: the bar is not needed below
  const visible = past && up && !ended;
  useEffect(() => {
    // shown only while scrolling up; hidden again as soon as they scroll down.
    // Only window.scrollY is read here (no layout work), at most once per frame, so scrolling stays smooth.
    let last = window.scrollY;
    let raf = 0;
    const check = () => {
      raf = 0;
      const y = window.scrollY;
      if (Math.abs(y - last) < 6) return;
      setUp(y < last);
      last = y;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(check);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);
  useEffect(() => {
    // the end of the video reviews (or of the traveller reviews when there are none): once it is above the screen the bar is not needed
    const end = document.getElementById("tp-vreviews") ?? document.getElementById("tp-reviews");
    if (!end || !window.IntersectionObserver) return;
    const io = new IntersectionObserver((en) => setEnded(!en[0].isIntersecting && en[0].boundingClientRect.bottom <= 0), { threshold: [0, 0.01] });
    io.observe(end);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    const card = document.getElementById("tp-book");
    if (!card || !window.IntersectionObserver) return;
    const io = new IntersectionObserver(
      (en) => {
        const e = en[0];
        const root = e.rootBounds ? e.rootBounds.top : 0;
        setPast(!e.isIntersecting && e.boundingClientRect.bottom <= root + 4);
      },
      { threshold: [0, 0.01] },
    );
    io.observe(card);
    return () => io.disconnect();
  }, []);
  // tells the chat bubble (globals.css) to sit above the bar while the bar is showing
  useEffect(() => {
    document.documentElement.toggleAttribute("data-trip-bar", visible);
    return () => document.documentElement.removeAttribute("data-trip-bar");
  }, [visible]);
  const from = t.price.from;
  return (
    <div className={`tp-bar${visible ? " visible" : ""}`} id="tp-bar">
      {from !== null ? (
        <div className="pr">
          <strong>
            <i>USD</i>
            {num(from)}
          </strong>
          <span>per person</span>
        </div>
      ) : (
        <div className="pr">
          <strong className="por">Price on request</strong>
        </div>
      )}
      {t.contact?.whatsapp_url ? (
        <a className="wa" href={t.contact.whatsapp_url} target="_blank" rel="noopener" aria-label="WhatsApp us">
          <Icon name="custom-brand-whatsapp-green" />
        </a>
      ) : null}
      <div className="ba">
        <GoLink id="tp-departures" className="fill">
          Availability
        </GoLink>
        <InquireLink className="line">
          Inquire
        </InquireLink>
      </div>
    </div>
  );
}
