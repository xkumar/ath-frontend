"use client";
/* eslint-disable @next/next/no-img-element */
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { Icon } from "@/icons/Icon";
import { useViewer } from "@/components/ui/Viewer";
import { SITES } from "@/lib/tripHtml";
import { TripCardView } from "@/components/home/TripCard";
import type { TeamMember } from "@/lib/team";
import { siteImage } from "@/lib/media";

/** The review text, cut at about 100 characters (at a word) with "…". */
const clip = (t: string, max = 100) => (t.length <= max ? t : t.slice(0, max).replace(/\s+\S*$/, "").replace(/[\s,;:.\u2013-]+$/, "") + "\u2026");

/** A row of cards with previous / next buttons and a progress bar (same look as "Trips led by this guide"). */
function Rail({ id, title, label, children, track: trackClass = "track tmtrack", gap = "16px" }: { id: string; title: string; label: string; children: ReactNode; track?: string; gap?: string }) {
  const track = useRef<HTMLDivElement>(null);
  const [s, setS] = useState({ prev: true, next: false, width: 100, left: 0 });
  const update = useCallback(() => {
    const tr = track.current;
    if (!tr) return;
    const m = tr.scrollWidth - tr.clientWidth;
    setS({ prev: tr.scrollLeft <= 2, next: tr.scrollLeft >= m - 2, width: Math.min(100, (tr.clientWidth / Math.max(1, tr.scrollWidth)) * 100), left: m > 0 ? (tr.scrollLeft / tr.scrollWidth) * 100 : 0 });
  }, []);
  useEffect(() => {
    const tr = track.current;
    if (!tr) return;
    update();
    const ro = new ResizeObserver(update);
    ro.observe(tr);
    return () => ro.disconnect();
  }, [update]);
  const jump = (d: number) => {
    const tr = track.current;
    const card = tr?.firstElementChild as HTMLElement | null;
    if (!tr || !card) return;
    const step = card.getBoundingClientRect().width + 16;
    tr.scrollBy({ left: d * step * Math.max(1, Math.floor(tr.clientWidth / step)), behavior: "smooth" });
  };
  return (
    <section className="tp-sec tms" aria-labelledby={id} style={{ "--gap": gap } as React.CSSProperties}>
      <div className="tp-sh">
        <h2 id={id}>{title}</h2>
        <div className="bo-ctl">
          <button className="rb" type="button" data-prev aria-label={`Previous ${label}`} disabled={s.prev} onClick={() => jump(-1)}>
            <Icon name="ui-chevron-left" />
          </button>
          <button className="rb" type="button" data-next aria-label={`Next ${label}`} disabled={s.next} onClick={() => jump(1)}>
            <Icon name="ui-chevron-right" />
          </button>
        </div>
      </div>
      <div className={trackClass} tabIndex={0} aria-label={label} ref={track} onScroll={update}>
        {children}
      </div>
      <div className="prog" aria-hidden="true">
        <i style={{ width: `${s.width}%`, left: `${s.left}%` }} />
      </div>
    </section>
  );
}

/** What travellers say about a guide: the reviews assigned to them in the admin. */
export function TeamReviews({ reviews, first }: { reviews: TeamMember["reviews"]; first: string }) {
  return (
    <Rail id="tmr-h" title={`What travellers say about ${first}`} label="reviews">
      {reviews.map((r, i) => {
        const site = SITES[r.source];
        const date = r.date ? new Date(r.date + "T00:00:00").toLocaleDateString("en-US", { month: "long", year: "numeric" }) : null;
        return (
          <figure className="tmr" key={i}>
            {site ? (
              <span className="rsrc" title={site.name} role="img" aria-label={`${site.name} review`}>
                <Icon name={site.icon} />
              </span>
            ) : null}
            <div className="tmr-st" role="img" aria-label={`${r.rating} out of 5`}>
              {"\u2605".repeat(r.rating)}
            </div>
            <blockquote>{clip(r.body)}</blockquote>
            <figcaption>
              <p className="tmr-by">
                <b>{r.name}</b>
                {r.country ? (
                  <>
                    <i aria-hidden="true">&middot;</i>
                    <span>{r.country}</span>
                  </>
                ) : null}
              </p>
              {r.trip || date ? <small>{[r.trip, date].filter(Boolean).join(" \u00b7 ")}</small> : null}
            </figcaption>
          </figure>
        );
      })}
    </Rail>
  );
}

/** Video reviews assigned to a guide; each opens in the viewer. */
export function TeamVideoReviews({ videos, name }: { videos: TeamMember["video_reviews"]; name: string }) {
  const { open } = useViewer();
  return (
    <Rail id="tmvr-h" title={`${name}\u2019s video reviews`} label="video reviews">
      {videos.map((v) => (
        <div className="tmvc" key={v.code}>
          <button type="button" className="vrb" aria-label={`Play video review: ${v.title}`} onClick={() => open([{ kind: "video", code: v.code, title: v.title }])}>
            <span className="vrt">
              <img src={siteImage(v.thumbnail) || `https://i.ytimg.com/vi/${v.code}/hqdefault.jpg`} alt={v.title} loading="lazy" width={600} height={338} />
              <span className="ab-play">
                <Icon name="ui-play" />
              </span>
            </span>
            <b>{v.title}</b>
          </button>
        </div>
      ))}
    </Rail>
  );
}

/** The trips a guide leads, as the trip cards used across the site. */
export function TeamTrips({ trips, first }: { trips: TeamMember["trips"]; first: string }) {
  return (
    <Rail id="tmt-h" title={`Trips ${first} often leads`} label="trips" track="track" gap="clamp(16px,2cqi,24px)">
      {trips.map((t, i) => (
        <TripCardView t={t} i={i} key={t.slug} />
      ))}
    </Rail>
  );
}
