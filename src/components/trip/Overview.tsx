"use client";

import { Fragment, useEffect, useRef, useState, type CSSProperties } from "react";
import { flushSync } from "react-dom";
import { Icon } from "@/icons/Icon";
import { FACT_ICON } from "@/icons/slots";
import { DASH, listItems, NOTE_CHARS, NOTE_ICON, num, pad, plainText, rich } from "@/lib/tripHtml";
import type { Trip } from "@/lib/types";

const html = (h: string) => ({ __html: rich(h) });

type Row = { i: number; label: string; value: string };

/** The key facts grid (country, duration, difficulty...). Some cells carry an info tooltip written in the admin. */
/** Keeps a tooltip inside the screen: shifts it sideways when it would run past either edge (matters on phones). */
function placeTip(cell: HTMLElement | null) {
  const tip = cell?.querySelector<HTMLElement>(".tp-tip");
  if (!tip) return;
  tip.style.marginLeft = "0px";
  const r = tip.getBoundingClientRect();
  const vw = document.documentElement.clientWidth || window.innerWidth;
  const m = 12;
  let dx = 0;
  if (r.right > vw - m) dx = vw - m - r.right;
  if (r.left + dx < m) dx = m - r.left;
  tip.style.marginLeft = `${Math.round(dx)}px`;
}

