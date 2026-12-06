"use client";

import Image from "next/image";
import Link from "@/components/site/Link";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type PointerEvent as RPointerEvent, type ReactNode } from "react";
import type { NavItem } from "@/lib/menus";
import { flagFor } from "@/lib/flags";
import type { Expert, Offer } from "@/lib/site";
import { Icon } from "@/icons/Icon";
import type { TripLink } from "@/lib/home";

type TabsItem = Extract<NavItem, { kind: "tabs" }>;
type ColsItem = Extract<NavItem, { kind: "cols" }>;
type TripRow = [string, string | null, string | null, boolean];

type Loc = { n: string; who: string; tel: string; meth: string; href: string; flag: string; tel_raw: string };

/** The contacts of the header come from Site settings > Ace Experts. */
const toLocs = (experts: Expert[]): Loc[] =>
  experts.map((e) => ({
    n: e.country ?? e.name,
    who: e.name,
    tel: e.phone,
    tel_raw: e.tel,
    meth: e.whatsapp_url ? "WhatsApp" : "Call",
    href: e.whatsapp_url ?? `tel:${e.tel}`,
    flag: flagFor(e.country_code),
  }));

const POPULAR = /Everest Base Camp Trek|Annapurna Base Camp|Manaslu|Annapurna Circuit|Langtang Valley Trek|Island Peak/;
const tt = (t: TripRow) => t[0].replace(/\s+/g, " ").trim() + (t[1] ? ` - ${t[1]}` : "");

const Chev = () => (
  <Icon name="ui-chevron-down" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
);
const Cross = () => (
  <Icon name="ui-close" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
);
const SearchIcon = () => (
  <Icon name="ui-search" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
);

/** An internal address goes through next/link (no full page load); anything else is a normal link. */
function A({ href, newTab, className, children, onClick }: { href: string | null | undefined; newTab?: boolean; className?: string; children: ReactNode; onClick?: () => void }) {
  const url = href || "#";
  if (/^(https?:|mailto:|tel:)/i.test(url) || newTab) {
    return (
      <a href={url} className={className} target={newTab ? "_blank" : undefined} rel={newTab ? "noopener" : undefined} onClick={onClick}>
        {children}
      </a>
    );
  }
  return (
    <Link href={url} className={className} onClick={onClick}>
      {children}
    </Link>
  );
}

function ContactIcon({ call, id, className }: { call: boolean; id?: string; className?: string }) {
  // the WhatsApp mark is the green one from the icon library (Website > Icons) and keeps its own colours
  if (!call) return <Icon id={id} name="custom-brand-whatsapp-green" className={`${className ?? ""} wlogo`.trim()} />;
  return <Icon id={id} name="ui-phone" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />;
}

/** One row of the mobile menu that opens and closes. */
function Acc({ label, meta, open, onToggle, children }: { label: string; meta?: number; open: boolean; onToggle: (btn: HTMLElement) => void; children: ReactNode }) {
  return (
    <div className="acc">
      <button type="button" aria-expanded={open} onClick={(e) => onToggle(e.currentTarget)}>
        <span>{label}</span>
        {meta ? <i>{meta}</i> : null}
        <Chev />
      </button>
      <div className={`body${open ? " open" : ""}`}>
        <div>{children}</div>
      </div>
    </div>
  );
}

function CountryAcc({ item, open, onToggle, close }: { item: TabsItem; open: boolean; onToggle: (b: HTMLElement) => void; close: () => void }) {
  const [openAct, setOpenAct] = useState<number | null>(null);
  const active = open ? openAct : null;
  const acts = item.tabs.filter((a) => a.t.length);
  return (
    <Acc
      label={item.label}
      open={open}
      onToggle={(b) => {
        setOpenAct(null); // opening or closing a country starts its activity list closed
        onToggle(b);
      }}
    >
      <div className="sub">
        {acts.map((a, i) => (
          <Acc key={a.n} label={a.n} meta={a.t.length} open={active === i} onToggle={() => setOpenAct(active === i ? null : i)}>
            <div className="sub">
              {a.t.map((t, k) => (
                <A key={k} href={t[2]} newTab={t[3]} onClick={close}>
                  <span>{tt(t)}</span>
                </A>
              ))}
            </div>
          </Acc>
        ))}
      </div>
    </Acc>
  );
}

