"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { useViewer } from "@/components/ui/Viewer";
import type { VideoReviewsPageData } from "@/lib/home";
import { Icon } from "@/icons/Icon";

/** The trip filter chips and the grid of video reviews; a click plays the video in the pop-up. */
export function VideoReviewsGrid({ data }: { data: VideoReviewsPageData }) {
  const viewer = useViewer();
  const [trip, setTrip] = useState<string>("all");
  const bar = useRef<HTMLDivElement>(null);
  const shown = data.items.filter((v) => trip === "all" || v.trips.includes(trip));

  function pick(t: string, el: HTMLElement) {
    setTrip(t);
    const box = bar.current;
    if (box) box.scrollTo({ left: Math.max(0, el.offsetLeft - (box.clientWidth - el.offsetWidth) / 2), behavior: "smooth" });
  }

  return (
    <>
      {data.trips.length > 1 ? (
        <div className="rv-bar">
          <div className="ac-chips" role="group" aria-label="Trip" ref={bar}>
            {["all", ...data.trips].map((t) => (
              <button type="button" className="ac-chip" key={t} aria-pressed={trip === t} onClick={(e) => pick(t, e.currentTarget)}>
                {t === "all" ? "All trips" : t}
              </button>
            ))}
          </div>
        </div>
      ) : null}
      <ul className="vr-grid">
        {shown.map((v) => (
          <li className="vrc" key={v.code}>
            <button type="button" className="vrb" onClick={() => viewer.open([{ kind: "video", code: v.code, title: `Video review: ${v.title}` }])}>
              <span className="vrt">
                <Image src={v.thumbnail ?? `https://i.ytimg.com/vi/${v.code}/hqdefault.jpg`} alt={v.title} width={600} height={338} sizes="(max-width: 640px) 100vw, (max-width: 900px) 50vw, 33vw" unoptimized={!v.thumbnail} />
                <span className="ab-play">
                  <Icon name="ui-play" />
                </span>
              </span>
              <b title={v.title}>{v.title}</b>
              {v.trips[0] ? <small>{v.trips[0]}</small> : null}
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}
