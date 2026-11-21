"use client";

import Link from "next/link";
import { useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import type { ReviewSource, Testimonials } from "@/lib/home";
import { useRail } from "./useRail";
import { Icon } from "@/icons/Icon";

const SRC: Record<string, { name: string; logo: string; color: string; ink: string; wide?: boolean }> = {
  tripadvisor: { name: "Tripadvisor", logo: "/m/logos/tripadvisor-mark.svg", color: "#00AA6C", ink: "#0D0D0D" },
  google: { name: "Google", logo: "/m/logos/google-mark.svg", color: "#FBBC04", ink: "#141000" },
  trustpilot: { name: "Trustpilot", logo: "/m/logos/trustpilot-mark.svg", color: "#00B67A", ink: "#0D0D0D" },
  exped: { name: "Exped Review", logo: "/m/footer/exped-mark.png", color: "#1C55AD", ink: "#FFFFFF", wide: true },
};
// Avatar colours: every one has at least 4.5:1 contrast with white text.
const AV = ["#B3261E", "#C2410C", "#A16207", "#15803D", "#0F766E", "#0369A1", "#4338CA", "#7E22CE", "#BE185D", "#475569", "#9A3412", "#0E7490"];
const initials = (n: string) => {
  const w = n.trim().split(/\s+/).filter(Boolean).map((x) => Array.from(x)[0]);
  if (!w.length) return "?";
  return (w.length === 1 ? w[0] : w[0] + w[w.length - 1]).toUpperCase();
};
const avColor = (n: string, i: number) => {
  let h = 0;
  for (let k = 0; k < n.length; k++) h = (h * 31 + n.charCodeAt(k)) >>> 0;
  return AV[(h + i * 5) % AV.length];
};
const clip = (t: string, n = 140) => (t.length > n ? t.slice(0, n).replace(/[\s,.;:]+\S*$/, "").trimEnd() + "…" : t);

function Review({ r, src, i }: { r: ReviewSource["reviews"][number]; src: (typeof SRC)[string]; i: number }) {
  return (
    <article className="rcard" style={{ "--i": i, "--sc": src.color } as CSSProperties} role="listitem">
      <div className="ruser">
        <span className="rav" style={{ "--av": avColor(r.name, i) } as CSSProperties} aria-hidden="true">
          <b>{initials(r.name)}</b>
        </span>
        <div className="rwho">
          <b>{r.name}</b>
          <div className="stars" role="img" aria-label={`${r.rating} out of 5 stars`}>
            {[1, 2, 3, 4, 5].map((k) => (
              <Icon key={k} name="ui-star" className={k > r.rating ? "off" : undefined} />
            ))}
          </div>
        </div>
      </div>
      {r.title ? <h3>{r.title}</h3> : null}
      <p>{clip(r.body)}</p>
    </article>
  );
}

/** "Loved by travellers worldwide": review platforms as tabs above a swipeable rail of review cards. */
export function Reviews({ data }: { data: Testimonials }) {
  const [cur, setCur] = useState(0);
  const track = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const { bar, jump } = useRail(track, ".rcard", cur);
  const sources = data.sources;
  const s = sources[cur];
  const meta = SRC[s.source] ?? { name: s.source, logo: "", color: "#0D0D0D", ink: "#FFFFFF" };

  const select = (i: number, focus = false) => {
    setCur(i);
    const b = list.current?.children[i] as HTMLElement | undefined;
    if (b && list.current) list.current.scrollTo({ left: Math.max(0, b.offsetLeft - (list.current.clientWidth - b.offsetWidth) / 2), behavior: "smooth" });
    if (focus) b?.focus({ preventScroll: true });
  };
  const onKey = (e: KeyboardEvent) => {
    const n = sources.length;
    let i = cur;
    if (e.key === "ArrowRight") i = (cur + 1) % n;
    else if (e.key === "ArrowLeft") i = (cur + n - 1) % n;
    else if (e.key === "Home") i = 0;
    else if (e.key === "End") i = n - 1;
    else return;
    e.preventDefault();
    select(i, true);
  };

  return (
    <section className="rv" aria-labelledby="rv-h">
      <div className="rv-wrap">
        <div className="rv-head">
          <div>
            <h2 id="rv-h">{data.heading}</h2>
            <p>
              {data.subheading ? `${data.subheading} ` : null}
              <Link className="rv-all" href="/reviews/" prefetch={false}>
                Read all reviews
                <Icon name="ui-arrow-right" />
              </Link>
            </p>
          </div>
          <div className="rv-ctl">
            <button className="rb" id="rprev" type="button" aria-label="Previous reviews" disabled={bar.prev} onClick={() => jump(-1)}>
              <Icon name="ui-chevron-left" />
            </button>
            <button className="rb" id="rnext" type="button" aria-label="Next reviews" disabled={bar.next} onClick={() => jump(1)}>
              <Icon name="ui-chevron-right" />
            </button>
          </div>
        </div>
        {sources.length > 1 || s.count ? (
          <div className="rtabs" role="tablist" id="rtabs" aria-label="Review sources" ref={list} onKeyDown={onKey}>
            {sources.map((x, i) => {
              const m = SRC[x.source] ?? { name: x.source, logo: "", color: "#0D0D0D", ink: "#FFFFFF" };
              return (
                <button type="button" className="rtab" role="tab" id={`rt${i}`} key={x.source} aria-selected={i === cur} tabIndex={i === cur ? 0 : -1} style={{ "--dot": m.color, "--tink": m.ink } as CSSProperties} onClick={() => select(i)}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {m.logo ? <img src={m.logo} alt={`${m.name} logo`} width={20} height={20} style={m.wide ? { width: "auto", height: 24 } : undefined} /> : null}
                  {m.name}
                  {x.count ? <small>{x.count.toLocaleString("en-US")} reviews</small> : null}
                </button>
              );
            })}
          </div>
        ) : null}
        <div className="rtrack in" key={cur} id="rtrack" role="tabpanel" tabIndex={0} aria-labelledby={`rt${cur}`} ref={track}>
          <div role="list" style={{ display: "contents" }}>
            {s.reviews.map((r, k) => (
              <Review r={r} src={meta} i={k} key={k} />
            ))}
            {s.url ? (
              <a className="rcard rmore" role="listitem" style={{ "--i": s.reviews.length } as CSSProperties} href={s.url} target="_blank" rel="noopener">
                <span className="rt">
                  <b>Read more reviews</b>
                  <span>See what travellers say about Ace the Himalaya on {meta.name} and more.</span>
                </span>
                <span className="rgo">
                  <Icon name="ui-arrow-right" />
                </span>
              </a>
            ) : null}
          </div>
        </div>
        <div className="rprog" aria-hidden="true">
          <i style={{ width: `${bar.width}%`, left: `${bar.left}%` }} />
        </div>
      </div>
    </section>
  );
}
