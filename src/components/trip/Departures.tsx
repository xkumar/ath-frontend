"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useBooking } from "@/components/booking/BookingModal";
import { HbCalendar } from "@/components/booking/HbCalendar";
import { useViewer } from "@/components/ui/Viewer";
import { useWeTravel } from "@/components/ui/WeTravelPopup";
import { prefersCalm } from "@/lib/scroll";
import { InquireLink } from "@/components/forms/InquireLink";
import { InlineInquiry } from "@/components/forms/InquiryModal";
import type { FormDefinition } from "@/lib/forms";
import { bookUrl, fmt, LEGACY_STATUS, MONTHS, num, rich, SHORT, splitPrivateNote, ST_LABEL } from "@/lib/tripHtml";
import type { Trip } from "@/lib/types";
import { Icon } from "@/icons/Icon";

type Dep = Trip["departures"][number];


function Status({ d }: { d: Dep }) {
  const [icon, label] = ST_LABEL[d.status] ?? ST_LABEL.available;
  return (
    <>
      <span className="sx-p">
        <Icon name={`status-${icon}`} />
        {label}
      </span>
      {d.status_text ? <span className="sx-t">{d.status_text}</span> : null}
    </>
  );
}

/** The private trip start dates ("Show dates" in the admin): pick a month, then a date, then book it with our own booking form. */
function PrivateDates({ t }: { t: Trip }) {
  const booking = useBooking();
  const deps = t.private_departures ?? [];
  const av = Object.fromEntries(deps.map((d) => [d.start, { st: d.status === "sold_out" ? "full" : (LEGACY_STATUS[d.status] ?? "open"), end: fmt(d.end) }]));
  // the calendar opens on the month of the first date
  const [month, setMonth] = useState(() => ({ y: Number(deps[0]?.start.slice(0, 4)), m: Number(deps[0]?.start.slice(5, 7)) - 1 }));
  const [date, setDate] = useState("");
  const sel = deps.find((d) => d.start === date);
  const own = t.private_price;
  const grouped = own ? own.group : t.price.group_pricing;
  const from = own ? own.from : grouped ? t.price.from : (sel?.price ?? t.price.from);
  return (
    <div className="tp-pd">
      <HbCalendar av={av} date={date} month={month} onMonth={setMonth} onPick={setDate} limitedKey={false} months={2} />
      <div className="tp-pd-s" aria-live="polite">
        {sel ? (
          <>
            <div>
              <b>
                {fmt(sel.start)} to {fmt(sel.end)}
              </b>
              {from !== null ? <span>{`${grouped ? "From " : ""}USD ${num(from)} per person`}</span> : null}
            </div>
            {from !== null ? (
              <button type="button" className="tp-bk" onClick={() => booking.open(sel.id)}>
                Book now
              </button>
            ) : (
              <InquireLink className="tp-bk">Inquire</InquireLink>
            )}
          </>
        ) : (
          <span>Select a date to book your private trip.</span>
        )}
      </div>
    </div>
  );
}

/** "Private trip" tab: the intro text, the dates that can be booked, and the request form (managed in the admin under Forms). */
function PrivatePanel({ t, form, visible }: { t: Trip; form?: FormDefinition | null; visible: boolean }) {
  const intro = "Looking to arrange a private trip for your group, tailored to your preferences? Complete the form below, and our team will get in touch with you to plan your trip.";
  const wetravel = useWeTravel();
  // a note with a paragraph that is only a link: the text and the link are the blue box with its button, the rest follows as plain text
  const split = splitPrivateNote(t.private_note);
  return (
    <div className="tp-tp" data-t="private" role="tabpanel" hidden={!visible}>
      {split ? (
        <>
          <div className="tp-pbox">
            {split.before ? <div className="tp-ptxt tp-prose" dangerouslySetInnerHTML={{ __html: rich(split.before) }} /> : null}
            <a
              className="tp-bk tp-pbtn"
              href={split.href}
              target="_blank"
              rel="nofollow noopener"
              onClick={(e) => {
                // the WeTravel checkout opens in the pop-up; any other link, and a new-tab click, keep their normal behaviour
                if (e.metaKey || e.ctrlKey || e.shiftKey || e.button || !/wetravel\.com\/checkout_embed/i.test(split.href)) return;
                e.preventDefault();
                wetravel.open(split.href);
              }}
            >
              {split.label}
            </a>
          </div>
          {split.after ? <div className="tp-ptxt tp-prose" dangerouslySetInnerHTML={{ __html: rich(split.after) }} /> : null}
        </>
      ) : t.private_note ? <div className="tp-ptxt tp-prose" dangerouslySetInnerHTML={{ __html: rich(t.private_note) }} /> : <p className="tp-ptxt">{intro}</p>}
      {t.private_departures?.length ? (
        <>
          <PrivateDates t={t} />
          {split?.after ? null : <p className="tp-ptxt">If you have any special requests or would like to tailor your trip to your preferences, please complete the form below, and our team will be happy to assist you.</p>}
        </>
      ) : null}
      {form ? (
        <InlineInquiry form={form} visible={visible} tripTitle={t.display_title} tripSlug={t.slug} />
      ) : (
        <p className="tp-ptxt">
          <InquireLink>Send us an inquiry</InquireLink>{" "}
          and we will plan your private trip with you.
        </p>
      )}
    </div>
  );
}

