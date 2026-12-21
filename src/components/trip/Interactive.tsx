"use client";

import { Icon } from "@/icons/Icon";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { ScrollRow } from "@/components/trip/ScrollRow";
import { TripCardView } from "@/components/home/TripCard";
import { useViewer } from "@/components/ui/Viewer";
import { headerOffset, prefersCalm, scrollToElement, useScrollEffect } from "@/lib/scroll";
import { num, rich } from "@/lib/tripHtml";
import type { Trip } from "@/lib/types";
import { useExpandAll } from "@/lib/useExpandAll";

const html = (h: string) => ({ __html: rich(h) });

/** The "See group booking discount" box of the price card. It eases open and closed, and folds away once you reach the itinerary. */
export function DiscountTable({ tiers }: { tiers: Trip["price"]["tiers"] }) {
  const [open, setOpen] = useState(true);
  const [closing, setClosing] = useState(false);
  const user = useRef(false);
  const auto = useRef(false);
  const details = useRef<HTMLDetailsElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const state = useRef({ open: true, closing: false });
  useEffect(() => {
    state.current = { open, closing };
  });

  const set = useCallback((next: boolean) => {
    const isOpen = state.current.open && !state.current.closing;
    if (next === isOpen) return;
    clearTimeout(timer.current);
    if (prefersCalm()) {
      setOpen(next);
      setClosing(!next);
      return;
    }
    if (next) {
      if (!state.current.open) {
        setClosing(true);
        setOpen(true);
        requestAnimationFrame(() => requestAnimationFrame(() => setClosing(false)));
      } else setClosing(false);
    } else {
      setClosing(true);
      timer.current = setTimeout(() => {
        if (state.current.closing) setOpen(false);
      }, 420);
    }
  }, []);

  useScrollEffect(() => {
    const it = document.getElementById("tp-itinerary");
    const box = details.current;
    if (user.current || !it || !box) return;
    // Only while the panel is on screen (the price card sits beside the page on a laptop). On a phone the card is far above the
    // visitor by now: folding it there would pull all the content up under their finger.
    const r = box.getBoundingClientRect();
    if (r.bottom <= 0 || r.top >= window.innerHeight) return;
    const top = it.getBoundingClientRect().top;
    if (!auto.current && top <= headerOffset() + 40) {
      auto.current = true;
      set(false);
    } else if (auto.current && top > headerOffset() + 160) {
      auto.current = false; // scrolling back above the itinerary opens it again
      set(true);
    }
  });

  return (
    <details ref={details} className={`tp-gd${closing ? " closing" : ""}`} open={open}>
      <summary
        onClick={(e) => {
          e.preventDefault();
          user.current = true;
          set(!(open && !closing));
        }}
      >
        See group booking discount
        <Icon name="ui-chevron-down" />
      </summary>
      <div className="tp-gdb">
        <div className="tp-gdi">
          <table>
            <thead>
              <tr>
                <th scope="col">No. of people</th>
                <th scope="col">Price per person</th>
              </tr>
            </thead>
            <tbody>
              {tiers.map((x, i) => (
                <tr key={i}>
                  <th scope="row">{x.label || `${x.max_pax === null ? `${x.min_pax}+` : x.min_pax === x.max_pax ? x.min_pax : `${x.min_pax}-${x.max_pax}`} Pax`}</th>
                  <td>USD {num(x.price)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </details>
  );
}

export function Packing({ t }: { t: Trip }) {
  const list = useExpandAll(t.packing.groups.length, (i) => i === 0);
  if (!t.packing.groups.length) return null;
  return (
    <section className="tp-sec" id="tp-packing" aria-labelledby="tp-pk-h">
      <div className="tp-sh">
        <h2 id="tp-pk-h">Packing list for {t.title}</h2>
        <button className="tp-ea" id="tp-pea" type="button" aria-pressed={list.all} onClick={list.toggleAll}>
          {list.all ? "Collapse all" : "Expand all"}
        </button>
      </div>
      {t.packing.intro ? <div className="tp-ptxt" dangerouslySetInnerHTML={html(t.packing.intro)} /> : null}
      <div className="tp-pka">
        {t.packing.groups.map((g, i) => {
          return (
            <details className="tp-pkd" key={g.name} open={list.open[i]} onToggle={(e) => list.set(i, (e.currentTarget as HTMLDetailsElement).open)}>
              <summary>
                <span className="pi">
                  {g.icon_picture ? <Image src={`/api/icons/${g.icon}.svg`} alt={g.name} width={28} height={28} unoptimized /> : <Icon name={g.icon} />}
                </span>
                <h3>{g.name}</h3>
                <span className="tp-pm" aria-hidden="true" />
              </summary>
              <div className="tp-pkb">
                {g.note ? <div className="tp-pknote tp-pkcn" dangerouslySetInnerHTML={html(g.note)} /> : null}
                <ul>
                  {g.items.map((x, k) => (
                    <li key={k}>
                      <span className="pkn">{x.text}</span>
                      {x.quantity ? (
                        <span className="pkq" aria-label={`Quantity: ${x.quantity}`}>
                          {x.quantity}
                        </span>
                      ) : null}
                      {x.description ? <span className="pkd" dangerouslySetInnerHTML={{ __html: rich(x.description).replace(/<\/?p[^>]*>/gi, "") }} /> : null}
                    </li>
                  ))}
                </ul>
              </div>
            </details>
          );
        })}
      </div>
      {t.packing.note ? <div className="tp-pknote" dangerouslySetInnerHTML={html(t.packing.note)} /> : null}
    </section>
  );
}

export function Faqs({ t }: { t: Trip }) {
  const total = t.faqs.reduce((n, g) => n + g.items.length, 0);
  const list = useExpandAll(total);
  const [cur, setCur] = useState(-1);
  const chips = useRef<HTMLElement>(null);

  // the chip of the topic you are reading is marked (only while you are inside the FAQ section)
  useScrollEffect(() => {
    const line = headerOffset() + (chips.current?.offsetHeight ?? 0) + 16;   // under the tab strip and the stuck topic chips
    let c = -1;
    t.faqs.forEach((_, i) => {
      const g = document.getElementById(`tp-fg${i}`);
      if (g && g.getBoundingClientRect().top <= line) c = i;
    });
    const sec = document.getElementById("tp-faqs");
    const r = sec?.getBoundingClientRect();
    const inside = !!r && r.top < line && r.bottom > line;
    setCur(inside ? c : -1);
  });
  useEffect(() => {
    const box = chips.current;
    const a = cur > -1 ? (box?.children[cur] as HTMLElement | undefined) : undefined;
    if (box && a && box.scrollWidth > box.clientWidth) box.scrollTo({ left: Math.max(0, a.offsetLeft - (box.clientWidth - a.offsetWidth) / 2), behavior: "auto" });
  }, [cur]);

  if (!t.faqs.length) return null;
  let q = 0;
  return (
    <section className="tp-sec" id="tp-faqs" aria-labelledby="tp-fq-h">
      <div className="tp-sh">
        <h2 id="tp-fq-h">{t.faqs_title || `FAQs for ${t.title}`}</h2>
        <button className="tp-ea" id="tp-fea" type="button" aria-pressed={list.all} onClick={list.toggleAll}>
          {list.all ? "Collapse all" : "Expand all"}
        </button>
      </div>
      <nav className="tp-fchips" aria-label="FAQ topics" ref={chips}>
        {t.faqs.map((g, i) => (
          <button type="button" className="tp-fchip" key={g.name} aria-current={i === cur ? "true" : undefined} onClick={() => scrollToElement(document.getElementById(`tp-fg${i}`), chips.current?.offsetHeight ?? 0)}>
            {g.name}
            <small>{g.items.length}</small>
          </button>
        ))}
      </nav>
      <div className="tp-faqs">
        {t.faqs.map((g, i) => (
          <div className="tp-fgroup" id={`tp-fg${i}`} key={g.name}>
            <div className="tp-fgh">
              <h3>{g.name}</h3>
            </div>
            {g.items.map((item, k) => {
              const idx = q++;
              return (
                <details className="tp-q" key={k} open={list.open[idx]} onToggle={(e) => list.set(idx, (e.currentTarget as HTMLDetailsElement).open)}>
                  <summary>
                    <h3>{item.question}</h3>
                    <span className="tp-pm" aria-hidden="true" />
                  </summary>
                  <div className="tp-qb" dangerouslySetInnerHTML={html(item.answer)} />
                </details>
              );
            })}
          </div>
        ))}
      </div>
    </section>
  );
}

export function Good({ t }: { t: Trip }) {
  const g = t.good_to_know;
  const list = useExpandAll(g.items.length, (i) => i === 0);
  if (!g.items.length) return null;   // shown only when there is at least one topic
  return (
    <section className="tp-sec" id="tp-good" aria-labelledby="tp-gd-h">
      <div className="tp-sh">
        <h2 id="tp-gd-h">{g.title || "Good to know"}</h2>
        <button className="tp-ea" id="tp-gea" type="button" aria-pressed={list.all} onClick={list.toggleAll}>
          {list.all ? "Collapse all" : "Expand all"}
        </button>
      </div>
      {g.intro ? <div className="tp-ptxt tp-gi-intro" dangerouslySetInnerHTML={html(g.intro)} /> : null}
      <div className="tp-good" id="tp-goodlist">
        {g.items.map((n, i) => (
          <details className="fq" key={i} open={list.open[i]} onToggle={(e) => list.set(i, (e.currentTarget as HTMLDetailsElement).open)}>
            <summary>
              <h3>{n.title}</h3>
              <Icon name="ui-plus" />
            </summary>
            <div dangerouslySetInnerHTML={html(n.body)} />
          </details>
        ))}
      </div>
    </section>
  );
}

export function VideoReviews({ t }: { t: Trip }) {
  const viewer = useViewer();
  if (!t.video_reviews.length) return null;
  return (
    <section className="tp-sec" id="tp-vreviews" aria-labelledby="tp-vr-h">
      <ScrollRow className="tp-vrtrack" group label="Video reviews" head={{ id: "tp-vr-h", title: "Video reviews", all: { href: "/video-reviews/", label: "View all video reviews" } }} intro={<p className="tp-ptxt">Hear it from travellers who have done this trek with Ace the Himalaya.</p>}>
        {t.video_reviews.map((v) => (
          <button type="button" className="tp-vrt" aria-label={`Play video review: ${v.title}`} key={v.code} onClick={() => viewer.open([{ kind: "video", code: v.code, title: v.title }])}>
            <span className="th">
              <Image src={v.thumbnail ?? `https://i.ytimg.com/vi/${v.code}/hqdefault.jpg`} alt={v.title} width={320} height={180} sizes="300px" unoptimized={!v.thumbnail} />
              <span className="pl" aria-hidden="true">
                <Icon name="ui-play" />
              </span>
            </span>
            <b>{v.title}</b>
          </button>
        ))}
      </ScrollRow>
    </section>
  );
}

/** "Other Similar Trips": a row of trip cards with arrows and a progress bar. */
export function Related({ t }: { t: Trip }) {
  const track = useRef<HTMLDivElement>(null);
  const [state, setState] = useState({ prev: true, next: false, width: 100, left: 0 });
  const update = useCallback(() => {
    const tr = track.current;
    if (!tr) return;
    const m = tr.scrollWidth - tr.clientWidth;
    setState({
      prev: tr.scrollLeft <= 2,
      next: tr.scrollLeft >= m - 2,
      width: Math.min(100, (tr.clientWidth / Math.max(1, tr.scrollWidth)) * 100),
      left: m > 0 ? (tr.scrollLeft / tr.scrollWidth) * 100 : 0,
    });
  }, []);
  useEffect(() => {
    const tr = track.current;
    if (!tr) return;
    update();
    const ro = new ResizeObserver(update);
    ro.observe(tr);
    window.addEventListener("resize", update);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", update);
    };
  }, [update]);
  const jump = (d: number) => {
    const tr = track.current;
    if (!tr) return;
    const card = tr.querySelector<HTMLElement>(".card");
    const step = card ? card.getBoundingClientRect().width + parseFloat(getComputedStyle(tr).columnGap || "16") : 300;
    tr.scrollBy({ left: d * step * Math.max(1, Math.floor(tr.clientWidth / step)), behavior: "smooth" });
  };
  if (!t.related.length) return null;
  return (
    <section className="tp-rel" aria-labelledby="tp-rl-h" style={{ "--gap": "clamp(16px,2cqi,24px)" } as React.CSSProperties}>
      <div className="tp-sh">
        <h2 id="tp-rl-h">{t.related_title || "Other Similar Trips"}</h2>
        <div className="bo-ctl">
          <button className="rb" type="button" data-prev aria-label="Previous trips" disabled={state.prev} onClick={() => jump(-1)}>
            <Icon name="ui-chevron-down" />
          </button>
          <button className="rb" type="button" data-next aria-label="Next trips" disabled={state.next} onClick={() => jump(1)}>
            <Icon name="ui-chevron-down" />
          </button>
        </div>
      </div>
      <div className="track" tabIndex={0} aria-label="Related trips" ref={track} onScroll={update}>
        {t.related.map((r, i) => (
          <TripCardView t={r} i={i} key={r.slug} />
        ))}
      </div>
      <div className="prog" aria-hidden="true">
        <i style={{ width: `${state.width}%`, left: `${state.left}%` }} />
      </div>
    </section>
  );
}
