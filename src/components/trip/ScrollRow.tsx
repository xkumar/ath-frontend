"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Icon } from "@/icons/Icon";
import { prefersCalm } from "@/lib/scroll";

/** A sideways scrolling row with a chevron on each side. A chevron hides when there is nothing more in that direction. */
export function ScrollRow({
  className,
  label,
  children,
  head,
  intro,
  group,
}: {
  className: string;
  label: string;
  children: React.ReactNode;
  /** Title of the section. When given, the chevrons sit on the title's line instead of the sides of the row. */
  head?: { id: string; title: string; all?: { href: string; label: string } };
  intro?: React.ReactNode;
  /** The items are buttons or links, not list items: the row is a labelled group (a list may only hold list items). */
  group?: boolean;
}) {
  const track = useRef<HTMLDivElement>(null);
  const [end, setEnd] = useState({ prev: true, next: true });
  const update = useCallback(() => {
    const tr = track.current;
    if (!tr) return;
    setEnd({ prev: tr.scrollLeft <= 8, next: tr.scrollLeft + tr.clientWidth >= tr.scrollWidth - 4 });
  }, []);
  useEffect(() => {
    const tr = track.current;
    if (!tr) return;
    update();
    const ro = new ResizeObserver(update);
    ro.observe(tr);
    for (const c of Array.from(tr.children)) ro.observe(c);   // cards that size themselves after their images load
    const t = setTimeout(update, 600);
    return () => {
      clearTimeout(t);
      ro.disconnect();
    };
  }, [update]);
  const slide = (d: number) => track.current?.scrollBy({ left: d * Math.max(240, track.current.clientWidth * 0.8), behavior: prefersCalm() ? "auto" : "smooth" });
  const prev = (
    <button className={head ? "rb" : "tp-rnav prev"} type="button" aria-label={`Previous ${label.toLowerCase()}`} {...(head ? { disabled: end.prev } : { hidden: end.prev })} onClick={() => slide(-1)}>
      <Icon name="ui-chevron-left" />
    </button>
  );
  const next = (
    <button className={head ? "rb" : "tp-rnav next"} type="button" aria-label={`More ${label.toLowerCase()}`} {...(head ? { disabled: end.next } : { hidden: end.next })} onClick={() => slide(1)}>
      <Icon name="ui-chevron-right" />
    </button>
  );
  const row = (
    <div className={head ? undefined : "tp-row"}>
      <div className={className} role={group ? "group" : "list"} tabIndex={0} aria-label={label} ref={track} onScroll={update}>
        {children}
      </div>
      {head ? null : (
        <>
          {prev}
          {next}
        </>
      )}
    </div>
  );
  if (!head) return row;
  return (
    <>
      <div className="tp-sh">
        <h2 id={head.id}>{head.title}</h2>
        <div className="tp-sha">
          {head.all ? (
            <a className="rv-all" href={head.all.href}>
              {head.all.label}
              <Icon name="ui-arrow-right" />
            </a>
          ) : null}
          <div className="bo-ctl">
            {prev}
            {next}
          </div>
        </div>
      </div>
      {intro}
      {row}
    </>
  );
}