/** How many dates of the chosen month are shown before "Show more dates". */
const FIRST = 8;

/** "Why book ... with Nepal's leading trekking agency?" (designed in docs/mockups/trip.html): the points of the trip's "Why book" tab with a tick each, and the highlighted closing text. */
function WhyBook({ w }: { w: NonNullable<Trip["why_book"]> }) {
  return (
    <div className="tp-why" id="tp-why">
      <h3 id="tp-why-h">{w.title}</h3>
      <ul className="tp-why-g" aria-labelledby="tp-why-h">
        {w.points.map((p, i) => (
          <li key={i}>
            <Icon name="ui-tick-soft" />
            <div dangerouslySetInnerHTML={{ __html: rich(p) }} />
          </li>
        ))}
      </ul>
      {w.note ? (
        <div className="tp-why-n">
          <Icon name="ui-shield-check" />
          <div dangerouslySetInnerHTML={{ __html: rich(w.note) }} />
        </div>
      ) : null}
    </div>
  );
}

export function Departures({ t, privateForm }: { t: Trip; privateForm?: FormDefinition | null }) {
  const viewer = useViewer();
  const wetravel = useWeTravel();
  const booking = useBooking();
  const on = t.group.enabled;
  const [tab, setTab] = useState<"group" | "private">(on ? "group" : "private");
  const [month, setMonth] = useState(0);
  const [more, setMore] = useState(false);   // the rest of the month's dates (the first few are shown)
  const [rail, setRail] = useState({ fl: "0px", fr: "0px", prev: true, next: false });
  const mscroll = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const railFade = useCallback(() => {
    const ms = mscroll.current;
    if (!ms) return;
    const max = ms.scrollWidth - ms.clientWidth;
    setRail({ fl: ms.scrollLeft > 4 ? "36px" : "0px", fr: ms.scrollLeft < max - 4 ? "36px" : "0px", prev: ms.scrollLeft <= 4, next: ms.scrollLeft >= max - 4 });
  }, []);
  useEffect(() => {
    railFade();
    window.addEventListener("resize", railFade);
    return () => window.removeEventListener("resize", railFade);
  }, [railFade]);
  const pickMonth = (i: number, chip: HTMLElement) => {
    setMonth(i);
    setMore(false);
    const ms = mscroll.current;
    if (ms) ms.scrollTo({ left: Math.max(0, chip.offsetLeft - (ms.clientWidth - chip.offsetWidth) / 2), behavior: prefersCalm() ? "auto" : "smooth" });
  };
  const slide = (d: number) => {
    const ms = mscroll.current;
    if (ms) ms.scrollBy({ left: d * Math.max(240, ms.clientWidth * 0.8), behavior: prefersCalm() ? "auto" : "smooth" });
  };
  const byMonth = new Map<string, Dep[]>();
  for (const d of t.departures) byMonth.set(d.start.slice(0, 7), [...(byMonth.get(d.start.slice(0, 7)) ?? []), d]);
  const keys = [...byMonth.keys()];
  const years = [...new Set(keys.map((k) => k.slice(0, 4)))];

  const group = t.departures.length ? (
    <>
      <div className="tp-mwrap">
        <div className="tp-mrail" id="tp-mrail" style={{ "--fl": rail.fl, "--fr": rail.fr } as React.CSSProperties}>
          <div className="tp-mscroll" id="tp-mscroll" role="group" aria-label="Choose a month" ref={mscroll} onScroll={railFade}>
            {keys.map((k, i) => (
              <button type="button" className="tp-mchip" data-m={k} aria-pressed={i === month} key={k} onClick={(e) => pickMonth(i, e.currentTarget)}>
                {SHORT[Number(k.slice(5)) - 1]} {k.slice(0, 4)}
              </button>
            ))}
          </div>
        </div>
        <button className="tp-mnav prev" id="tp-mprev" type="button" aria-label="Earlier months" hidden={rail.prev} onClick={() => slide(-1)}>
          <Icon name="ui-chevron-left" />
        </button>
        <button className="tp-mnav next" id="tp-mnext" type="button" aria-label="Later months" hidden={rail.next} onClick={() => slide(1)}>
          <Icon name="ui-chevron-right" />
        </button>
      </div>
      <ul className="tp-deps" id="tp-deps" aria-label="Departure dates" ref={list}>
        {keys.flatMap((k, mi) => {
          const list = byMonth.get(k)!;
          // one month at a time, in the page itself (a long list inside a scrolling box traps the mouse wheel).
          // Only the chosen month is in the page: a trip can have hundreds of departures, and keeping all of them hidden
          // made the page 12,000 elements big (slow to build, lay out and hydrate).
          const here = mi === month;
          if (!here) return [];
          return [
            <li className="tp-dmh" id={`tp-m-${k}`} data-m={k} key={`h${k}`}>
              <b>
                {MONTHS[Number(k.slice(5)) - 1]} {k.slice(0, 4)}
              </b>
              <span>{list.length} departures</span>
            </li>,
            ...list.map((d, di) => {
              const sold = d.status === "sold_out";
              if (!(more || di < FIRST)) return null;
              return (
                <li className={`tp-dep${sold ? " is-sold" : ""}`} data-m={k} data-seats={d.seats_left ?? undefined} data-dep={d.id} key={d.id}>
                  <div className="tp-dd">
                    <b>{fmt(d.start)}</b>
                    <span>to {fmt(d.end)}</span>
                  </div>
                  <span className={`tp-st tp-sx s-${LEGACY_STATUS[d.status] ?? "open"} x-${d.status}`}>
                    <Status d={d} />
                  </span>
                  {d.price !== null ? (
                    <div className="tp-dp">
                      {d.old_price ? (
                        <s className="tp-was">
                          <i>USD</i>
                          {num(d.old_price)}
                        </s>
                      ) : null}
                      <b>
                        <i>USD</i>
                        {num(d.price)}
                      </b>
                      <small>per person</small>
                    </div>
                  ) : (
                    <div className="tp-dp" />
                  )}
                  {sold ? (
                    <span className="tp-bk" aria-disabled="true">
                      Sold out
                    </span>
                  ) : (
                    t.booking.provider === null || (t.booking.provider === "wetravel" && !t.booking.wetravel_ref) ? (
                    <InquireLink className="tp-bk">Inquire</InquireLink>
                    ) : t.booking.provider === "hbl" ? (
                    // booked through our own checkout: a button, not a link, so there is no WeTravel address to preview or open in a new tab
                    <button type="button" className="tp-bk" onClick={() => booking.open(d.id)}>
                      Book now
                    </button>
                    ) : (
                    <a
                      className="tp-bk"
                      href={bookUrl(t.booking.wetravel_ref, d.start, d.end)}
                      target="_blank"
                      rel="nofollow noopener"
                      onClick={(e) => {
                        // a new-tab click (cmd, ctrl, shift or middle button) keeps its normal behaviour
                        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
                        e.preventDefault();
                        wetravel.open(bookUrl(t.booking.wetravel_ref, d.start, d.end));
                      }}
                    >
                      Book now
                    </a>
                    )
                  )}
                </li>
              );
            }),
          ];
        })}
      </ul>
      {keys.length && !more && (byMonth.get(keys[month])?.length ?? 0) > FIRST ? (
        <button className="tp-more tp-depmore" type="button" onClick={() => setMore(true)}>
          <span>{`Show ${(byMonth.get(keys[month])?.length ?? 0) - FIRST} more dates in ${MONTHS[Number(keys[month].slice(5)) - 1]}`}</span>
          <Icon name="ui-chevron-down" />
        </button>
      ) : null}
    </>
  ) : (
    <p className="tp-ptxt">No group departures are listed right now. Contact us for private dates.</p>
  );

  return (
    <section className="tp-sec" id="tp-departures" aria-labelledby="tp-dp-h">
      <div className="tp-sh">
        <h2 id="tp-dp-h">{t.departures_title || (on ? `${t.title} departures ${years.length ? years.slice(0, 2).join(" & ") : ""}` : `${t.title} private trip`)}</h2>
      </div>
      {on ? (
        <>
          <div className="tp-seg" role="tablist" aria-label="Trip type">
            <button type="button" role="tab" aria-selected={tab === "group"} data-t="group" onClick={() => setTab("group")}>
              <Icon name="ui-group" />
              Group departures
            </button>
            <button type="button" role="tab" aria-selected={tab === "private"} data-t="private" onClick={() => setTab("private")}>
              <Icon name="ui-person" />
              Private trip
            </button>
          </div>
          <div className="tp-tp" data-t="group" role="tabpanel" hidden={tab !== "group"}>
            {t.group.note ? <div className="tp-ptxt tp-gnote" dangerouslySetInnerHTML={{ __html: rich(t.group.note) }} /> : null}
            {group}
          </div>
        </>
      ) : null}
      <PrivatePanel t={t} form={privateForm} visible={tab === "private"} />
      {t.help_video ? (
        <a
          className="tp-help"
          id="tp-helpcard"
          href={t.help_video.url}
          target="_blank"
          rel="noopener"
          aria-label={`${t.help_video.title} ${t.help_video.description}`}
          onClick={(e) => {
            const v = t.help_video;
            if (!v?.code || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return; // not a YouTube link, or a new-tab click: the link opens normally
            e.preventDefault();
            viewer.open([{ kind: "video", code: v.code, title: v.title }]);
          }}
        >
          <span className="tp-hp">
            <Icon name="ui-play" />
          </span>
          <div>
            <b>{t.help_video.title}</b>
            <span>{t.help_video.description}</span>
          </div>
        </a>
      ) : null}
      {t.why_book ? <WhyBook w={t.why_book} /> : null}
    </section>
  );
}
