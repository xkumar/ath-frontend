"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import type { TripTabs as TripTabsData } from "@/lib/home";
import { TripCardView } from "./TripCard";
import { useRail } from "./useRail";
import { Icon } from "@/icons/Icon";

const TAB_ICONS: Record<string, string> = { best: "tabs-best", lux: "tabs-luxury", peak: "tabs-peak", short: "tabs-short", bhutan: "tabs-bhutan" };
/** "Find your next adventure": category tabs above a swipeable rail of trip cards. */
export function TripTabs({ data }: { data: TripTabsData }) {
  const [cur, setCur] = useState(0);
  const track = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const tab = data.tabs[cur];

  const { bar, jump } = useRail(track, ".card", cur);

  const select = (i: number, focus = false) => {
    setCur(i);
    const b = list.current?.children[i] as HTMLElement | undefined;
    if (b && list.current) list.current.scrollTo({ left: Math.max(0, b.offsetLeft - (list.current.clientWidth - b.offsetWidth) / 2), behavior: "smooth" });   // never scrolls the page
    if (focus) b?.focus({ preventScroll: true });
  };
  const onKey = (e: KeyboardEvent) => {
    const n = data.tabs.length;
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
    <section className="tabs-sec" aria-labelledby="tabs-h">
      <div className="tabs-wrap">
        <div className="tabs-head">
          <div>
            <h2 id="tabs-h">{data.heading}</h2>
            {data.subheading ? <p>{data.subheading}</p> : null}
          </div>
          <div className="tabs-ctl">
            <button className="rb" id="tprev" type="button" aria-label="Previous trips" disabled={bar.prev} onClick={() => jump(-1)}>
              <Icon name="ui-chevron-left" />
            </button>
            <button className="rb" id="tnext" type="button" aria-label="Next trips" disabled={bar.next} onClick={() => jump(1)}>
              <Icon name="ui-chevron-right" />
            </button>
          </div>
        </div>
        <div className="tablist" role="tablist" aria-label="Trip categories" id="tablist" ref={list} onKeyDown={onKey}>
          {data.tabs.map((t, i) => (
            <button type="button" className="tab2" role="tab" id={`t${i}`} key={t.label} aria-selected={i === cur} aria-controls="tpanel" tabIndex={i === cur ? 0 : -1} onClick={() => select(i)}>
              <Icon name={TAB_ICONS[t.icon] ?? TAB_ICONS.best} />
              {t.label}
            </button>
          ))}
        </div>
        <div className="rail" role="tabpanel" id="tpanel" aria-labelledby={`t${cur}`}>
          <div className="track in" key={cur} tabIndex={0} aria-label={tab.label} ref={track}>
            {tab.trips.map((t, i) => (
              <TripCardView t={t} i={i} key={t.slug} />
            ))}
          </div>
          <div className="prog" aria-hidden="true">
            <i style={{ width: `${bar.width}%`, left: `${bar.left}%` }} />
          </div>
        </div>
      </div>
    </section>
  );
}
