"use client";

import Image from "next/image";
import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { flagFor } from "@/lib/flags";
import type { ExpertData } from "@/lib/home";
import { Icon } from "@/icons/Icon";

/** "Speak to an Expert": a strip of overlapping portraits (the middle one is selected) with that expert's country and phone below. */
export function Expert({ data }: { data: ExpertData }) {
  const E = data.experts;
  const N = E.length;
  const [cur, setCur] = useState(0);
  const strip = useRef<HTMLDivElement>(null);
  const x0 = useRef<number | null>(null);
  const focusCenter = useRef(false);

  // two to each side of the selected one, each person once (with only a few experts the same face is never shown twice)
  const seen = new Set<number>();
  const slots = [-2, -1, 0, 1, 2].map((o) => ({ o, i: (((cur + o) % N) + N) % N })).filter(({ i, o }) => (seen.has(i) && o !== 0 ? false : (seen.add(i), true)));

  const show = (i: number, focus = false) => {
    focusCenter.current = focus;
    setCur(((i % N) + N) % N);
    if (focus) requestAnimationFrame(() => strip.current?.querySelector<HTMLElement>(".sx-av.c")?.focus({ preventScroll: true }));
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      show(cur + 1, true);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      show(cur - 1, true);
    }
  };
  const onUp = (e: PointerEvent) => {
    if (x0.current === null) return;
    const dx = e.clientX - x0.current;
    x0.current = null;
    if (Math.abs(dx) > 40) show(cur + (dx < 0 ? 1 : -1));
  };

  const c = E[cur];
  return (
    <section className="sx" id="sx" aria-labelledby="sx-h">
      <div className="sx-wrap">
        <div className="sx-card">
          <div className="sx-row">
            <div className="sx-col-text">
              <h2 id="sx-h">{data.heading}</h2>
              {data.text ? <p>{data.text}</p> : null}
              {data.button_label ? (
                <a className="sx-btn" href={data.button_url || "/contact-us/"} {...(/^https?:/i.test(data.button_url ?? "") ? { target: "_blank", rel: "noopener" } : {})}>
                  <Icon name="ui-calendar" />{" "}
                  {data.button_label}
                </a>
              ) : null}
            </div>
            <div className="sx-col-pro">
              <div className="sx-strip" role="group" aria-label="Choose an expert" ref={strip} onKeyDown={onKey} onPointerDown={(e) => (x0.current = e.clientX)} onPointerUp={onUp}>
                {slots.map(({ o, i }) => {
                  const d = E[i];
                  return (
                    <button
                      type="button"
                      key={i}
                      className={`sx-av${o === 0 ? " c" : ""}${Math.abs(o) === 1 ? " s1" : ""}`}
                      aria-label={`${d.name}, ${d.country ?? ""}${o === 0 ? " (selected)" : ""}`}
                      aria-pressed={o === 0}
                      onClick={() => o !== 0 && show(cur + o, true)}
                    >
                      {d.photo ? <Image src={d.photo.url} alt={d.name} width={150} height={150} /> : null}
                    </button>
                  );
                })}
              </div>
              <div className="sx-info" aria-live="polite">
                <p className="sx-who">
                  <b>{c.name}</b>
                  {c.country ? <> · {c.country}</> : null} {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={flagFor(c.country_code)} alt={c.country ? `Flag of ${c.country}` : "Flag"} width={20} height={14} />
                </p>
                <p className="sx-ct">
                  {c.whatsapp_url ? "WhatsApp:" : "Phone call:"}{" "}
                  <a href={c.whatsapp_url ?? `tel:${c.tel}`} {...(c.whatsapp_url ? { target: "_blank", rel: "noopener" } : {})}>
                    {c.phone}
                  </a>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
