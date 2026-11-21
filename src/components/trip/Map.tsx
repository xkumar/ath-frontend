"use client";

import { Icon } from "@/icons/Icon";
import Image from "next/image";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useViewer } from "@/components/ui/Viewer";
import type { Trip } from "@/lib/types";
import { sitePath } from "@/lib/media";
import { hasMap } from "@/lib/tripHtml";

type Stop = [string, number, string];

/** Altitude by day: a labelled line chart, in metres or feet. */
const BASE_W = 740;
const PL = 54;
const PR = 14;
const INS = 30;

const GAP = 8;      // the space we want between two labels, in chart units (px once the chart is wide)
const CRAMPED = -3;  // labels that overlap by more than this many px make the chart wider; a chart that only touches is left alone

/** The width this chart needs so that no two labels that share a height are closer than GAP, or null while it cannot be measured.
 *  `overlap` is how far (px, as drawn) the most cramped pair of labels runs into each other. */
function neededWidth(svg: SVGSVGElement, W: number): { width: number; overlap: number } | null {
  const box = svg.getBoundingClientRect();
  if (!box.width) return null;   // hidden for now
  const s = box.width / W;       // px per chart unit
  const t = [...svg.querySelectorAll<SVGTextElement>("text.cp-a, text.cp-n")].map((e) => {
    const r = e.getBoundingClientRect();
    return { i: Number(e.dataset.i), w: r.width / s, t: r.top, b: r.bottom, l: r.left, r: r.right };
  });
  const stops = new Set(t.map((x) => x.i)).size;
  if (stops < 3) return null;
  let step = 0;   // chart units a pair of stops needs between them, per stop
  let overlap = 0;
  for (let i = 0; i < t.length; i++)
    for (let j = i + 1; j < t.length; j++) {
      const a = t[i];
      const b = t[j];
      if (a.i === b.i || !(a.t < b.b && b.t < a.b)) continue;
      step = Math.max(step, ((a.w + b.w) / 2 + GAP) / Math.abs(a.i - b.i));
      overlap = Math.max(overlap, -(Math.max(b.l - a.r, a.l - b.r)));
    }
  return { width: Math.ceil(PL + PR + 2 * INS + (stops - 1) * step), overlap };
}