function Facts({ t }: { t: Trip }) {
  const [openId, setOpenId] = useState<string | null>(null);
  const tipCells = useRef<Record<string, HTMLElement | null>>({});
  const soon = (id: string) => {
    placeTip(tipCells.current[id]);
    requestAnimationFrame(() => placeTip(tipCells.current[id]));
  };
  // a click elsewhere, Escape or a resize closes or re-places the open tooltip
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (!(e.target as HTMLElement).closest(".tp-facts .f")) setOpenId(null);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpenId(null);
    const onResize = () => openId && placeTip(tipCells.current[openId]);
    document.addEventListener("click", onClick);
    document.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);
    return () => {
      document.removeEventListener("click", onClick);
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
    };
  }, [openId]);
  const f = t.facts;
  const rows: Row[] = [];
  const add = (i: number, label: string, v: string | null | undefined) => {
    if (v) rows.push({ i, label, value: v });
  };
  add(0, "Country", f.country);
  add(1, "Duration", `${f.duration_days} ${f.duration_days === 1 ? "Day" : "Days"}`);
  add(3, "Activity", f.activity);
  add(4, "Max. altitude", f.max_altitude_m ? `${num(f.max_altitude_m)} m\n${num(f.max_altitude_ft ?? 0)} ft` : null);
  add(5, "Best season", f.best_season);
  add(6, "Accommodation", f.accommodation);
  add(7, "Meals", f.meals);
  add(8, "Start / End point", f.start_place === f.end_place ? f.start_place : [f.start_place, f.end_place].filter(Boolean).join(" / "));
  const tips: Record<number, string | null | undefined> = { 6: f.accommodation_tip, 7: f.meals_tip };

  const cells = rows.map(({ i, label, value }) => {
    const tip = tips[i];
    if (!tip) {
      return (
        <div className="f" key={i}>
          <span className="fi">
            <Icon name={FACT_ICON[i]} />
          </span>
          <div>
            <div className="fk">{label}</div>
            <div className="fv">
              {value.split("\n").map((line, k) => (
                <Fragment key={k}>
                  {k ? <br /> : null}
                  {line}
                </Fragment>
              ))}
            </div>
          </div>
        </div>
      );
    }
    const id = `tip-fact-${i}`;
    const isOpen = openId === id;
    // the icon stays glued to the last word, so it never ends up alone on a new line
    const cut = value.lastIndexOf(" ");
    const head = cut > -1 ? value.slice(0, cut + 1) : "";
    const tail = cut > -1 ? value.slice(cut + 1) : value;
    return (
      <div className={`f${isOpen ? " open" : ""}`} key={i} ref={(el) => { tipCells.current[id] = el; }} onMouseEnter={() => soon(id)}>
        <span className="fi">
          <Icon name={FACT_ICON[i]} />
        </span>
        <div>
          <div className="fk">{label}</div>
          <div className="fv">
            <span className="tp-dv">
              {head ? <b>{head}</b> : null}
              <span className="tp-fnb">
                <b>{tail}</b>
                <button
                  className="tp-i"
                  type="button"
                  aria-label={`About ${label.toLowerCase()}`}
                  aria-describedby={id}
                  aria-expanded={isOpen}
                  onClick={(e) => {
                    e.stopPropagation();
                    setOpenId(isOpen ? null : id);
                    if (!isOpen) soon(id);
                  }}
                  onFocus={() => {
                    setOpenId(id);
                    soon(id);
                  }}
                  onBlur={() => setTimeout(() => setOpenId((c) => (c === id ? null : c)), 120)}
                >
                  <Icon name="ui-info" />
                </button>
              </span>
            </span>
            <span className="tp-tip" role="tooltip" id={id}>
              <b>{label}</b>
              {tip}
            </span>
          </div>
        </div>
      </div>
    );
  });

  if (f.difficulty) {
    const d = f.difficulty;
    const diff = (
      <div className={`f diff${openId === "tip-diff" ? " open" : ""}`} key="diff" ref={(el) => { tipCells.current["tip-diff"] = el; }} onMouseEnter={() => soon("tip-diff")}>
        <span className="fi">
          <Icon name={FACT_ICON[2]} />
        </span>
        <div>
          <div className="fk">Difficulty</div>
          <div className="fv">
            <span className="tp-dashes" role="img" aria-label={`Difficulty ${d.level} out of 5`}>
              {DASH.map((c, i) => (
                <i key={i} style={{ "--c": c } as CSSProperties} className={i < d.level ? "on" : undefined} />
              ))}
            </span>
            <span className="tp-dv">
              <b>{d.name}</b>
              <button
                className="tp-i"
                type="button"
                aria-label="About the difficulty of this trek"
                aria-describedby="tip-diff"
                aria-expanded={openId === "tip-diff"}
                onClick={(e) => {
                  e.stopPropagation();
                  setOpenId(openId === "tip-diff" ? null : "tip-diff");
                  if (openId !== "tip-diff") soon("tip-diff");
                }}
                onFocus={() => {
                  setOpenId("tip-diff");
                  soon("tip-diff");
                }}
                onBlur={() => setTimeout(() => setOpenId((c) => (c === "tip-diff" ? null : c)), 120)}
              >
                <Icon name="ui-info" />
              </button>
            </span>
            <span className="tp-tip" role="tooltip" id="tip-diff">
              <b>
                Difficulty: {d.name} ({d.level} of 5)
              </b>
              {d.note ?? ""}
            </span>
          </div>
        </div>
      </div>
    );
    const at = rows.findIndex((r) => r.i > 2);
    cells.splice(at < 0 ? cells.length : at, 0, diff);
  }
  return <div className="tp-facts">{cells}</div>;
}

