"use client";
/* eslint-disable @next/next/no-img-element */
import { useEffect, useMemo, useRef, useState } from "react";
import { useViewer } from "@/components/ui/Viewer";
import type { Img } from "@/lib/team";
import { siteImage, sitePath } from "@/lib/media";

const GAP = 10;
const SHOW = 6;
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

/** Shares photos (by height / width) between `ncol` columns so the columns hold about the same amount of picture; the last photo ends in the last column. */
function assign(r: number[], ncol: number): number[] {
  const n = r.length;
  let best: { score: number; cols: number[] } | null = null;
  const cur = new Array<number>(n).fill(0);
  const sums = new Array<number>(ncol).fill(0);
  const cnt = new Array<number>(ncol).fill(0);
  const go = (i: number) => {
    if (i === n) {
      if (n >= ncol && cnt.some((c) => c === 0)) return;
      const score = Math.max(...sums) - Math.min(...sums);
      if (best === null || score < best.score - 1e-9) best = { score, cols: cur.slice() };
      return;
    }
    for (let c = 0; c < ncol; c++) {
      if (i === n - 1 && c !== ncol - 1) continue;
      if (i > 0 && c > 0 && cnt[c - 1] === 0 && n >= ncol) continue;
      cur[i] = c;
      sums[c] += r[i];
      cnt[c]++;
      go(i + 1);
      sums[c] -= r[i];
      cnt[c]--;
    }
  };
  go(0);
  return best ? (best as { cols: number[] }).cols : r.map((_, i) => i % ncol);
}

/** Cuts the photos (kept in order) into rows that each fill the width; every row between hmin and hmax tall, the most even cut wins. */
function rowsFor(a: number[], W: number, gap: number, hmax: number, hmin: number): [number, number][] {
  const n = a.length;
  const heights = (cuts: number[]) => {
    const hs: number[] = [];
    let prev = 0;
    for (const c of [...cuts, n]) {
      let sum = 0;
      for (let i = prev; i < c; i++) sum += a[i];
      hs.push((W - gap * (c - prev - 1)) / sum);
      prev = c;
    }
    return hs;
  };
  const cutsOf = (mask: number) => {
    const cuts: number[] = [];
    for (let i = 1; i < n; i++) if (mask & (1 << (i - 1))) cuts.push(i);
    return cuts;
  };
  let best: { score: number; cuts: number[] } | null = null;
  let limit = hmax;
  for (let tries = 0; tries < 12 && !best; tries++, limit += 10) {
    for (let mask = 0; mask < 1 << (n - 1); mask++) {
      const cuts = cutsOf(mask);
      const hs = heights(cuts);
      const mx = Math.max(...hs);
      const mn = Math.min(...hs);
      if (mx > limit || mn < hmin) continue;
      const tot = hs.reduce((x, y) => x + y, 0) + gap * (hs.length - 1);
      const score = mx / mn + tot * 0.004;
      if (!best || score < best.score) best = { score, cuts };
    }
  }
  if (!best) {
    let low: { mx: number; cuts: number[] } | null = null;
    for (let mask = 0; mask < 1 << (n - 1); mask++) {
      const cuts = cutsOf(mask);
      const mx = Math.max(...heights(cuts));
      if (low === null || mx < low.mx - 1e-9) low = { mx, cuts };
    }
    best = { score: 0, cuts: low?.cuts ?? [] };
  }
  const out: [number, number][] = [];
  let prev = 0;
  for (const c of [...best.cuts, n]) {
    out.push([prev, c]);
    prev = c;
  }
  return out;
}

type Layout =
  | { kind: "cols"; cols: number[][]; height: number; width?: number }
  | { kind: "rows"; rows: { range: [number, number]; h: number }[]; gap: number; width?: number };

