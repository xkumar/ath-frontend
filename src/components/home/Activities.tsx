"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState, type KeyboardEvent } from "react";
import type { ActivitiesData } from "@/lib/home";
import { useRail } from "./useRail";
import { Icon } from "@/icons/Icon";

/** "Explore by Activity": filter buttons by destination above a swipeable rail of activity photos. */
export function Activities({ data }: { data: ActivitiesData }) {
  const [filter, setFilter] = useState("all");
  const track = useRef<HTMLDivElement>(null);
  const { bar, jump } = useRail(track, ".ac", filter);
  const options = ["all", ...data.filters];
  const shown = filter === "all" ? data.tiles : data.tiles.filter((t) => t.destination === filter);

  const onKey = (e: KeyboardEvent) => {
    const i = options.indexOf(filter);
    let n = i;
    if (e.key === "ArrowRight") n = (i + 1) % options.length;
    else if (e.key === "ArrowLeft") n = (i + options.length - 1) % options.length;
    else if (e.key === "Home") n = 0;
    else if (e.key === "End") n = options.length - 1;
    else return;
    e.preventDefault();
    setFilter(options[n]);
    (e.currentTarget.children[n] as HTMLElement | undefined)?.focus({ preventScroll: true });
  };

  return (
    <section className="acs" aria-labelledby="acs-h">
      <div className="acs-wrap">
        <div className="acs-head">
          <div>
            <h2 id="acs-h">{data.heading}</h2>
            {data.intro ? <p>{data.intro}</p> : null}
          </div>
          <div className="bo-ctl">
            <button className="rb" type="button" aria-label="Previous activities" disabled={bar.prev} onClick={() => jump(-1)}>
              <Icon name="ui-chevron-left" />
            </button>
            <button className="rb" type="button" aria-label="Next activities" disabled={bar.next} onClick={() => jump(1)}>
              <Icon name="ui-chevron-right" />
            </button>
          </div>
        </div>
        {data.filters.length > 1 ? (
          <div className="afils" role="tablist" aria-label="Filter activities by destination" onKeyDown={onKey}>
            {options.map((f) => (
              <button type="button" className="afil" role="tab" key={f} aria-selected={f === filter} tabIndex={f === filter ? 0 : -1} onClick={() => setFilter(f)}>
                {f === "all" ? "All" : f}
              </button>
            ))}
          </div>
        ) : null}
        <div className="track acs-track" tabIndex={0} aria-label="Activities" ref={track}>
          {shown.map((t) => (
            <Link className="ac" href={t.url} key={t.url} prefetch={false}>
              <span className="ac-m">{t.image ? <Image src={t.image.url} alt={t.label} width={720} height={480} sizes="(max-width: 700px) 80vw, 272px" /> : null}</span>
              <span className="ac-b">
                <b>{t.label}</b>
                <small>
                  {t.destination} &middot; {t.trips} {t.trips === 1 ? "trip" : "trips"}
                </small>
              </span>
            </Link>
          ))}
        </div>
        <div className="prog" aria-hidden="true">
          <i style={{ width: `${bar.width}%`, left: `${bar.left}%` }} />
        </div>
      </div>
    </section>
  );
}
