"use client";

import Image from "next/image";
import { useViewer, type ViewerItem } from "@/components/ui/Viewer";
import { Icon } from "@/icons/Icon";
import { activityIcon, DAY_ICON } from "@/icons/slots";
import { nf, pad, rich } from "@/lib/tripHtml";
import type { Trip } from "@/lib/types";
import { useExpandAll } from "@/lib/useExpandAll";

type Day = Trip["itinerary"][number];

/** The facts under each day, after the text and photos: max altitude, activities with their duration, distance, overnight, meals. */
function DayStats({ s }: { s?: Day["stats"] }) {
  if (!s) return null;
  const rows: { icon: string; label: string; value: string; no?: boolean }[] = [];
  if (s.altitudes.length) rows.push({ icon: DAY_ICON.altitude, label: "Max. altitude", value: s.altitudes.map((a) => `${a.place ? `${a.place} ` : ""}(${nf(a.m)} m / ${nf(a.ft)} ft)`).join(", ") });
  for (const a of s.activities ?? []) rows.push({ icon: activityIcon(a.icon), label: a.label, value: a.value });
  if (s.distance) rows.push({ icon: DAY_ICON.distance, label: "Trekking distance", value: s.distance });
  if (s.driving_distance) rows.push({ icon: activityIcon("car"), label: "Driving distance", value: s.driving_distance });
  if (s.overnight) rows.push({ icon: DAY_ICON.overnight, label: "Overnight", value: s.overnight });
  if (s.meals) rows.push({ icon: DAY_ICON.meals, label: "Meals", value: s.meals, no: /\b(not included|no meals?|none)\b/i.test(s.meals) });
  if (!rows.length) return null;
  return (
    <ul className="tp-spec">
      {rows.map((r, i) => (
        <li className={r.no ? "no" : undefined} key={i}>
          <Icon name={r.icon} />
          <span className="st">
            <span className="sl">{r.label}</span>
            <b>{r.value}</b>
          </span>
        </li>
      ))}
    </ul>
  );
}

export function Itinerary({ t }: { t: Trip }) {
  const viewer = useViewer();
  const days = useExpandAll(t.itinerary.length, (i) => i === 0);
  if (!t.itinerary.length) return null;
  const n = t.itinerary.length;
  return (
    <section className="tp-sec" id="tp-itinerary" aria-labelledby="tp-it-h">
      <div className="tp-sh">
        <h2 id="tp-it-h">{t.title} itinerary</h2>
        <button className="tp-ea" id="tp-ea" type="button" aria-pressed={days.all} onClick={days.toggleAll}>
          {days.all ? "Collapse all" : "Expand all"}
        </button>
      </div>
      <div className="tp-days" id="tp-days">
        {t.itinerary.map((d, i) => {
          const end = i === 0 || i === n - 1;
          const videos = d.videos ?? [];
          const tiles = d.photos.length + videos.length;
          const videoTitle = (k: number) => videos[k].title || `Day ${d.day} video${videos.length > 1 ? ` ${k + 1}` : ""}`;
          // the photos and the day's videos share one slider
          const items: ViewerItem[] = [
            ...d.photos.map((p): ViewerItem => ({ kind: "photo", url: p.url, cap: p.caption || p.alt || d.title })),
            ...videos.map((v, k): ViewerItem => ({ kind: "video", code: v.code, title: videoTitle(k) })),
          ];
          return (
            <details className={`tp-day${end ? " ends" : ""}`} key={d.day} open={days.open[i]} onToggle={(e) => days.set(i, (e.currentTarget as HTMLDetailsElement).open)}>
              <summary>
                {end ? (
                  <span className="tp-mk" aria-hidden="true">
                    <Icon name={i === 0 ? "ui-map-pin" : "ui-flag-end"} />
                  </span>
                ) : null}
                <h3 className="tp-dt">
                  <span className="tp-dn">Day {pad(d.day)}:</span> {d.title}
                </h3>
                <span className="tp-pm" aria-hidden="true" />
              </summary>
              <div className="tp-db">
                <div className="tp-dbd" dangerouslySetInnerHTML={{ __html: rich(d.body) }} />
                {tiles ? (
                  <div className={`tp-gal3 t${Math.min(4, Math.max(2, tiles))}${videos.length ? " hasv" : ""}${tiles > 4 ? " scrolls" : ""}`}>
                    {d.photos.map((p, k) => (
                      <button type="button" className="tp-gi" key={p.url} onClick={() => viewer.open(items, k)}>
                        <Image src={p.url} alt={p.alt || d.title} title={p.title ?? undefined} width={p.width ?? 960} height={p.height ?? 720} sizes="(max-width: 760px) 80vw, 300px" />
                      </button>
                    ))}
                    {videos.map((v, k) => (
                      <button type="button" className="tp-vtile" key={`${v.code}-${k}`} aria-label={`Play video: ${videoTitle(k)}`} onClick={() => viewer.open(items, d.photos.length + k)}>
                        <Image src={`https://i.ytimg.com/vi/${v.code}/hqdefault.jpg`} alt={videoTitle(k)} width={480} height={360} unoptimized />
                        <span className="pl">
                          <Icon name="ui-play" />
                        </span>
                        <span className="vt">Video</span>
                      </button>
                    ))}
                  </div>
                ) : null}
                <DayStats s={d.stats} />
              </div>
            </details>
          );
        })}
      </div>
    </section>
  );
}