export function Overview({ t }: { t: Trip }) {
  const items = listItems(t.highlights.html);
  const hasText = !!t.overview?.replace(/<[^>]*>|&nbsp;/g, "").trim();
  const [more, setMore] = useState(false);
  const clamp = useRef<HTMLDivElement>(null);
  const toggle = () => {
    const el = clamp.current;
    if (!el) return;
    if (!more) {
      setMore(true);
      el.style.maxHeight = `${el.scrollHeight}px`;
    } else {
      // start the closing animation from the full height
      el.style.maxHeight = `${el.scrollHeight}px`;
      void el.offsetWidth;
      flushSync(() => setMore(false));
      el.style.maxHeight = "";
    }
  };
  return (
    <section className="tp-sec" id="tp-overview" aria-labelledby="tp-ov-h">
      {t.lead ? <div className="tp-lead" dangerouslySetInnerHTML={html(t.lead)} /> : null}
      <Facts t={t} />
      {items.length ? (
        <>
          <h2>{t.highlights.title || `${t.title} highlights`}</h2>
          <ul className="tp-high">
            {items.map((x, i) => (
              <li key={i}>
                <Icon name="ui-check" />
                <span dangerouslySetInnerHTML={{ __html: rich(x) }} />
              </li>
            ))}
          </ul>
        </>
      ) : null}
      {hasText ? (
        <>
        <h2>{t.overview_title || `${t.title} overview`}</h2>
        <div
          className={`tp-clamp${more ? " open" : ""}`}
          id="tp-ovc"
          ref={clamp}
          onClick={(e) => {
            // tapping the faded text opens it, unless the tap was on a link or ended a text selection
            if (!more && !(e.target as HTMLElement).closest("a") && !String(window.getSelection())) toggle();
          }}
        >
          <div className="tp-prose" dangerouslySetInnerHTML={html(t.overview ?? "")} />
        </div>
        <button className="tp-more" id="tp-ovm" type="button" aria-expanded={more} aria-controls="tp-ovc" onClick={toggle}>
          <span>{more ? "Show less" : "Read more"}</span>
          <Icon name="ui-chevron-down" />
        </button>
        </>
      ) : null}
    </section>
  );
}

/** One note under the itinerary. Longer than 200 characters: the first 200, then "Read more". */
function Note({ n }: { n: NonNullable<Trip["itinerary_notes"]>[number] }) {
  const [open, setOpen] = useState(false);
  const text = plainText(n.html);
  const head = (
    <b>
      <Icon name={NOTE_ICON[n.icon] ?? NOTE_ICON.info} />
      {n.title}
    </b>
  );
  if (n.full || text.length <= NOTE_CHARS) {
    return (
      <div className={`tp-${n.style} tp-nb`}>
        {head}
        <div className="tp-nc" dangerouslySetInnerHTML={html(n.html)} />
      </div>
    );
  }
  const cut = text.slice(0, NOTE_CHARS);
  const part = cut.slice(0, Math.max(cut.lastIndexOf(" "), 1)).replace(/[\s,.;:]+$/, "");
  return (
    <div className={`tp-${n.style} tp-nb`}>
      {head}
      <div
        className="tp-nc"
        onClick={(e) => {
          if (!open && !(e.target as HTMLElement).closest("a") && !String(window.getSelection())) setOpen(true);
        }}
      >
        <div className="tp-npart" hidden={open}>
          <p>{part}…</p>
        </div>
        <div className="tp-nfull" hidden={!open} dangerouslySetInnerHTML={html(n.html)} />
      </div>
      <button type="button" className="tp-more tp-nm" aria-expanded={open} onClick={() => setOpen(!open)}>
        <span>{open ? "Show less" : "Read more"}</span>
        <Icon name="ui-chevron-down" />
      </button>
    </div>
  );
}

export function ShortItinerary({ t }: { t: Trip }) {
  if (!t.itinerary.length) return null;
  return (
    <section className="tp-sec" id="tp-short" aria-labelledby="tp-sh-h">
      <h2 id="tp-sh-h">Short itinerary</h2>
      <div className="tp-glance tp-flat">
        <ol>
          {t.itinerary.map((d) => (
            <li key={d.day}>
              <span>Day {pad(d.day)}</span>
              {d.summary ? <p dangerouslySetInnerHTML={{ __html: rich(d.summary).replace(/<\/?p[^>]*>/gi, "") }} /> : <p>{d.title}</p>}
            </li>
          ))}
        </ol>
      </div>
      {(t.itinerary_notes ?? []).map((n, k) => (
        <Note n={n} key={k} />
      ))}
    </section>
  );
}
