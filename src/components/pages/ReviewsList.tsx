"use client";

import Link from "@/components/site/Link";
import { Icon } from "@/icons/Icon";
import { useCallback, useEffect, useRef, useState } from "react";

export type Rv = { id: number; name: string; country: string | null; rating: number; title: string | null; body: string; source: string | null; date: string | null };
type Site = { id: string; name: string; color: string; count: number | null; url: string | null };

/** The logos of the review sites (files of the site's public folder). */
const LOGO: Record<string, string> = {
  tripadvisor: "/m/logos/tripadvisor-mark.svg",
  google: "/m/logos/google-mark.svg",
  trustpilot: "/m/logos/trustpilot-mark.svg",
  exped: "/m/logos/exped-mark.svg",
};
/** The Exped Review mark is three times as wide as it is tall: it keeps its shape instead of shrinking into a square. */
const wide = (id: string, h: number) => (id === "exped" ? { width: "auto", height: h, borderRadius: 0 } : undefined);
const PAGE = 12;
const initials = (n: string) => {
  const w = n.trim().split(/\s+/).filter(Boolean).map((x) => Array.from(x)[0]);
  if (!w.length) return "?";
  return (w.length === 1 ? w[0] : w[0] + w[w.length - 1]).toUpperCase();
};

const subline = (r: Rv, site: Site | undefined) => [r.date, r.country].filter(Boolean).join(" · ") || (site ? `Review on ${site.name}` : "");

function Card({ r, site, onOpen }: { r: Rv; site: Site | undefined; onOpen: (el: HTMLElement) => void }) {
  const sub = subline(r, site);
  return (
    <li className="rvc">
      <div className="rvc-h">
        <span className="rvc-av" aria-hidden="true">
          {initials(r.name)}
        </span>
        <div>
          <b>{r.name}</b>
          {sub ? <small>{sub}</small> : null}
        </div>
        {site && LOGO[site.id] ? /* eslint-disable-next-line @next/next/no-img-element */ <img className="rvc-src" src={LOGO[site.id]} alt={site.name} width={24} height={24} style={wide(site.id, 20)} /> : null}
      </div>
      <div className="rvc-st" role="img" aria-label={`${r.rating} out of 5`}>
        {"★".repeat(r.rating)}
      </div>
      {r.title ? <h3>{r.title}</h3> : null}
      <p className="rvc-x">{r.body}</p>
      {/* the whole card is the button: its ::after covers the card */}
      <button type="button" className="rvc-more" aria-haspopup="dialog" onClick={(e) => onOpen(e.currentTarget)}>
        Read full review<span className="sr"> by {r.name}</span>
      </button>
    </li>
  );
}

/** The whole review in a pop-up: Esc, the close button or a click outside closes it; the page behind does not scroll. */
function ReviewModal({ r, site, onClose }: { r: Rv; site: Site | undefined; onClose: () => void }) {
  const box = useRef<HTMLDivElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    document.getElementById("frame")?.classList.add("lock");
    closeBtn.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        onClose();
      } else if (e.key === "Tab") {
        // focus stays inside the pop-up
        const f = Array.from(box.current?.querySelectorAll<HTMLElement>("a[href], button") ?? []);
        if (!f.length) return;
        const i = f.indexOf(document.activeElement as HTMLElement);
        e.preventDefault();
        f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
      }
    };
    document.addEventListener("keydown", onKey, true);
    return () => {
      document.removeEventListener("keydown", onKey, true);
      document.getElementById("frame")?.classList.remove("lock");
    };
  }, [onClose]);
  const sub = subline(r, site);
  return (
    <div className="rvm" role="dialog" aria-modal="true" aria-labelledby="rvm-n" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="rvm-box" ref={box}>
        <button type="button" className="rvm-x" aria-label="Close" ref={closeBtn} onClick={onClose}>
          <Icon name="ui-close" />
        </button>
        <div className="rvc-h">
          <span className="rvc-av" aria-hidden="true">
            {initials(r.name)}
          </span>
          <div>
            <b id="rvm-n">{r.name}</b>
            {sub ? <small>{sub}</small> : null}
          </div>
        </div>
        <div className="rvc-st" role="img" aria-label={`${r.rating} out of 5`}>
          {"★".repeat(r.rating)}
        </div>
        {r.title ? <h3>{r.title}</h3> : null}
        <div className="rvm-body">{r.body}</div>
        {site ? (
          <div className="rvm-src">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {LOGO[site.id] ? <img src={LOGO[site.id]} alt={`${site.name} logo`} width={22} height={22} style={wide(site.id, 22)} /> : null}
            <span>Review on {site.name}</span>
            {site.url ? (
              <a href={site.url} target="_blank" rel="noopener noreferrer">
                See all {site.name} reviews
              </a>
            ) : null}
          </div>
        ) : null}
      </div>
    </div>
  );
}

/** The filter buttons (by review site), the written reviews and "Show more reviews". */
export function ReviewsList({ reviews, sites, videoLabel, videoUrl }: { reviews: Rv[]; sites: Site[]; videoLabel: string | null; videoUrl: string | null }) {
  const [src, setSrc] = useState("all");
  const [shown, setShown] = useState(PAGE);
  const [openId, setOpenId] = useState<number | null>(null);
  const lastFocus = useRef<HTMLElement | null>(null);
  const close = useCallback(() => {
    setOpenId(null);
    lastFocus.current?.focus?.({ preventScroll: true });
  }, []);
  const byId = Object.fromEntries(sites.map((s) => [s.id, s]));
  const present = sites.filter((s) => reviews.some((r) => r.source === s.id));
  const list = reviews.filter((r) => src === "all" || r.source === src);
  return (
    <>
      <div className="rv-bar">
        <div className="ac-chips" role="group" aria-label="Review source">
          <button type="button" className="ac-chip" aria-pressed={src === "all"} onClick={() => { setSrc("all"); setShown(PAGE); }}>
            All reviews
          </button>
          {present.map((s) => (
            <button type="button" className="ac-chip" key={s.id} aria-pressed={src === s.id} onClick={() => { setSrc(s.id); setShown(PAGE); }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={LOGO[s.id]} alt={`${s.name} logo`} width={18} height={18} style={wide(s.id, 18)} />
              {s.name}
            </button>
          ))}
        </div>
        {videoLabel && videoUrl ? (
          <Link className="ds-all" href={videoUrl}>
            {videoLabel}
            <Icon name="ui-arrow-right" />
          </Link>
        ) : null}
      </div>
      {list.length ? (
        <ul className="rv-grid" id="rv-grid">
          {list.slice(0, shown).map((r) => (
            <Card r={r} site={r.source ? byId[r.source] : undefined} key={r.id} onOpen={(el) => { lastFocus.current = el; setOpenId(r.id); }} />
          ))}
        </ul>
      ) : (
        <p className="rv-empty">No reviews to show yet.</p>
      )}
      {openId !== null && reviews.find((x) => x.id === openId) ? <ReviewModal r={reviews.find((x) => x.id === openId)!} site={byId[reviews.find((x) => x.id === openId)!.source ?? ""]} onClose={close} /> : null}
      {list.length > shown ? (
        <div className="rv-more">
          <button type="button" className="tp-btn line" onClick={() => setShown(shown + PAGE)}>
            Show more reviews
          </button>
        </div>
      ) : null}
    </>
  );
}