/** A trek with many stops gets a wider chart (it scrolls sideways) until its labels are `GAP` px apart; a chart whose labels already fit is left as it is. */
function ElevationChart({ stops, feet, onWide }: { stops: Stop[]; feet: boolean; onWide: (wide: boolean) => void }) {
  const n = stops.length;
  const [extra, setExtra] = useState(0);
  const ref = useRef<SVGSVGElement>(null);
  const W = BASE_W + extra;
  useLayoutEffect(() => {
    const svg = ref.current;
    if (!svg) return;
    const fit = () => {
      const need = neededWidth(svg, W);
      if (!need) return;
      if (extra === 0 && need.overlap <= -CRAMPED) return;   // its labels fit: keep the normal chart
      if (need.width > W) setExtra(Math.max(0, need.width - BASE_W));
    };
    fit();
    document.fonts?.ready.then(fit);
    // the chart may be measured while it is hidden or before its size is known: measure again when it changes size
    const ro = new ResizeObserver(fit);
    ro.observe(svg);
    return () => ro.disconnect();
  }, [extra, W]);
  useEffect(() => onWide(extra > 0), [extra, onWide]);
  const H = 472;
  const pl = PL;
  const pr = PR;
  const ins = INS;
  const top = 168;
  const bot = 64;
  const max = 7000;
  const iw = W - pl - pr - 2 * ins;
  const ih = H - top - bot;
  const base = top + ih;
  const rowA = 78;
  const rowB = 146;
  const lh = 14;
  const X = (i: number) => pl + ins + (iw * i) / (n - 1);
  const Y = (v: number) => top + ih - (ih * v) / max;
  const conv = (v: number) => `${(feet ? Math.round(v * 3.28084) : v).toLocaleString("en-US")}${feet ? " ft" : " m"}`;
  const gv = (v: number) => (feet ? Math.round(v * 3.28084) : v).toLocaleString("en-US");
  let hi = 0;
  stops.forEach((s, i) => {
    if (s[1] > stops[hi][1]) hi = i;
  });
  const pts = stops.map((s, i) => `${X(i)},${Y(s[1])}`).join(" ");
  return (
    <svg ref={ref} viewBox={`0 0 ${W} ${H}`} style={extra > 0 ? { width: W, minWidth: W, maxWidth: "none" } : undefined} role="img" aria-label={`Altitude profile of the trek, each stop labelled with its place and altitude in ${feet ? "feet" : "metres"}`}>
      <defs>
        <linearGradient id="tpg" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" style={{ stopColor: "var(--info)" }} stopOpacity=".2" />
          <stop offset="1" style={{ stopColor: "var(--info)" }} stopOpacity="0" />
        </linearGradient>
      </defs>
      {[0, 1500, 3000, 4500, 6000].map((g) => (
        <g key={g}>
          <line x1={pl} x2={W - pr} y1={Y(g)} y2={Y(g)} stroke="currentColor" strokeOpacity=".12" />
          <text x={pl - 10} y={Y(g) + 4} textAnchor="end" className="cp-g">
            {gv(g)}
          </text>
        </g>
      ))}
      <polygon points={`${X(0)},${base} ${pts} ${X(n - 1)},${base}`} fill="url(#tpg)" />
      {stops.map((p, i) => {
        const x = X(i);
        const y = Y(p[1]);
        const bottom = i % 2 === 1 ? rowA : rowB;
        const r = i === hi ? 12 : 4.5;
        return <line key={`l${i}`} x1={x} x2={x} y1={bottom + 6} y2={y - r - 2} stroke="currentColor" strokeOpacity=".28" strokeDasharray="2 3" />;
      })}
      <polyline points={pts} fill="none" style={{ stroke: "var(--info)" }} strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
      {stops.map((p, i) =>
        i === hi ? (
          <g key={`m${i}`} transform={`translate(${X(i)},${Y(p[1])})`}>
            <circle r="12" style={{ fill: "var(--info)" }} />
            <g transform="translate(-6.5,-6.5) scale(.54)" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 21V4M5 4h11l-2 4 2 4H5" />
            </g>
          </g>
        ) : (
          <circle key={`m${i}`} cx={X(i)} cy={Y(p[1])} r="4.5" style={{ fill: "var(--info)", stroke: "var(--card)" }} strokeWidth="2" />
        ),
      )}
      {stops.map((p, i) => {
        const x = X(i);
        const bottom = i % 2 === 1 ? rowA : rowB;
        const names = p[2].split(" ");
        return (
          <g key={`t${i}`}>
            <text x={x} y={bottom} textAnchor="middle" className="cp-a" data-i={i}>
              {conv(p[1])}
            </text>
            {names
              .slice()
              .reverse()
              .map((l, k) => (
                <text key={k} x={x} y={bottom - lh * (k + 1)} textAnchor="middle" className="cp-n" data-i={i}>
                  {l}
                </text>
              ))}
            <text x={x} y={base + 24} textAnchor="middle" className="cp-d">
              {p[0].replace("Day ", "")}
            </text>
          </g>
        );
      })}
      <text x={pl + (W - pl - pr) / 2} y={H - 8} textAnchor="middle" className="cp-g">
        Trek day
      </text>
    </svg>
  );
}

/** "[trip name] distance": the days of the trek as a table (start, end, distance, duration, max. altitude), under the elevation profile. Follows its Meter / Feet switch. */
/** "Lukla - Phakding"; a day that starts and ends in the same place names it once. */
const route = (start: string, end: string) => (start && end && start.toLowerCase() !== end.toLowerCase() ? `${start} - ${end}` : start || end);