/** Offer bar, header with the main menu and its panel, the phone menu, search and the location picker. */
/** `popular`: the trips of the Best Sellers tab, shown (five at most) before anything is typed in the search. */
export function SiteHeader({ nav, experts, email, offer, popular }: { nav: NavItem[]; experts: Expert[]; email: string | null; offer: Offer | null; popular: TripLink[] }) {
  const LOCS = useMemo(() => toLocs(experts), [experts]);
  const [offerHidden, setOfferHidden] = useState(false);
  const [countdown, setCountdown] = useState("--");
  const [offerOver, setOfferOver] = useState(false);
  const [openKey, setOpenKey] = useState<string | null>(null);
  const [tabIdx, setTabIdx] = useState<Record<string, number>>({});
  const [panelPos, setPanelPos] = useState({ top: 0, max: 600 });
  const [drawer, setDrawer] = useState(false);
  const [openTop, setOpenTop] = useState<string | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [loc, setLoc] = useState(0);
  const [pop, setPop] = useState(false);
  const [sheet, setSheet] = useState(false);
  const hdrRef = useRef<HTMLElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const popBoxRef = useRef<HTMLDivElement>(null);
  const locBtnRef = useRef<HTMLButtonElement>(null);
  const burgerRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  // every trip in the menus, once, for the search box
  const trips = useMemo(() => {
    const out: { t: TripRow; c: string; a: string }[] = [];
    for (const n of nav) {
      if (n.kind !== "tabs") continue;
      for (const a of n.tabs) for (const t of a.t) if (!out.some((x) => x.t[0] === t[0])) out.push({ t, c: n.label, a: a.n });
    }
    return out;
  }, [nav]);
  const results = useMemo(() => {
    const v = query.trim().toLowerCase();
    if (v) return trips.filter((x) => `${x.t[0]} ${x.a} ${x.c}`.toLowerCase().includes(v)).slice(0, 8);
    // nothing typed: the Best Sellers tab (the menu trips named like the old popular list if the tab is empty)
    if (popular.length) return popular.slice(0, 5).map((p) => ({ t: [p.title, p.days ? `${p.days} ${p.days === 1 ? "Day" : "Days"}` : null, `/trip/${p.slug}/`, false] as TripRow, c: p.destination, a: "" }));
    return trips.filter((x) => POPULAR.test(x.t[0])).slice(0, 5);
  }, [trips, popular, query]);

  const closePanel = useCallback(() => setOpenKey(null), []);
  const closeDrawer = useCallback(() => {
    setDrawer(false);
    setSheet(false);
  }, []);

  // saved location, closed offer bar and the offer countdown: read after the page is shown, so the server and browser HTML match first
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    try {
      const saved = LOCS.findIndex((l) => l.tel_raw === localStorage.getItem("ath-loc"));
      if (saved > 0) setLoc(saved);
      if (offer && sessionStorage.getItem("ath-offer-closed") === String(offer.id)) setOfferHidden(true);
    } catch {}
    if (!offer) return;
    const end = new Date(offer.ends_at).getTime();
    const tick = () => {
      const s = Math.max(0, Math.floor((end - Date.now()) / 1000));
      setOfferOver(s === 0);
      const p = (n: number) => String(n).padStart(2, "0");
      setCountdown(`${Math.floor(s / 86400)}d ${p(Math.floor((s % 86400) / 3600))}h ${p(Math.floor((s % 3600) / 60))}m ${p(s % 60)}s`);
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [LOCS, offer]);
  /* eslint-enable react-hooks/set-state-in-effect */

  // the header slides away as soon as the page is scrolled (CSS: html[data-hdr-away]) and comes back at the very top, except while a menu
  // or the location pop-up is open: they hang under the header, so it stays until they are closed.
  // Whether this page is scrolled is also remembered for a refresh, so the header starts hidden then (see the script in layout.tsx).
  const keepHeader = useRef(false);
  const recheckHeader = useRef<() => void>(() => {});
  useEffect(() => {
    const root = document.documentElement;
    const check = (first = false) => {
      const scrolled = window.scrollY > 8;
      const away = scrolled && !keepHeader.current;
      if (first && !away && root.hasAttribute("data-hdr-away")) return;   // at hydration the browser may not have put the page back yet: keep the hidden header (and the remembered state) until it has
      root.toggleAttribute("data-hdr-away", away);
      try {
        sessionStorage.setItem(`ath-away:${location.pathname}`, scrolled ? "1" : "0");
      } catch {}
    };
    const onScroll = () => check();
    recheckHeader.current = () => check();
    check(true);
    const settle = window.setTimeout(check, 1200);   // the page really is at the top: show the header
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.clearTimeout(settle);
      window.removeEventListener("scroll", onScroll);
      root.removeAttribute("data-hdr-away");
    };
  }, []);
  useEffect(() => {
    keepHeader.current = !!openKey || pop;
    recheckHeader.current();
  }, [openKey, pop]);

  // keep the open menu panel just under the header (before the browser paints, so it never shows for a frame at the old position)
  useLayoutEffect(() => {
    if (!openKey) return;
    const place = () => {
      const r = hdrRef.current?.getBoundingClientRect();
      if (r) setPanelPos({ top: r.bottom - 1, max: Math.max(240, window.innerHeight - r.bottom) });
    };
    place();
    window.addEventListener("scroll", place, { passive: true });
    window.addEventListener("resize", place);
    return () => {
      window.removeEventListener("scroll", place);
      window.removeEventListener("resize", place);
    };
  }, [openKey]);

  // the page behind the phone menu does not scroll while it is open
  useEffect(() => {
    document.getElementById("frame")?.classList.toggle("lock", drawer);
    if (drawer) {
      const id = setTimeout(() => document.getElementById("dclose")?.focus({ preventScroll: true }), 320);
      return () => clearTimeout(id);
    }
  }, [drawer]);

  useEffect(() => {
    if (searchOpen) searchRef.current?.focus({ preventScroll: true });
  }, [searchOpen]);

  // click outside, Escape and "/" for search
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const t = e.target as Node;
      if (openKey && !panelRef.current?.contains(t) && !navRef.current?.contains(t)) setOpenKey(null);
      if (pop && !popBoxRef.current?.contains(t) && !locBtnRef.current?.contains(t)) setPop(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (searchOpen) setSearchOpen(false);
        else if (sheet) setSheet(false);
        else if (pop) setPop(false);
        else if (openKey) {
          navRef.current?.querySelector<HTMLElement>(`[data-k="${openKey}"]`)?.focus();
          setOpenKey(null);
        } else if (drawer) {
          closeDrawer();
          burgerRef.current?.focus({ preventScroll: true });
        }
      } else if (e.key === "/" && !searchOpen && !/input|textarea/i.test((e.target as HTMLElement).tagName)) {
        e.preventDefault();
        setOpenKey(null);
        setPop(false);
        setSearchOpen(true);
      }
    };
    document.addEventListener("click", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("click", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [openKey, pop, searchOpen, sheet, drawer, closeDrawer]);

  const pickLoc = (i: number, from: "pop" | "sheet") => {
    setLoc(i);
    try {
      localStorage.setItem("ath-loc", LOCS[i].tel_raw);
    } catch {}
    setTimeout(() => (from === "pop" ? setPop(false) : setSheet(false)), 140);
  };

  // touch ripple on the phone menu rows
  const ripple = (e: RPointerEvent<HTMLElement>) => {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const el = (e.target as HTMLElement).closest<HTMLElement>(".acc>button,.lk,.sub a,.sheet .opt,.dnum,.dpick,#dclose,#sheetclose");
    if (!el || !drawerRef.current?.contains(el) || !el.animate) return;
    const sx = e.clientX;
    const sy = e.clientY;
    let started = false;
    let released = false;
    let rip: HTMLSpanElement | null = null;
    let t0 = 0;
    const fade = () => {
      if (!rip || rip.dataset.f) return;
      rip.dataset.f = "1";
      const wait = Math.max(0, 320 - (performance.now() - t0));
      const r = rip;
      setTimeout(() => {
        const a = r.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 340, easing: "linear", fill: "forwards" });
        a.onfinish = () => r.remove();
      }, wait);
    };
    const start = () => {
      if (started) return;
      started = true;
      const r = el.getBoundingClientRect();
      const x = sx - r.left;
      const y = sy - r.top;
      const d = Math.sqrt(Math.max(x, r.width - x) ** 2 + Math.max(y, r.height - y) ** 2) * 2;
      rip = document.createElement("span");
      rip.className = "ripple";
      rip.style.cssText = `width:${d}px;height:${d}px;left:${x - d / 2}px;top:${y - d / 2}px`;
      el.appendChild(rip);
      t0 = performance.now();
      rip.animate([{ transform: "scale(.12)" }, { transform: "scale(1)" }], { duration: 480, easing: "cubic-bezier(.4,0,.2,1)", fill: "forwards" });
      rip.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 90, fill: "forwards" });
      if (released) fade();
    };
    const timer = setTimeout(start, 70);
    const done = () => {
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", cancel);
    };
    const up = () => {
      done();
      released = true;
      clearTimeout(timer);
      if (!started) start();
      else fade();
    };
    const cancel = () => {
      done();
      released = true;
      clearTimeout(timer);
      if (started) fade();
    };
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", cancel);
  };

  const L: Loc | undefined = LOCS[loc];
  const call = L?.meth === "Call";
  const openItem = nav.find((n) => n.key === openKey);
  const scrollAccIntoView = (btn: HTMLElement) =>
    setTimeout(() => {
      const sc = btn.closest<HTMLElement>(".dscroll");
      if (sc) sc.scrollTo({ top: sc.scrollTop + btn.getBoundingClientRect().top - sc.getBoundingClientRect().top - 8, behavior: "smooth" });
    }, 260);

  const panel = (() => {
    if (!openItem || openItem.kind === "link") return null;
    if (openItem.kind === "cols") {
      return (
        <div className="company">
          {(openItem as ColsItem).cols.map(([title, links]) => (
            <div className="col" key={title}>
              <h3>{title}</h3>
              {links.map((x, i) => (
                <A key={i} href={x.u} newTab={x.n} onClick={closePanel}>
                  {x.t}
                </A>
              ))}
            </div>
          ))}
        </div>
      );
    }
    const item = openItem as TabsItem;
    const acts = item.tabs.filter((a) => a.t.length);
    const i = Math.min(tabIdx[item.key] ?? 0, acts.length - 1);
    const a = acts[i];
    if (!a) return null;
    return (
      <div className="mega">
        <div className="tabs" role="tablist" aria-label={`${item.label} activities`}>
          <h3>
            {item.url ? (
              <A href={item.url} className="tabs-dest" onClick={closePanel}>
                {item.label}
              </A>
            ) : (
              item.label
            )}
          </h3>
          {acts.map((x, j) => (
            <button type="button" className="tab" role="tab" aria-selected={j === i} key={x.n} onClick={() => setTabIdx({ ...tabIdx, [item.key]: j })}>
              {x.n}
            </button>
          ))}
        </div>
        <div className="trips" role="tabpanel">
          <div className="trips-head">
            <p className="trips-title">{a.n}</p>
            <A href={a.u} onClick={closePanel}>
              View all {a.t.length} trips →
            </A>
          </div>
          <ul className="tl" style={{ "--rows": Math.ceil(a.t.length / 2) } as React.CSSProperties}>
            {a.t.map((t, k) => (
              <li key={k}>
                <A href={t[2]} newTab={t[3]} onClick={closePanel}>
                  <span>{tt(t)}</span>
                </A>
              </li>
            ))}
          </ul>
        </div>
      </div>
    );
  })();

  // The phone menu holds every trip of the menus. It only changes when it is opened or used, so opening the desktop menu (or typing in the
  // search) does not draw it again: that made the menu slow to open on desktop and tablet.
  /* eslint-disable react-hooks/exhaustive-deps */
  const phoneMenu = useMemo(
    () => (
        <aside className={`drawer${drawer ? " open" : ""}`} id="drawer" ref={drawerRef} role="dialog" aria-modal="true" aria-label="Menu" onPointerDown={ripple}>
          <div className="dbar">
            <Link className="logo" href="/" onClick={closeDrawer}>
              <Image src="/ace-logo-white.svg" alt="Ace the Himalaya" width={130} height={80} unoptimized />
            </Link>
            <button className="ib" id="dclose" type="button" aria-label="Close menu" onClick={() => { closeDrawer(); burgerRef.current?.focus({ preventScroll: true }); }}>
              <Cross />
            </button>
          </div>
          <div className="dscroll">
            <label className="search">
              <SearchIcon />
              <input id="dsearch" type="search" placeholder="Search treks, tours, blog" aria-label="Search" onFocus={() => { closeDrawer(); setSearchOpen(true); }} />
            </label>
            <div id="dacc">
              {nav.map((n) =>
                n.kind === "link" ? (
                  <A key={n.key} href={n.url} className="lk" onClick={closeDrawer}>
                    {n.label}
                  </A>
                ) : n.kind === "cols" ? (
                  <Acc key={n.key} label={n.label} open={openTop === n.key} onToggle={(b) => { setOpenTop(openTop === n.key ? null : n.key); if (openTop !== n.key) scrollAccIntoView(b); }}>
                    <div className="sub">
                      {n.cols.map(([title, links]) => (
                        <div className="cgroup" key={title}>
                          <div className="cgt">{title}</div>
                          {links.map((x, i) => (
                            <A key={i} href={x.u} newTab={x.n} onClick={closeDrawer}>
                              {x.t}
                            </A>
                          ))}
                        </div>
                      ))}
                    </div>
                  </Acc>
                ) : (
                  <CountryAcc key={n.key} item={n} open={openTop === n.key} close={closeDrawer} onToggle={(b) => { setOpenTop(openTop === n.key ? null : n.key); if (openTop !== n.key) scrollAccIntoView(b); }} />
                ),
              )}
            </div>
            <Link className="lk" href="/blog/" onClick={closeDrawer}>
              Blog
            </Link>
            <Link className="lk" href="/reviews/" onClick={closeDrawer}>
              Customer Reviews
            </Link>
            <Link className="lk" href="/contact-us/" onClick={closeDrawer}>
              Contact Us
            </Link>
  {L ? (
            <section className="dloc2" aria-label="Contact and location">
              <div className="drow">
                <a className="dnum" id="dnum" href={L.href} target="_blank" rel="noopener" aria-label={`${L.meth} ${L.tel} (${L.n})`}>
                  <ContactIcon call={call} id="dicon" />
                  <span>
                    <small id="dmeth">{L.meth}</small>
                    <b id="dtel">{L.tel}</b>
                  </span>
                </a>
                <button className="dpick" id="dpick" type="button" aria-expanded={sheet} aria-controls="sheet" aria-haspopup="dialog" aria-label="Change location" onClick={() => setSheet(!sheet)}>
                  <Image id="dflag" src={L.flag} alt={`Flag of ${L.n}`} width={28} height={20} />
                  <span className="sr" id="dname">
                    {L.n}
                  </span>
                  <Chev />
                </button>
              </div>
            </section>
  ) : null}
          </div>
          {L ? (
            <>
          <div className="sheetscrim" id="sheetscrim" hidden={!sheet} onClick={() => setSheet(false)} />
          <div className={`sheet${sheet ? " open" : ""}`} id="sheet" role="dialog" aria-label="Choose your location" aria-hidden={!sheet}>
            <div className="grip" aria-hidden="true" />
            <div className="sheethead">
              <b>Choose your location</b>
              <button className="ib" id="sheetclose" type="button" aria-label="Close" onClick={() => setSheet(false)}>
                <Cross />
              </button>
            </div>
            <div className="dlist" id="dlist">
              {LOCS.map((l, i) => (
                <button type="button" className="opt" role="radio" aria-checked={i === loc} key={l.tel_raw} onClick={() => pickLoc(i, "sheet")}>
                  <Image src={l.flag} alt={`Flag of ${l.n}`} width={24} height={16} />
                  <span>
                    <b>
                        {l.n} · {l.who}
                      </b>
                    <small>
                      {l.meth} {l.tel}
                    </small>
                  </span>
                  <i />
                </button>
              ))}
            </div>
          </div>
            </>
          ) : null}
        </aside>
    ),
    [drawer, openTop, sheet, loc, nav, LOCS, closeDrawer],
  );
  /* eslint-enable react-hooks/exhaustive-deps */

  return (
    <>
      {offer && !offerOver ? (
        <div className="offer" id="offer" hidden={offerHidden}>
          <span>
            <b>{offer.text}</b>
          </span>
          <span>
            Ends in{" "}
            <span className="cd" id="cd">
              {countdown}
            </span>
          </span>
          <Link className="go" href={offer.url} style={{ color: "inherit" }}>
            See offers
          </Link>
          <button
            className="x"
            id="offerx"
            type="button"
            aria-label="Dismiss offer"
            onClick={() => {
              setOfferHidden(true);
              try {
                sessionStorage.setItem("ath-offer-closed", String(offer.id));
              } catch {}
            }}
          >
            ×
          </button>
        </div>
      ) : null}

      <header className="hdr" id="hdr" ref={hdrRef}>
        <Link className="logo" href="/" aria-label="Ace the Himalaya, home">
          <Image src="/ace-logo-white.svg" alt="Ace the Himalaya" width={130} height={80} priority unoptimized />
        </Link>
        <nav className="nav" id="nav" aria-label="Main" ref={navRef}>
          {nav.map((n) =>
            n.kind === "link" ? (
              <A key={n.key} href={n.url} className="nl">
                {n.label}
              </A>
            ) : (
              <button type="button" key={n.key} data-k={n.key} aria-expanded={openKey === n.key} aria-haspopup="true" onClick={() => { setPop(false); setOpenKey(openKey === n.key ? null : n.key); }}>
                {n.label}
                <Chev />
              </button>
            ),
          )}
        </nav>
        <div className="tools">
          <button className="ib" id="sbtn" type="button" aria-label="Search" onClick={() => { setOpenKey(null); setPop(false); setSearchOpen(true); }}>
            <SearchIcon />
          </button>
{L ? (
          <div className="contact hide-m" id="contact">
            <a className="cnum" id="cnum" href={L.href} target="_blank" rel="noopener" aria-label={`${L.meth} ${L.tel} (${L.n})`}>
              <ContactIcon call={call} id="cicon" />
              <span>
                <small id="cmeth">{L.meth}</small>
                <b id="wanum">{L.tel}</b>
              </span>
            </a>
            <button className="cpick" id="locbtn" type="button" ref={locBtnRef} aria-haspopup="true" aria-expanded={pop} aria-label={`Change location. Current location: ${L.n}`} title={`${L.n}: change location`} onClick={() => { setOpenKey(null); setPop(!pop); }}>
              <Image id="cflag" src={L.flag} alt={`Flag of ${L.n}`} width={24} height={16} />
              <span className="sr" id="loclabel">
                {L.n}
              </span>
              <Chev />
            </button>
            <div className="pop" id="pop" role="dialog" aria-label="Choose your location" hidden={!pop} ref={popBoxRef}>
              {LOCS.map((l, i) => (
                <button type="button" className="opt" role="radio" aria-checked={i === loc} key={l.tel_raw} onClick={() => pickLoc(i, "pop")}>
                  <Image src={l.flag} alt={`Flag of ${l.n}`} width={24} height={16} />
                  <span>
                    <b>
                      {l.n} · {l.who}
                    </b>
                    <small>
                      {l.meth} {l.tel}
                    </small>
                  </span>
                  <i />
                </button>
              ))}
              {email ? (
                <footer>
                  Email us any time: <a href={`mailto:${email}`}>{email}</a>
                </footer>
              ) : null}
            </div>
          </div>
) : null}
{L ? (
          <a className="ib wamob" id="wamob" href={L.href} target="_blank" rel="noopener" aria-label={`${L.meth} ${L.tel}`}>
            <ContactIcon call={call} />
          </a>
) : null}
          <button className="ib burger" id="burger" type="button" ref={burgerRef} aria-label="Open menu" aria-expanded={drawer} onClick={() => setDrawer(true)}>
            <Icon name="ui-menu" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
          </button>
        </div>
      </header>

      <div className="backdrop" id="backdrop" hidden={!openKey} />
      <div className="panel" id="panel" ref={panelRef} hidden={!openKey} style={{ top: panelPos.top, maxHeight: panelPos.max, overflow: "auto" }}>
        {panel}
      </div>

      {searchOpen ? (
        <div className="sov" onClick={(e) => e.target === e.currentTarget && setSearchOpen(false)}>
          <div className="sbox" role="dialog" aria-label="Search">
            <div className="sin">
              <SearchIcon />
              <input id="sq" ref={searchRef} type="search" placeholder="Search treks, tours, expeditions" aria-label="Search" value={query} onChange={(e) => setQuery(e.target.value)} />
              <kbd>Esc</kbd>
            </div>
            <div className="sres" id="sres">
              {results.length ? (
                results.map((x, i) => (
                  <A key={i} href={x.t[2]} newTab={x.t[3]} onClick={() => setSearchOpen(false)}>
                    <span>
                      {tt(x.t)}
                      <small>
                        {x.a ? `${x.c} · ${x.a}` : x.c}
                      </small>
                    </span>
                  </A>
                ))
              ) : (
                <div className="none">No trips match &quot;{query.trim()}&quot;.</div>
              )}
            </div>
          </div>
        </div>
      ) : null}

      {phoneMenu}
    </>
  );
}
