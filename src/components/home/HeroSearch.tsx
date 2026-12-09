"use client";

import { useRouter } from "next/navigation";
import { Fragment, useEffect, useId, useMemo, useRef, useState } from "react";
import type { TripLink } from "@/lib/home";
import { Icon } from "@/icons/Icon";

const ALIAS: [RegExp, string][] = [
  [/\bebc\b/g, "everest base camp"],
  [/\babc\b/g, "annapurna base camp"],
  [/\bheli\b/g, "helicopter"],
];
const norm = (s: string) => ALIAS.reduce((v, [re, to]) => v.replace(re, to), s.toLowerCase().trim());

function Mark({ title, term }: { title: string; term: string }) {
  const i = term ? title.toLowerCase().indexOf(term) : -1;
  if (i < 0) return <>{title}</>;
  return (
    <>
      {title.slice(0, i)}
      <mark>{title.slice(i, i + term.length)}</mark>
      {title.slice(i + term.length)}
    </>
  );
}

/** The search box of the hero: suggestions while typing, arrows and Enter, and a click or Enter opens the trip. */
/** `popular` are the slugs shown before anything is typed: the trips of the Best Sellers tab of the home page. */
export function HeroSearch({ trips, popular, placeholder }: { trips: TripLink[]; popular: string[]; placeholder: string }) {
  const router = useRouter();
  const [value, setValue] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const form = useRef<HTMLFormElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const listId = useId();

  const term = norm(value);
  const rows = useMemo(() => {
    if (!term) return popular.map((slug) => trips.find((t) => t.slug === slug)).filter((t): t is TripLink => !!t);
    const words = term.split(/\s+/);
    return trips.filter((t) => words.every((w) => t.title.toLowerCase().includes(w))).slice(0, 8);
  }, [trips, popular, term]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (!form.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);
  useEffect(() => {
    if (active >= 0) listRef.current?.querySelectorAll("a")[active]?.scrollIntoView({ block: "nearest" });
  }, [active]);

  const go = (t: TripLink) => {
    setOpen(false);
    router.push(`/trip/${t.slug}/`);
  };
  const single = term && term.split(/\s+/).length === 1;

  return (
    <form
      className="hsearch"
      id="hform"
      role="search"
      autoComplete="off"
      ref={form}
      onSubmit={(e) => {
        e.preventDefault();
        const t = rows[active] ?? (term ? rows[0] : undefined);
        if (t) go(t);
        else setOpen(true);
      }}
    >
      <div className="hsbox">
        <Icon name="ui-search" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <input
          id="hq"
          type="search"
          placeholder={placeholder}
          aria-label="Search trips"
          role="combobox"
          aria-expanded={open}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={open && active >= 0 ? `hopt${active}` : undefined}
          autoComplete="off"
          value={value}
          onFocus={() => {
            setActive(-1);
            setOpen(true);
          }}
          onChange={(e) => {
            setValue(e.target.value);
            setActive(-1);
            setOpen(true);
          }}
          onKeyDown={(e) => {
            if (!open && e.key === "ArrowDown") {
              setOpen(true);
              return;
            }
            if (e.key === "ArrowDown") {
              e.preventDefault();
              setActive((a) => Math.min(rows.length - 1, a + 1));
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              setActive((a) => Math.max(-1, a - 1));
            } else if (e.key === "Escape") {
              e.nativeEvent.stopImmediatePropagation();
              setOpen(false);
            }
          }}
        />
        <button className="hgo" type="submit" aria-label="Search">
          <Icon name="ui-arrow-right" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        </button>
      </div>
      <div className="hac" id={listId} role="listbox" hidden={!open} ref={listRef} onMouseDown={(e) => e.preventDefault()}>
        {rows.length ? (
          <>
            <p className="hac-t">{term ? "Trips" : "Popular trips"}</p>
            <ul role="presentation">
              {rows.map((t, i) => (
                <li role="presentation" key={t.slug}>
                  <a href={`/trip/${t.slug}/`} role="option" id={`hopt${i}`} aria-selected={i === active} className={i === active ? "on" : undefined} onClick={(e) => { e.preventDefault(); go(t); }}>
                    <span>
                      {single ? <Mark title={t.title} term={term} /> : t.title}
                      {t.days ? (
                        <Fragment>
                          {" "}
                          <em>- {t.days} {t.days === 1 ? "Day" : "Days"}</em>
                        </Fragment>
                      ) : null}
                    </span>
                    <small>{t.destination}</small>
                  </a>
                </li>
              ))}
            </ul>
          </>
        ) : term ? (
          <div className="none">No trips match &quot;{value.trim()}&quot;. Try a place or a trek name.</div>
        ) : null}
      </div>
    </form>
  );
}
