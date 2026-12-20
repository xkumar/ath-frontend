"use client";

import Link from "@/components/site/Link";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { TripCardView } from "@/components/home/TripCard";
import type { TripCard } from "@/lib/home";
import { Icon } from "@/icons/Icon";

type FindTrip = TripCard & { destination: string | null; activity: string | null; activities?: string[]; regions: string[]; difficulty: { name: string | null; level: number | null; note: string | null } | null; months: number[] };
type Shortcut = { label: string; destination?: string; activity?: string; days?: string; type?: string };
export type FindData = { shortcuts: Shortcut[]; trips: FindTrip[] };

type F = { dest: string[]; act: string[]; reg: string[]; type: string[]; dur: string[]; df: string[]; mo: string[]; price: number | null; q: string; sort: string };
const EMPTY: F = { dest: [], act: [], reg: [], type: [], dur: [], df: [], mo: [], price: null, q: "", sort: "rec" };
const PAGE = 12;
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const LENGTHS: [string, string][] = [["1-7", "Up to 7 days"], ["8-14", "8 to 14"], ["15-21", "15 to 21"], ["22+", "22 and more"]];
const LENGTH_TAG: Record<string, string> = { "1-7": "Up to 7 days", "8-14": "8 to 14 days", "15-21": "15 to 21 days", "22+": "22+ days" };
const LEVELS: [string, string][] = [1, 2, 3, 4, 5].map((n) => [String(n), `Level ${n}`]);
const TYPES: [string, string][] = [["group", "Group departures"], ["private", "Private trips"]];
// the address keeps the filters (?destination=Nepal&days=8-14) so a filtered list can be shared and the Back button works
const KEYS: Record<string, keyof F> = { destination: "dest", activity: "act", region: "reg", type: "type", days: "dur", difficulty: "df", month: "mo" };
const lengthOf = (d: number) => (d <= 7 ? "1-7" : d <= 14 ? "8-14" : d <= 21 ? "15-21" : "22+");
const usd = (n: number) => n.toLocaleString("en-US");

function fromUrl(search: string): F {
  const p = new URLSearchParams(search);
  const f: F = { ...EMPTY };
  for (const [k, key] of Object.entries(KEYS)) {
    const v = p.get(k);
    if (v) (f[key] as string[]) = v.split(",").filter(Boolean);
  }
  const price = Number(p.get("price"));
  f.price = price > 0 ? price : null;
  f.q = p.get("q") ?? "";
  f.sort = p.get("sort") ?? "rec";
  return f;
}
function toUrl(f: F): string {
  const p = new URLSearchParams();
  for (const [k, key] of Object.entries(KEYS)) if ((f[key] as string[]).length) p.set(k, (f[key] as string[]).join(","));
  if (f.price) p.set("price", String(f.price));
  if (f.q) p.set("q", f.q);
  if (f.sort !== "rec") p.set("sort", f.sort);
  const s = p.toString();
  return s ? `?${s}` : window.location.pathname;
}
/** Every activity the trip is on: its main one and the others it is also shown in. */
const actsOf = (t: FindTrip) => t.activities ?? (t.activity ? [t.activity] : []);
function matches(t: FindTrip, f: F): boolean {
  if (f.q && !t.title.toLowerCase().includes(f.q.toLowerCase())) return false;
  if (f.dest.length && !(t.destination && f.dest.includes(t.destination))) return false;
  if (f.act.length && !actsOf(t).some((a) => f.act.includes(a))) return false;
  if (f.reg.length && !t.regions.some((r) => f.reg.includes(r))) return false;
  if (f.type.length && !f.type.some((x) => (x === "group" ? t.type !== "private" : true))) return false;
  if (f.dur.length && !f.dur.includes(lengthOf(t.days))) return false;
  if (f.df.length && !(t.difficulty?.level && f.df.includes(String(t.difficulty.level)))) return false;
  if (f.mo.length && !f.mo.some((m) => t.months.includes(Number(m)))) return false;
  if (f.price && t.from_price && t.from_price > f.price) return false;
  return true;
}
const SORTS: Record<string, (a: FindTrip, b: FindTrip) => number> = {
  rec: () => 0,
  pa: (a, b) => (a.from_price ?? Infinity) - (b.from_price ?? Infinity),
  pd: (a, b) => (b.from_price ?? -1) - (a.from_price ?? -1),
  da: (a, b) => a.days - b.days,
  dd: (a, b) => b.days - a.days,
};

function count(trips: FindTrip[], pick: (t: FindTrip) => (string | null)[]) {
  const m = new Map<string, number>();
  for (const t of trips) for (const v of new Set(pick(t))) if (v) m.set(v, (m.get(v) ?? 0) + 1);
  return m;
}