function DistanceTable({ title, d, feet }: { title: string; d: NonNullable<Trip["map"]["distance"]>; feet: boolean }) {
  const dash = <span aria-label="not set">&ndash;</span>;
  return (
    <div className="tp-dist">
      <h3>{title} distance</h3>
      <div className="tp-dist-scroll" tabIndex={0} role="region" aria-label={`${title} distance`}>
        <table>
          <thead>
            <tr>
              <th scope="col">Day</th>
              <th scope="col">Route</th>
              <th scope="col">Distance</th>
              <th scope="col">Duration</th>
              <th scope="col">Max. altitude</th>
            </tr>
          </thead>
          <tbody>
            {d.rows.map((r) => (
              <tr key={r.day}>
                <th scope="row">{r.day.replace(/^day\s*/i, "")}</th>
                <td>{route(r.start, r.end) || dash}</td>
                <td>{r.distance ? `${r.distance.km} km / ${r.distance.mi} mi` : dash}</td>
                <td>{r.duration ?? dash}</td>
                <td>{r.altitude ? `${(feet ? r.altitude.ft : r.altitude.m).toLocaleString("en-US")} ${feet ? "ft" : "m"}` : dash}</td>
              </tr>
            ))}
          </tbody>
          {d.total ? (
            <tfoot>
              <tr>
                <th scope="row" colSpan={2}>
                  Total distance
                </th>
                <td colSpan={3}>
                  {d.total.km} km / {d.total.mi} mi
                </td>
              </tr>
            </tfoot>
          ) : null}
        </table>
      </div>
    </div>
  );
}

/** Route map, the elevation chart and the trek video. */
export function TripMap({ t }: { t: Trip }) {
  const viewer = useViewer();
  const [feet, setFeet] = useState(false);
  const [wide, setWide] = useState(false);
  const m = t.map;
  const yt = t.video?.url.match(/v=([\w-]+)/)?.[1];
  const stops: Stop[] = m.elevation.map((e) => [String(e.day ?? ""), e.altitude_m, e.label]);
  if (!hasMap(t)) return null;
  return (
    <section className="tp-sec" id="tp-map" aria-labelledby="tp-mp-h">
      <div className="tp-sh">
        <h2 id="tp-mp-h">{t.title} map &amp; elevation</h2>
        {m.file ? (
          <a className="tp-dl" href={sitePath(m.file)} download>
            <Icon name="ui-download" /> Download map
          </a>
        ) : null}
      </div>
      {m.image ? (
        <button className="tp-mapimg tp-zoom" type="button" aria-label="Enlarge the trek map" onClick={() => viewer.open([{ kind: "photo", url: m.image!, cap: `${t.title} map` }])}>
          <Image src={m.image} alt={`Map of the ${t.title} route`} width={1000} height={1095} sizes="(max-width: 760px) 100vw, 780px" />
          <span className="zh">Tap to enlarge</span>
        </button>
      ) : null}
      {stops.length > 1 ? (
        <>
          <div className="tp-sh tp-sub">
            <h3>Elevation profile</h3>
            <div className="tp-seg sm" role="group" aria-label="Altitude unit">
              <button type="button" id="tp-um" aria-pressed={!feet} onClick={() => setFeet(false)}>
                Meter
              </button>
              <button type="button" id="tp-uf" aria-pressed={feet} onClick={() => setFeet(true)}>
                Feet
              </button>
            </div>
          </div>
          <figure className="tp-chart" id="tp-chart" aria-label="Altitude profile by day">
            <ElevationChart key={feet ? "ft" : "m"} stops={stops} feet={feet} onWide={setWide} />
          </figure>
          {wide ? <p className="tp-chart-hint" style={{ margin: "8px 4px 0", font: "500 13px/20px var(--body)", color: "var(--muted)" }}>This trek has many stops: scroll the chart sideways to see them all.</p> : null}
          {m.distance ? <DistanceTable title={t.title} d={m.distance} feet={feet} /> : null}
        </>
      ) : null}
      {yt ? (
        <>
          <h2 className="tp-h2b" id="tp-videosec">{t.video?.title ?? "Trek video"}</h2>
          <button className="tp-video" id="tp-video" type="button" aria-label="Play the trek video" onClick={() => viewer.open([{ kind: "video", code: yt, title: `${t.title} video` }])}>
            <Image src={`https://i.ytimg.com/vi/${yt}/hqdefault.jpg`} alt={t.video?.title ?? `${t.title} video`} width={1280} height={720} unoptimized />
            <span>
              <Icon name="ui-play" />
            </span>
          </button>
        </>
      ) : null}
    </section>
  );
}
