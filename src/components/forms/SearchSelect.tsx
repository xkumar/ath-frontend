"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { Icon } from "@/icons/Icon";

export type Option = { value: string; label: string };

/** A dropdown you can search by typing (same look as the country picker). Arrows and Enter pick, Escape closes. */
export function SearchSelect({ options, value, onChange, placeholder, searchPlaceholder = "Search", labelledBy, invalid, pinned }: { options: Option[]; value: string; onChange: (v: string) => void; placeholder: string; searchPlaceholder?: string; labelledBy?: string; invalid?: boolean; pinned?: Option }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const btn = useRef<HTMLButtonElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const listId = useId();

  // the pinned option (e.g. "Other") stays first and is always reachable, even when the search finds nothing
  const all = useMemo(() => (pinned ? [pinned, ...options] : options), [options, pinned]);
  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return all;
    const hits = options.filter((o) => o.label.toLowerCase().includes(q));
    return pinned ? [pinned, ...hits] : hits;
  }, [query, options, pinned, all]);
  const current = all.find((o) => o.value === value);

  const openPanel = () => {
    setQuery("");
    setActive(Math.max(0, all.findIndex((o) => o.value === value)));
    setOpen(true);
  };
  const closePanel = (refocus: boolean) => {
    setOpen(false);
    if (refocus) btn.current?.focus({ preventScroll: true });
  };
  const choose = (o: Option) => {
    onChange(o.value);
    closePanel(true);
  };

  useEffect(() => {
    if (open) search.current?.focus({ preventScroll: true });
  }, [open]);
  useEffect(() => {
    if (open) list.current?.querySelector(".on")?.scrollIntoView({ block: "nearest" });
  }, [open, active, shown]);
  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [open]);

  return (
    <div className={`inq-cb${open ? " open" : ""}`} ref={root}>
      <button
        type="button"
        className="inq-cbb"
        ref={btn}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-labelledby={labelledBy}
        aria-invalid={invalid ? "true" : undefined}
        onClick={() => (open ? closePanel(false) : openPanel())}
        onKeyDown={(e) => {
          if ((e.key === "ArrowDown" || e.key === "ArrowUp") && !open) {
            e.preventDefault();
            openPanel();
          }
        }}
      >
        <span className="inq-cbv">{current ? <span>{current.label}</span> : <span className="inq-ph">{placeholder}</span>}</span>
        <Icon name="ui-chevron-down" className="inq-chev" />
      </button>
      <div className="inq-cbp" hidden={!open}>
        <input
          className="inq-cbs"
          type="text"
          placeholder={searchPlaceholder}
          aria-label={searchPlaceholder}
          autoComplete="off"
          spellCheck={false}
          ref={search}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            // Enter picks what was searched for: the first match, not the pinned option above it
            const q = e.target.value.trim().toLowerCase();
            setActive(pinned && q && options.some((o) => o.label.toLowerCase().includes(q)) ? 1 : 0);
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
              const o = shown[active];
              if (o) choose(o);
            } else if (e.key === "Escape") {
              e.preventDefault();
              e.nativeEvent.stopImmediatePropagation();
              closePanel(true);
            } else if (e.key === "Tab") closePanel(false);
          }}
        />
        <ul role="listbox" id={listId} aria-labelledby={labelledBy} ref={list}>
          {open
            ? shown.map((o, i) => (
                <li key={o.value} role="option" className={i === active ? "on" : undefined} aria-selected={o.value === value} onClick={() => choose(o)}>
                  <span className="n">{o.label}</span>
                </li>
              ))
            : null}
        </ul>
      </div>
    </div>
  );
}