function Group({ title, open = true, children }: { title: string; open?: boolean; children: React.ReactNode }) {
  return (
    <details className="fd-g" open={open}>
      <summary>
        {title}
        <Icon name="ui-chevron-down" />
      </summary>
      <div className="fd-gb">{children}</div>
    </details>
  );
}

export function FindTrips({ data, heading, lead }: { data: FindData; heading: string; lead: string | null }) {
  const { trips, shortcuts } = data;
  const [f, setF] = useState<F>(EMPTY);
  const [shown, setShown] = useState(PAGE);
  const [panel, setPanel] = useState(false);
  const [ready, setReady] = useState(false);
  const grid = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const tipEl = useRef<HTMLDivElement>(null);
  const [tip, setTip] = useState<{ slug: string; x: number; w: number; above: number; below: number; t: FindTrip } | null>(null);
  const [tipY, setTipY] = useState<number | null>(null);
  // the difficulty tooltip is fixed to the screen and kept inside it (a card clips anything that sticks out of it)
  const showTip = (t: FindTrip, el: HTMLElement) => {
    const r = el.getBoundingClientRect();
    const vw = document.documentElement.clientWidth;
    const w = Math.min(300, vw - 24);
    setTipY(null);
    setTip({ slug: t.slug, x: Math.max(12, Math.min(r.left + r.width / 2 - w / 2, vw - w - 12)), w, above: r.top - 8, below: r.bottom + 8, t });
  };
  // once the tooltip is drawn we know its height: below the icon when it fits, else above it, else pinned inside the screen
  useLayoutEffect(() => {
    if (!tip) return;
    const h = tipEl.current?.offsetHeight ?? 0;
    const vh = window.innerHeight;
    setTipY(tip.below + h <= vh - 12 ? tip.below : tip.above - h >= 12 ? tip.above - h : Math.max(12, vh - 12 - h));
  }, [tip]);
  useEffect(() => {
    if (!tip) return;
    const off = () => setTip(null);
    const out = (e: MouseEvent) => !(e.target as HTMLElement).closest(".fd-info") && off();
    window.addEventListener("scroll", off, { passive: true });
    window.addEventListener("resize", off);
    document.addEventListener("click", out);
    return () => {
      window.removeEventListener("scroll", off);
      window.removeEventListener("resize", off);
      document.removeEventListener("click", out);
    };
  }, [tip]);

  // read the filters from the address once, then keep the address in step
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the address is only known in the browser
    setF(fromUrl(window.location.search));
    setReady(true);
  }, []);
  useEffect(() => {
    if (ready) window.history.replaceState(null, "", toUrl(f));
  }, [f, ready]);
  useEffect(() => {
    document.body.style.overflow = panel ? "hidden" : "";
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setPanel(false);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("keydown", esc);
      document.body.style.overflow = "";
    };
  }, [panel]);

  const opts = useMemo(() => {
    const prices = trips.map((t) => t.from_price ?? 0);
    const top = Math.max(1000, Math.ceil(Math.max(...prices, 0) / 500) * 500);
    const dests = count(trips, (t) => [t.destination]);
    return {
      top,
      min: Math.min(500, Math.floor(Math.min(...prices.filter(Boolean), 500) / 100) * 100),
      dest: [...dests.entries()].sort((a, b) => b[1] - a[1]),
      act: [...count(trips, actsOf).entries()].sort((a, b) => b[1] - a[1]),
      reg: [...count(trips, (t) => t.regions).entries()].sort((a, b) => b[1] - a[1]),
    };
  }, [trips]);

  const list = useMemo(() => {
    const out = trips.filter((t) => matches(t, f));
    const cmp = SORTS[f.sort] ?? SORTS.rec;
    return f.sort === "df" ? out.sort((a, b) => (a.difficulty?.level ?? 99) - (b.difficulty?.level ?? 99)) : out.sort(cmp);
  }, [trips, f]);

  const set = (patch: Partial<F>) => {
    setF((o) => ({ ...o, ...patch }));
    setShown(PAGE);
  };
  const toggle = (key: "dest" | "act" | "reg" | "type" | "dur" | "df" | "mo", v: string) => set({ [key]: f[key].includes(v) ? f[key].filter((x) => x !== v) : [...f[key], v] });
  const clear = () => {
    setF({ ...EMPTY, sort: f.sort });
    setShown(PAGE);
  };
  const quick = (s: Shortcut) => {
    setF({ ...EMPTY, dest: s.destination ? [s.destination] : [], act: s.activity ? [s.activity] : [], dur: s.days ? [s.days] : [], type: s.type ? [s.type] : [] });
    setShown(PAGE);
    bar.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  const more = () => {
    const first = shown;
    setShown(shown + PAGE);
    requestAnimationFrame(() => grid.current?.children[first]?.querySelector<HTMLElement>("a")?.focus({ preventScroll: true }));
  };

  const tags: { key: string; v: string; label: string }[] = [
    ...(["dest", "act", "reg", "type", "dur", "df", "mo"] as const).flatMap((k) =>
      f[k].map((v) => ({ key: k, v, label: k === "type" ? (TYPES.find((x) => x[0] === v)?.[1] ?? v) : k === "dur" ? (LENGTH_TAG[v] ?? v) : k === "mo" ? `Travel in ${MONTHS[Number(v) - 1]}` : k === "df" ? `Difficulty ${v}` : v })),
    ),
    ...(f.price ? [{ key: "price", v: "", label: `Up to USD ${usd(f.price)}` }] : []),
    ...(f.q ? [{ key: "q", v: "", label: `“${f.q}”` }] : []),
  ];
  const drop = (t: { key: string; v: string }) => (t.key === "price" ? set({ price: null }) : t.key === "q" ? set({ q: "" }) : toggle(t.key as "dest", t.v));
  const n = list.length;
  const price = f.price ?? opts.top;

  const check = (key: "dest" | "act" | "reg", items: [string, number][]) =>
    items.map(([v, c]) => (
      <label className="fd-ck" key={v}>
        <input type="checkbox" checked={f[key].includes(v)} onChange={() => toggle(key, v)} />
        <span className="fd-bx" />
        <span className="fd-lb">{v}</span>
        <small>{c}</small>
      </label>
    ));
  const chips = (key: "type" | "dur" | "df" | "mo", items: [string, string][], cls = "") => (
    <div className={`fd-chips ${cls}`}>
      {items.map(([v, l]) => (
        <label className="fd-chip" key={v}>
          <input type="checkbox" checked={f[key].includes(v)} onChange={() => toggle(key, v)} />
          <span>{l}</span>
        </label>
      ))}
    </div>
  );

  return (
    <>
      <header className="fd-hero">
        <h1>{heading}</h1>
        {lead ? <p className="fd-lead">{lead}</p> : null}
        {shortcuts.length ? (
          <div className="fd-quick" role="group" aria-label="Quick filters">
            <span>Popular:</span>
            {shortcuts.map((s) => (
              <button type="button" className="fd-q" key={s.label} onClick={() => quick(s)}>
                {s.label}
              </button>
            ))}
          </div>
        ) : null}
      </header>
      <div className="fd-wrap">
        <aside className={`fd-side${panel ? " open" : ""}`} id="fd-side" aria-label="Filters">
          <form className="fd-panel" id="fd-panel" onSubmit={(e) => e.preventDefault()} aria-label="Filter trips">
            <div className="fd-ph">
              <b>Filters</b>
              <button type="button" className="fd-x" aria-label="Close filters" onClick={() => setPanel(false)}>
                <Icon name="ui-close" />
              </button>
            </div>
            <div className="fd-pb">
              {opts.dest.length ? <Group title="Destination">{check("dest", opts.dest)}</Group> : null}
              {opts.act.length ? <Group title="Activity">{check("act", opts.act)}</Group> : null}
              {opts.reg.length ? <Group title="Region">{check("reg", opts.reg)}</Group> : null}
              <Group title="Trip type">{chips("type", TYPES)}</Group>
              <Group title="Trip length">{chips("dur", LENGTHS)}</Group>
              <Group title="Price per person">
                <div className="fd-pr">
                  <output>{f.price ? `Up to USD ${usd(f.price)}` : "Any price"}</output>
                </div>
                <input type="range" id="fd-price" min={opts.min} max={opts.top} step={100} value={price} aria-label="Maximum price per person in USD" onChange={(e) => set({ price: Number(e.target.value) >= opts.top ? null : Number(e.target.value) })} />
                <div className="fd-prs">
                  <span>{`USD ${usd(opts.min)}`}</span>
                  <span>{`USD ${usd(opts.top)}+`}</span>
                </div>
              </Group>
              <Group title="Difficulty" open={false}>
                {chips("df", LEVELS)}
                <p className="fd-hint">1 is the easiest, 5 the hardest. Each trip card shows its own rating.</p>
              </Group>
              <Group title="Travel month" open={false}>
                {chips("mo", MONTHS.map((m, i) => [String(i + 1), m]), "fd-mo")}
              </Group>
            </div>
            <div className="fd-pf">
              <button type="button" className="tp-btn line" onClick={clear}>
                Clear all
              </button>
              <button type="button" className="tp-btn gold" onClick={() => { setPanel(false); bar.current?.scrollIntoView({ block: "start" }); }}>
                {`Show ${n} ${n === 1 ? "trip" : "trips"}`}
              </button>
            </div>
          </form>
        </aside>
        <div className="fd-main">
          <div className="fd-bar" ref={bar}>
            <label className="fd-search">
              <span className="sr">Search trips</span>
              <Icon name="ui-search" />
              <input type="search" placeholder="Search by trip name, e.g. Everest" autoComplete="off" value={f.q} onChange={(e) => set({ q: e.target.value })} />
            </label>
            <button type="button" className="fd-fbtn" aria-controls="fd-panel" aria-expanded={panel} onClick={() => setPanel(true)}>
              <Icon name="ui-filter" /> Filters
              {tags.length ? <b>{tags.length}</b> : null}
            </button>
            <label className="fd-sort">
              <span>Sort by</span>
              <select value={f.sort} onChange={(e) => set({ sort: e.target.value })}>
                <option value="rec">Recommended</option>
                <option value="pa">Price: low to high</option>
                <option value="pd">Price: high to low</option>
                <option value="da">Duration: shortest</option>
                <option value="dd">Duration: longest</option>
                <option value="df">Difficulty: easiest</option>
              </select>
            </label>
          </div>
          <div className="fd-state">
            <p aria-live="polite">{`${n} ${n === 1 ? "trip" : "trips"} found`}</p>
            <div className="fd-chosen">
              {tags.map((t) => (
                <button type="button" className="fd-tag" key={t.key + t.v} onClick={() => drop(t)}>
                  {t.label}
                  <Icon name="ui-close" />
                  <span className="sr"> remove filter</span>
                </button>
              ))}
            </div>
            {tags.length ? (
              <button type="button" className="fd-clear" onClick={clear}>
                Clear all
              </button>
            ) : null}
          </div>
          {n ? (
            <div className="ds-grid fd-grid" role="list" aria-label="Trips" ref={grid}>
              {list.slice(0, shown).map((t, i) => (
                <div role="listitem" key={t.slug}>
                  <TripCardView
                    t={t}
                    i={i % PAGE}
                    meta={
                      <div className="fd-meta">
                        <span>{[t.destination, t.regions[0]].filter(Boolean).join(" · ")}</span>
                        {t.difficulty ? (
                          <span className="fd-dl">
                            {t.difficulty.level ? (
                              <span className="fd-df" aria-hidden="true">
                                {[0, 1, 2, 3, 4].map((k) => (
                                  <i key={k} className={k < (t.difficulty?.level ?? 0) ? "on" : ""} />
                                ))}
                              </span>
                            ) : null}
                            {t.difficulty.name ? <em>{t.difficulty.name}</em> : null}
                            {t.difficulty.level || t.difficulty.note ? (
                              <span
                                className="fd-info"
                                role="button"
                                tabIndex={0}
                                aria-label={`About the difficulty of ${t.title}`}
                                aria-expanded={tip?.slug === t.slug}
                                onMouseEnter={(e) => showTip(t, e.currentTarget)}
                                onMouseLeave={() => setTip(null)}
                                onFocus={(e) => showTip(t, e.currentTarget)}
                                onBlur={() => setTip(null)}
                                onClick={(e) => {
                                  e.preventDefault();
                                  e.stopPropagation();
                                  showTip(t, e.currentTarget);
                                }}
                                onKeyDown={(e) => {
                                  if (e.key === "Enter" || e.key === " ") {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    showTip(t, e.currentTarget);
                                  }
                                }}
                              >
                                <Icon name="ui-info" />
                              </span>
                            ) : null}
                          </span>
                        ) : null}
                      </div>
                    }
                  />
                </div>
              ))}
            </div>
          ) : (
            <div className="fd-empty">
              <h2>No trips match these filters</h2>
              <p>Try a longer trip length, a higher price or fewer filters. You can also ask us to plan something that fits.</p>
              <div className="fd-eb">
                <button type="button" className="tp-btn gold" onClick={clear}>
                  Clear all filters
                </button>
                <Link className="tp-btn line" href="/contact-us/">
                  Plan my trip with an expert
                </Link>
              </div>
            </div>
          )}
          {n > shown ? (
            <div className="ac-more">
              <p aria-live="polite">{`Showing ${Math.min(shown, n)} of ${n} trips`}</p>
              <button type="button" className="tp-btn line" onClick={more}>
                Show more trips
              </button>
            </div>
          ) : null}
        </div>
      </div>
      {tip ? (
        <div ref={tipEl} className="fd-tip" role="tooltip" style={{ left: tip.x, top: tipY ?? tip.below, width: tip.w, visibility: tipY === null ? "hidden" : "visible" }}>
          <b>{tip.t.difficulty?.level ? `Difficulty: ${tip.t.difficulty.name ?? `Level ${tip.t.difficulty.level}`} (${tip.t.difficulty.level} of 5)` : `Difficulty: ${tip.t.difficulty?.name}`}</b>
          {tip.t.difficulty?.note ?? ""}
        </div>
      ) : null}
      {panel ? <div className="fd-scrim" onClick={() => setPanel(false)} /> : null}
    </>
  );
}
