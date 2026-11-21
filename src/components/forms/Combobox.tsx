"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import countries from "@/shell/countries.json";
import { Icon } from "@/icons/Icon";

export type Country = [string, string, string]; // ISO code, name, calling code
export const COUNTRIES = countries as Country[];
export const byIso = (iso: string | null | undefined) => (iso ? COUNTRIES.find((c) => c[0] === iso) ?? null : null);
const flag = (iso: string) => `/m/flags/${iso.toLowerCase()}.png`;

const Chev = () => (
  <Icon name="ui-chevron-down" className="inq-chev" />
);

/**
 * A flag picker: a country (shows the name) or a phone code (shows +number). Type to search, arrows and Enter to pick.
 * `invalid` marks the button for screen readers; the value lives in the parent as an ISO code.
 */
export function Combobox({ mode, value, onChange, placeholder, id, labelledBy, ariaLabel, invalid }: { mode: "country" | "dial"; value: string | null; onChange: (iso: string) => void; placeholder: string; id?: string; labelledBy?: string; ariaLabel?: string; invalid?: boolean }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const btn = useRef<HTMLButtonElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const listId = useId();

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? COUNTRIES.filter((c) => `${c[1]} ${c[2]} ${c[0]}`.toLowerCase().includes(q)) : COUNTRIES;
  }, [query]);
  const current = byIso(value);

  const openPanel = () => {
    setQuery("");
    const i = COUNTRIES.findIndex((c) => c[0] === value);
    setActive(Math.max(0, i));
    setOpen(true);
  };
  const closePanel = (refocus: boolean) => {
    setOpen(false);
    if (refocus) btn.current?.focus({ preventScroll: true });
  };
  const choose = (c: Country) => {
    onChange(c[0]);
    closePanel(true);
  };

  useEffect(() => {
    if (open) search.current?.focus({ preventScroll: true });
  }, [open]);
  useEffect(() => {
    if (open) list.current?.querySelector(".on")?.scrollIntoView({ block: "nearest" });
  }, [open, active, shown]);
  // a click anywhere else closes the list
  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [open]);

  return (
    <div className={`inq-cb${open ? " open" : ""}`} data-cb={mode} ref={root}>
      {/* eslint-disable-next-line jsx-a11y/role-supports-aria-props */}
      <button
        type="button"
        className="inq-cbb"
        id={id}
        ref={btn}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-labelledby={labelledBy}
        aria-label={labelledBy ? undefined : ariaLabel}
        aria-invalid={invalid ? "true" : undefined}
        onClick={() => (open ? closePanel(false) : openPanel())}
        onKeyDown={(e) => {
          if ((e.key === "ArrowDown" || e.key === "ArrowUp") && !open) {
            e.preventDefault();
            openPanel();
          }
        }}
      >
        <span className="inq-cbv">
          {current ? (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={flag(current[0])} alt={`Flag of ${current[1]}`} width={20} height={15} />
              <span>{mode === "dial" ? current[2] : current[1]}</span>
            </>
          ) : (
            <span className="inq-ph">{placeholder}</span>
          )}
        </span>
        <Chev />
      </button>
      <div className="inq-cbp" hidden={!open}>
        <input
          className="inq-cbs"
          type="text"
          placeholder={mode === "dial" ? "Search country or code" : "Search country"}
          aria-label={mode === "dial" ? "Search country or code" : "Search country"}
          autoComplete="off"
          spellCheck={false}
          ref={search}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setActive(0);
          }}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") {
              e.preventDefault();
              setActive((a) => Math.min(shown.length - 1, a + 1));
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              setActive((a) => Math.max(0, a - 1));
            } else if (e.key === "Enter") {
              e.preventDefault();
              const c = shown[active];
              if (c) choose(c);
            } else if (e.key === "Escape") {
              e.preventDefault();
              e.nativeEvent.stopImmediatePropagation(); // React listens on the document itself, so this keeps the pop-up open
              closePanel(true);
            } else if (e.key === "Tab") closePanel(false);
          }}
        />
        <ul role="listbox" id={listId} aria-label={mode === "dial" ? "Country calling code" : ariaLabel ?? "Country"} ref={list}>
          {open
            ? shown.map((c, i) => (
                <li key={c[0]} role="option" data-iso={c[0]} className={i === active ? "on" : undefined} aria-selected={i === active ? true : undefined} onClick={() => choose(c)}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={flag(c[0])} alt={`Flag of ${c[1]}`} width={20} height={15} loading="lazy" />
                  <span className="n">{c[1]}</span>
                  {mode === "dial" ? <span className="d">{c[2]}</span> : null}
                </li>
              ))
            : null}
        </ul>
      </div>
    </div>
  );
}
