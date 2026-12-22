"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { useViewer } from "@/components/ui/Viewer";
import type { VideoReviewsPageData } from "@/lib/home";
import { Icon } from "@/icons/Icon";

/** The trip filter chips and the grid of video reviews; a click plays the video in the pop-up. */
export function VideoReviewsGrid({ data }: { data: VideoReviewsPageData }) {
  const viewer = useViewer();
  const [trip, setTrip] = useState<string>("all");
  const bar = useRef<HTMLDivElement>(null);
  // the chips scroll sideways: arrows at both ends (desktop), each shown only while there is more to see that way
  const [more, setMore] = useState({ left: false, right: false });
  const measure = useCallback(() => {
    const b = bar.current;
    if (!b) return;
    const max = b.scrollWidth - b.clientWidth;
    setMore({ left: b.scrollLeft > 2, right: b.scrollLeft < max - 2 });
  }, []);
  useEffect(() => {
    const b = bar.current;
    if (!b) return;
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(b);
    return () => ro.disconnect();
  }, [measure, data.trips.length]);
  const slide = (dir: number) => bar.current?.scrollBy({ left: dir * bar.current.clientWidth * 0.7, behavior: "smooth" });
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
          <button type="button" className="bl-ar" aria-label="Scroll trips left" hidden={!more.left} onClick={() => slide(-1)}>
            <Icon name="ui-chevron-left" />
          </button>
          <div className="ac-chips" role="group" aria-label="Trip" ref={bar} onScroll={measure} style={{ "--fl": more.left ? "48px" : "0px", "--fr": more.right ? "48px" : "0px" } as React.CSSProperties}>
            {["all", ...data.trips].map((t) => (
              <button type="button" className="ac-chip" key={t} aria-pressed={trip === t} onClick={(e) => pick(t, e.currentTarget)}>
                {t === "all" ? "All trips" : t}
              </button>
            ))}
          </div>
          <button type="button" className="bl-ar" aria-label="Scroll trips right" hidden={!more.right} onClick={() => slide(1)}>
            <Icon name="ui-chevron-right" />
          </button>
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
