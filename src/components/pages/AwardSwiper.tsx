"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { Icon } from "@/icons/Icon";

type Img = { url: string; alt: string; width: number | null; height: number | null };

/** A slider of award photos: swipe or drag on touch screens, arrows and dots with the mouse and keyboard. */
export function AwardSwiper({ items: all }: { items: { image: Img | null }[] }) {
  const items = all.filter((a): a is { image: Img } => !!a.image);
  const track = useRef<HTMLUListElement>(null);
  const [s, setS] = useState({ i: 0, prev: true, next: false });

  const update = useCallback(() => {
    const t = track.current;
    if (!t) return;
    const slide = t.firstElementChild as HTMLElement | null;
    const step = slide ? slide.getBoundingClientRect().width + parseFloat(getComputedStyle(t).columnGap || "12") : t.clientWidth;
    const max = t.scrollWidth - t.clientWidth;
    setS({ i: Math.min(items.length - 1, Math.round(t.scrollLeft / Math.max(1, step))), prev: t.scrollLeft <= 2, next: t.scrollLeft >= max - 2 });
  }, [items.length]);

  useEffect(() => {
    const t = track.current;
    if (!t) return;
    update();
    const ro = new ResizeObserver(update);
    ro.observe(t);
    return () => ro.disconnect();
  }, [update]);

  const go = (to: number) => {
    const t = track.current;
    const slide = t?.children[Math.max(0, Math.min(items.length - 1, to))] as HTMLElement | undefined;
    if (t && slide) t.scrollTo({ left: slide.offsetLeft - t.offsetLeft, behavior: "smooth" });
  };

  return (
    <div className="ab-swiper" role="group" aria-roledescription="carousel" aria-label="Awards">
      <ul
        className="ab-sw-track"
        ref={track}
        onScroll={update}
        tabIndex={0}
        aria-label="Award photos"
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") go(s.i + 1);
          else if (e.key === "ArrowLeft") go(s.i - 1);
        }}
      >
        {items.map((a, k) => (
          <li className="ab-sw-slide" key={k} aria-roledescription="slide" aria-label={`${k + 1} of ${items.length}`}>
            <figure>
              <span className="ab-sw-ph">
                <Image src={a.image.url} alt={a.image.alt || "Award"} width={a.image.width || 600} height={a.image.height || 800} sizes="(max-width: 900px) 40vw, 140px" />
              </span>
            </figure>
          </li>
        ))}
      </ul>
      {items.length > 1 ? (
        <div className="ab-sw-ctl">
          <button type="button" className="rb" aria-label="Previous award" disabled={s.prev} onClick={() => go(s.i - 1)}>
            <Icon name="ui-chevron-left" />
          </button>
          <div className="ab-sw-dots" aria-hidden="true">
            {items.map((_, k) => (
              <i key={k} className={k === s.i ? "on" : undefined} />
            ))}
          </div>
          <button type="button" className="rb" aria-label="Next award" disabled={s.next} onClick={() => go(s.i + 1)}>
            <Icon name="ui-chevron-right" />
          </button>
        </div>
      ) : null}
    </div>
  );
}
