"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { Icon } from "@/icons/Icon";

export const MNAME = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
export const isoDate = (d: Date) => d.toISOString().slice(0, 10);

/** What the calendar needs to know about a start date: its state ("full" cannot be picked) and the last day, as shown ("Dec 05, 2026"). */
export type CalDay = { st: string; end: string };
export type CalMonth = { y: number; m: number };

/** "Dec 05, 2026" back to a date, for shading the days of the chosen departure. */
function parseDisplay(s: string): Date | null {
  const m = /^(\w{3}) (\d{2}), (\d{4})$/.exec(s.trim());
  if (!m) return null;
  const mi = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"].indexOf(m[1]);
  return mi < 0 ? null : new Date(Date.UTC(+m[3], mi, +m[2]));
}

/** The month calendar of start dates, used by the booking pop-up and the trip page's private trip tab. `av` is keyed "YYYY-MM-DD". */
export function HbCalendar({ av, date, month, onMonth, onPick, limitedKey = true, months: wanted = 1 }: { av: Record<string, CalDay>; date: string; month: CalMonth; onMonth: (m: CalMonth) => void; onPick: (k: string) => void; limitedKey?: boolean; months?: 1 | 2 }) {
  const { y, m } = month;
  // two months side by side need room: on a phone only one month is shown
  const root = useRef<HTMLDivElement>(null);
  const [narrow, setNarrow] = useState(false);
  useLayoutEffect(() => {
    const el = root.current;
    if (!el || wanted < 2) return;
    const check = () => setNarrow(el.clientWidth < 640);
    check();
    const ro = new ResizeObserver(check);
    ro.observe(el);
    return () => ro.disconnect();
  }, [wanted]);
  const months = wanted > 1 && narrow ? 1 : wanted;
  const dates = Object.keys(av).sort();
  const minM = dates.length ? +dates[0].slice(0, 4) * 12 + +dates[0].slice(5, 7) - 1 : 0;
  const maxM = dates.length ? +dates[dates.length - 1].slice(0, 4) * 12 + +dates[dates.length - 1].slice(5, 7) - 1 : 0;
  const cur = y * 12 + m;
  // the days of one departure are shaded: the one under the pointer (or keyboard focus), else the chosen one
  const [hover, setHover] = useState("");
  const shown = av[hover] ? hover : date;
  const sel = av[shown];
  const rs = sel ? new Date(`${shown}T00:00:00Z`) : null;
  const re = sel ? parseDisplay(sel.end) : null; // its last day
  const move = (d: number) => {
    const nm = cur + d;
    onMonth({ y: Math.floor(nm / 12), m: nm % 12 });
  };
  const nav = (d: -1 | 1, extra = "") => (
    <button type="button" className={extra || undefined} aria-label={d < 0 ? "Previous month" : "Next month"} disabled={d < 0 ? cur <= minM : cur + months - 1 >= maxM} onClick={() => move(d)}>
      <Icon name={d < 0 ? "ui-chevron-left" : "ui-chevron-right"} />
    </button>
  );
  const gap = <span className="gap" aria-hidden="true" />;
  return (
    <div ref={root} className={`hb-cal${months > 1 ? " two" : ""}`}>
      {Array.from({ length: months }, (_, n) => {
        const my = Math.floor((cur + n) / 12);
        const mm = (cur + n) % 12;
        const first = new Date(Date.UTC(my, mm, 1)).getUTCDay();
        const days = new Date(Date.UTC(my, mm + 1, 0)).getUTCDate();
        return (
          <div key={n}>
            <div className="hb-cal-h">
              {n === 0 ? nav(-1) : gap}
              <b aria-live="polite">
                {MNAME[mm]} {my}
              </b>
              {/* side by side, "next" sits on the last month; stacked (phones) it sits with "previous" at the top */}
              {months === 1 ? nav(1) : n === 0 ? nav(1, "narrow") : nav(1, "wide")}
            </div>
            {/* cleared on leaving the month, not each day, so the shading does not blink in the gaps between days */}
            <div className="hb-cal-g" role="grid" aria-label={`Departure dates, ${MNAME[mm]} ${my}`} onMouseLeave={() => setHover("")}>
              {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((x) => (
                <span className="wd" aria-hidden="true" key={x}>
                  {x}
                </span>
              ))}
              {Array.from({ length: first }, (_, i) => (
                <span key={`b${i}`} />
              ))}
              {Array.from({ length: days }, (_, i) => {
                const d = i + 1;
                const dt = new Date(Date.UTC(my, mm, d));
                const k = isoDate(dt);
                const a = av[k];
                const ok = !!a && a.st !== "full";
                const picked = date === k;
                const rng = !!(rs && re && dt > rs && dt <= re && !picked);
                const hov = hover === k && !picked;
                const lab = `${MNAME[mm]} ${d}, ${my}${a ? (a.st === "full" ? ", sold out" : a.st === "limited" ? ", limited availability" : ", available") : ", no departure"}`;
                return (
                  <button key={k} type="button" className={`hb-d ${a ? "s-" + a.st : ""}${picked ? " sel" : ""}${rng ? " rng" : ""}${hov ? " hov" : ""}`} disabled={!ok} aria-label={lab} aria-pressed={picked ? true : undefined} onClick={() => onPick(k)} onMouseEnter={() => setHover(k)} onFocus={() => setHover(k)} onBlur={() => setHover("")}>
                    {d}
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}
      <ul className="hb-leg">
        <li>Available</li>
        {limitedKey ? <li className="l-l">Limited</li> : null}
        <li className="l-f">{limitedKey ? "Sold out or no departure" : "Not available"}</li>
      </ul>
    </div>
  );
}
