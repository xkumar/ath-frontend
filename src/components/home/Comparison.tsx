"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, type CSSProperties } from "react";
import type { ComparisonData } from "@/lib/home";
import { useRail } from "./useRail";
import { Icon } from "@/icons/Icon";


/** The colour of an option's label pill, from the words of the label (the Group / Private pill colours): luxury is purple, fly back is green, anything else (standard) is blue. */
const tone = (label: string) => (/lux|premium/i.test(label) ? "t-private" : /fly|heli/i.test(label) ? "t-both" : "t-group");

/** A comparison of trip options: one card each, the rows line up across the cards on a wide screen and the cards swipe on a small one. */
export function Comparison({ data }: { data: ComparisonData }) {
  const grid = useRef<HTMLDivElement>(null);
  const { bar } = useRail(grid, ".eo-card");
  // the cards share their rows: picture, title, best for, one row for each point (as many as the longest card has), then the button.
  // So point 1 of every card starts on the same line, point 2 on the next, and so on.
  const rows = 4 + Math.max(0, ...data.options.map((o) => o.items.length));
  return (
    <section className="eo" aria-labelledby="eo-h">
      <div className="eo-wrap">
        <div className="eo-top">
          {data.eyebrow ? <p className="eo-eyebrow">{data.eyebrow}</p> : null}
          <h2 id="eo-h">{data.heading}</h2>
          {data.intro ? <p className="eo-sub">{data.intro}</p> : null}
          <p className="eo-hint">Swipe to compare the options</p>
        </div>
        <div className="eo-grid" id="eo-grid" ref={grid} style={{ gridTemplateColumns: `repeat(${Math.min(3, data.options.length)}, minmax(0, 1fr))`, gridTemplateRows: `repeat(${rows}, auto)` } as CSSProperties}>
          {data.options.map((o) => (
            <article className="eo-card" key={o.trip.url} style={{ gridRow: `span ${rows}` }}>
              <div className="eo-media">
                {o.trip.image ? <Image src={o.trip.image} alt={o.trip.title} width={720} height={480} sizes="(max-width: 900px) 86vw, 400px" /> : null}
                {o.badge ? (
                  <span className="eo-badge">
                    <Icon name="ui-award" />
                    {o.badge}
                  </span>
                ) : null}
              </div>
              <div className="eo-head">
                <p className="eo-label">
                  <span className={`cpill ${tone(o.label)}`}>{o.label}</span>
                </p>
                <h3>
                  <Link href={o.trip.url} prefetch={false}>
                    {o.trip.title}
                  </Link>
                </h3>
                <div className="eo-meta">
                  <span className="eo-days">
                    <Icon name="ui-calendar" />
                    {o.trip.days} {o.trip.days === 1 ? "day" : "days"}
                  </span>
                  {o.trip.from_price !== null ? (
                    <span className="eo-price">
                      <small>From</small>
                      <b>USD {o.trip.from_price.toLocaleString("en-US")}</b>
                      <small>per person</small>
                    </span>
                  ) : (
                    <span className="eo-price">
                      <b>Price on request</b>
                    </span>
                  )}
                </div>
              </div>
              <p className="eo-best">{o.best_for ? <><b>Best for: </b>{o.best_for}</> : null}</p>
              <ul className="eo-list">
                {o.items.map((item, i) =>
                  item.included ? (
                    <li className="on" key={i}>
                      <Icon name="ui-tick-badge" className="eo-y" />
                      <span>{item.text}</span>
                    </li>
                  ) : (
                    <li className="off" key={i}>
                      <Icon name="ui-minus" className="eo-n" />
                      <span>
                        <span className="sr">Not included: </span>
                        {item.text}
                      </span>
                    </li>
                  ),
                )}
              </ul>
              <div className="eo-cta">
                <Link className="eo-btn" href={o.trip.url} prefetch={false}>
                  View trip
                </Link>
              </div>
            </article>
          ))}
        </div>
        <div className="eo-prog" aria-hidden="true">
          <i style={{ width: `${bar.width}%`, left: `${bar.left}%` }} />
        </div>
      </div>
    </section>
  );
}
