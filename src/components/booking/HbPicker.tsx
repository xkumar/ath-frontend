"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { byIso, COUNTRIES, type Country } from "@/components/forms/Combobox";
import { Icon } from "@/icons/Icon";

const PRIORITY = ["NP", "US", "GB", "AU", "CA", "IN", "DE", "CH", "ID", "KR", "JP"];
const prio = PRIORITY.map((i) => byIso(i)).filter(Boolean) as Country[];
const rest = COUNTRIES.filter((c) => !PRIORITY.includes(c[0]));

const Flag = ({ iso }: { iso: string }) => (
  // eslint-disable-next-line @next/next/no-img-element
  <img className="hb-fl" src={iso.toLowerCase() === "np" ? "/m/flags/np.svg" : `/m/flags/${iso.toLowerCase()}.png`} alt={`Flag of ${byIso(iso)?.[1] ?? iso}`} width={24} height={18} loading="lazy" />
);
const Chev = () => (
  <Icon name="ui-chevron-down" />
);

/** Country or phone-code picker of the booking form: common countries first, then everything else. */
export function HbPicker({ kind, value, invalid, onPick }: { kind: "country" | "dial"; value: string; invalid?: boolean; onPick: (iso: string) => void }) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [act, setAct] = useState("");
  const root = useRef<HTMLDivElement>(null);
  const btn = useRef<HTMLButtonElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const listId = useId();
  const cur = byIso(value);

  const query = q.trim().toLowerCase().replace(/^\+/, "");
  const match = (c: Country) => !query || `${c[1]} ${c[2].replace("+", "")} ${c[2]}`.toLowerCase().includes(query);
  const a = useMemo(() => prio.filter(match), [query]); // eslint-disable-line react-hooks/exhaustive-deps
  const b = useMemo(() => rest.filter(match), [query]); // eslint-disable-line react-hooks/exhaustive-deps
  const flat = useMemo(() => [...a, ...b], [a, b]);
  const cursor = flat.some((c) => c[0] === act) ? act : (flat[0]?.[0] ?? ""); // the highlighted row; falls back to the first match while typing

  const openList = () => {
    setQ("");
    setAct(value || "NP");
    setOpen(true);
  };
  const closeList = (focus: boolean) => {
    setOpen(false);
    if (focus) btn.current?.focus({ preventScroll: true });
  };
  const pick = (iso: string) => {
    setOpen(false);
    onPick(iso);
    btn.current?.focus({ preventScroll: true });
  };

  useEffect(() => {
    if (!open) return;
    search.current?.focus({ preventScroll: true });
    const sel = list.current?.querySelector<HTMLElement>("li.act");
    const ul = list.current;
    if (sel && ul) ul.scrollTop = sel.offsetTop - ul.clientHeight / 2 + 16;
    // keep the list inside the visible part of the form
    const body = document.getElementById("hb-body")?.closest(".hb-box");   // the whole pop-up is what scrolls
    const r = panel.current?.getBoundingClientRect();
    const br = body?.getBoundingClientRect();
    if (r && br && body && r.bottom > br.bottom) body.scrollTop += r.bottom - br.bottom + 16;
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const ul = list.current;
    const li = ul?.querySelector<HTMLElement>("li.act");
    if (!ul || !li) return;
    if (li.offsetTop < ul.scrollTop) ul.scrollTop = li.offsetTop;
    else if (li.offsetTop + li.offsetHeight > ul.scrollTop + ul.clientHeight) ul.scrollTop = li.offsetTop + li.offsetHeight - ul.clientHeight;
  }, [cursor, open]);
  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [open]);

  const item = (c: Country) => (
    <li key={c[0]} role="option" data-v={c[0]} className={c[0] === cursor ? "act" : undefined} aria-selected={c[0] === value ? true : undefined} onClick={() => pick(c[0])}>
      <Flag iso={c[0]} />
      <span>{c[1]}</span>
      {kind === "dial" ? <em>{c[2]}</em> : null}
    </li>
  );

  return (
    <div className={`hb-cb ${kind}`} data-cb={kind} ref={root}>
      {/* eslint-disable-next-line jsx-a11y/role-supports-aria-props */}
      <button
        type="button"
        className="hb-cbb"
        ref={btn}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-label={kind === "dial" ? "Country calling code" : "Nationality"}
        aria-invalid={invalid ? "true" : undefined}
        onClick={() => (open ? closeList(false) : openList())}
        onKeyDown={(e) => {
          if (["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) {
            e.preventDefault();
            if (!open) openList();
          }
        }}
      >
        <span className="hb-cbv">
          {cur ? (
            <>
              <Flag iso={cur[0]} />
              <span>{kind === "dial" ? cur[2] : cur[1]}</span>
            </>
          ) : kind === "dial" ? (
            <span>+</span>
          ) : (
            <span className="ph">Select nationality</span>
          )}
        </span>
        <Chev />
      </button>
      <div className="hb-cbp" hidden={!open} ref={panel}>
        <div className="hb-cbs">
          <input
            type="search"
            placeholder="Search country"
            aria-label="Search country"
            autoComplete="off"
            ref={search}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => {
              const i = flat.findIndex((c) => c[0] === cursor);
              if (e.key === "ArrowDown") {
                e.preventDefault();
                setAct(flat[Math.min(flat.length - 1, i + 1)]?.[0] ?? cursor);
              } else if (e.key === "ArrowUp") {
                e.preventDefault();
                setAct(flat[Math.max(0, i - 1)]?.[0] ?? cursor);
              } else if (e.key === "Enter") {
                e.preventDefault();
                if (flat[i]) pick(flat[i][0]);
              } else if (e.key === "Escape") {
                e.preventDefault();
                e.nativeEvent.stopImmediatePropagation(); // React listens on the document itself: keeps the form open
                closeList(true);
              } else if (e.key === "Tab") setOpen(false);
            }}
          />
        </div>
        <ul role="listbox" id={listId} tabIndex={-1} ref={list}>
          {open ? (
            <>
              {a.map(item)}
              {!query && a.length ? (
                <li className="hb-cbsep" role="presentation">
                  All countries
                </li>
              ) : null}
              {b.map(item)}
              {!flat.length ? <li className="hb-cbno">No country found</li> : null}
            </>
          ) : null}
        </ul>
      </div>
    </div>
  );
}