function build(r0: number[], W: number): Layout {
  const n = r0.length;
  const r = r0.map((x) => clamp(x || 1, 0.5, 2));
  if (W < 1000) {
    const gap = W < 640 ? 6 : 8;
    const a = r.map((x) => 1 / x);
    const spans = rowsFor(a, W, gap, W < 640 ? 150 : 220, W < 640 ? 70 : 110);
    const maxH = 560;
    const hs = spans.map(([s, e]) => {
      let sum = 0;
      for (let i = s; i < e; i++) sum += a[i];
      return (W - gap * (e - s - 1)) / sum;
    });
    const H = hs.reduce((x, y) => x + y, 0) / hs.length;
    let width: number | undefined;
    const rows = spans.map((range, k) => {
      let h = spans.length > 1 ? H : hs[k];
      if (spans.length === 1 && h > maxH) {
        width = Math.round((W * maxH) / h);
        h = maxH;
      }
      return { range, h };
    });
    return { kind: "rows", rows, gap, width };
  }
  const ncol = Math.max(1, Math.min(n, 4));
  const colOf = assign(r, ncol);
  const colW = (W - GAP * (ncol - 1)) / ncol;
  const cols: number[][] = Array.from({ length: ncol }, () => []);
  const sum = new Array<number>(ncol).fill(0);
  colOf.forEach((c, i) => {
    cols[c].push(i);
    sum[c] += r[i];
  });
  let H = 0;
  for (let c = 0; c < ncol; c++) H += sum[c] * colW + (cols[c].length - 1) * GAP;
  H /= ncol;
  let width: number | undefined;
  if (ncol <= 2 && H > 620) {
    width = Math.round((W * 620) / H);
    H = 620;
  } else H = clamp(H, 240, 620);
  return { kind: "cols", cols, height: Math.round(H), width };
}

/** The photos of a member as a level grid built from the real shape of each photo; more than six: the last tile says +N. All photos open in the viewer. */
export function TeamGallery({ photos }: { photos: Img[] }) {
  const { open } = useViewer();
  const wrap = useRef<HTMLDivElement>(null);
  const [W, setW] = useState(0);
  const shown = photos.slice(0, SHOW);
  const rest = photos.length - shown.length;
  const ratios = shown.map((p) => (p.width && p.height ? p.height / p.width : 1));

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const measure = () => setW(Math.round(el.clientWidth));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const ratioKey = ratios.join(",");   // the layout is rebuilt when the shapes of the pictures change, not for every new array
  const layout = useMemo(() => (W ? build(ratios, W) : null), [W, ratioKey]); // eslint-disable-line react-hooks/exhaustive-deps

  const tile = (i: number, style: React.CSSProperties) => {
    const p = shown[i];
    const last = rest > 0 && i === shown.length - 1;
    return (
      <a
        key={i}
        className="tmg-i"
        style={style}
        href={sitePath(p.url)}
        aria-label={last ? `Show ${rest} more photos` : undefined}
        onClick={(e) => {
          e.preventDefault();
          open(photos.map((x) => ({ kind: "photo" as const, url: x.url, cap: x.alt })), i);
        }}
      >
        <img src={siteImage(p.url, 1080)} alt={p.alt || `Photo ${i + 1}`} loading="lazy" width={p.width ?? undefined} height={p.height ?? undefined} />
        {last ? <span className="tmg-more" aria-hidden="true">+{rest}</span> : null}
      </a>
    );
  };

  let box: React.ReactNode;
  if (!layout) {
    box = <div className="tmg">{shown.map((_, i) => tile(i, {}))}</div>;
  } else if (layout.kind === "cols") {
    box = (
      <div className="tmg ready" style={{ height: layout.height, width: layout.width, margin: layout.width ? "0 auto" : undefined }}>
        {layout.cols.map((c, k) => (
          <div className="tmg-c" key={k}>
            {c.map((i) => tile(i, { "--r": clamp(ratios[i] || 1, 0.5, 2) } as React.CSSProperties))}
          </div>
        ))}
      </div>
    );
  } else {
    box = (
      <div className="tmg rows ready" style={{ gap: layout.gap, width: layout.width, margin: layout.width ? "0 auto" : undefined }}>
        {layout.rows.map(({ range: [s, e], h }) => (
          <div className="tmg-r" key={s} style={{ gap: layout.gap, height: h }}>
            {shown.slice(s, e).map((_, k) => tile(s + k, { "--a": 1 / clamp(ratios[s + k] || 1, 0.5, 2) } as React.CSSProperties))}
          </div>
        ))}
      </div>
    );
  }
  return <div ref={wrap}>{box}</div>;
}
