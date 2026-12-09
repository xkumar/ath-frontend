"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { byIso } from "@/components/forms/Combobox";
import { siteImage } from "@/lib/media";
import { fmt, LEGACY_STATUS } from "@/lib/tripHtml";
import type { Trip } from "@/lib/types";
import { HbPicker } from "./HbPicker";
import { addonAmount, calc, maxAddon, tripConfig, usd, type Calc, type Config, type Promo } from "./pricing";
import { Icon } from "@/icons/Icon";

const Ctx = createContext<{ open: (departureId?: number) => void }>({ open: () => {} });
export const useBooking = () => useContext(Ctx);

const STEPS = ["Date & travelers", "Traveler info", "Add-ons", "Review & pay"];
const MNAME = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const EM = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const IC = {"check": "ui-tick", "minus": "ui-dash", "plus": "ui-plus", "lock": "ui-lock", "chevl": "ui-chevron-left", "chevr": "ui-chevron-right", "bank": "ui-bank", "chev": "ui-chevron-down", "arrow": "ui-arrow-right", "x": "ui-close"};
const Ic = ({ n }: { n: keyof typeof IC }) => <Icon name={IC[n]} />;

type Traveler = { n: string; e: string; g: string; b: string; dial: string; dialTouched: boolean; ph: string; nat: string; pp: string };
type Av = { st: string; start: string; end: string; seats: number | null; id: number; price: number | null };
type State = {
  step: number;
  pax: number;
  date: string;
  month: { y: number; m: number };
  trav: Traveler[];
  src: string;
  notes: string;
  addons: Record<string, number>;
  promo: string;
  promoOk: Promo | null;
  promoMsg: [string, string] | null;
  agree: boolean;
  accOpen: boolean;
  visited: Record<number, boolean>;
  tried: Record<number, boolean>;
  mode: "form" | "redirect";
  payErr: string;
};
type Errors = Record<string, string>;

const blankTraveler = (): Traveler => ({ n: "", e: "", g: "", b: "", dial: "US", dialTouched: false, ph: "", nat: "", pp: "" });
const isoDate = (d: Date) => d.toISOString().slice(0, 10);

function dobError(v: string): string {
  if (!v || v === "--") return "Enter the date of birth";
  if (v.split("-").some((x) => !x)) return "Choose the day, month and year";
  const d = new Date(`${v}T00:00:00Z`);
  if (isNaN(d.getTime()) || isoDate(d) !== v) return "Enter a valid date of birth";
  const now = new Date();
  const today = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
  if (d > today) return "The date of birth cannot be in the future";
  if (d < new Date(Date.UTC(today.getUTCFullYear() - 110, today.getUTCMonth(), today.getUTCDate()))) return "Enter a valid date of birth";
  return "";
}

function errorsFor(S: State, step: number): Errors {
  const e: Errors = {};
  if (step === 2) {
    S.trav.forEach((t, i) => {
      if (!/\p{L}/u.test(t.n) || t.n.trim().length < 2) e["n" + i] = t.n.trim() ? "Enter the full name as on the passport" : "Enter a full name";
      if (!EM.test(t.e.trim())) e["e" + i] = t.e.trim() ? "Enter a valid email address" : "Enter an email address";
      if (!t.g) e["g" + i] = "Choose a gender";
      const db = dobError(t.b);
      if (db) e["b" + i] = db;
      if (t.ph.replace(/\D/g, "").length < 6) e["ph" + i] = t.ph.trim() ? "Enter a valid phone number" : "Enter a phone number";
      if (!t.nat) e["nat" + i] = "Choose a nationality";
      const pp = t.pp.replace(/\s+/g, "");
      if (!/^[A-Za-z0-9]{5,20}$/.test(pp)) e["pp" + i] = pp ? "Enter a valid passport number (letters and numbers only)" : "Enter the passport number";
    });
    if (!S.src) e.src = "Tell us how you found us";
    if (!S.agree) e.agree = "Please accept the terms and conditions to continue.";
  }
  if (step === 1 && !S.date) e.date = "Choose a departure date";
  return e;
}
const stepOk = (S: State, n: number) => Object.keys(errorsFor(S, n)).length === 0;
const blocker = (S: State, n: number) => {
  for (let i = 1; i < n; i++) if (!stepOk(S, i)) return i;
  return 0;
};

const dialString = (t: Traveler) => `${byIso(t.dial)?.[2] ?? ""} ${t.ph.trim()}`.trim();
const FOCUSABLE = "button,input,select,textarea,a[href],summary";

const CARDS: [icon: string, name: string][] = [["brand-pay-visa", "Visa"], ["brand-pay-mastercard", "Mastercard"], ["brand-pay-amex", "American Express"], ["brand-pay-unionpay", "UnionPay"]];

/** The reassurance under the order summary: the payment is encrypted, and the cards that are accepted. */
function SecurePay() {
  return (
    <div className="hb-secure">
      <p>
        <Icon name="ui-lock" />
        <span>
          This is a secure and SSL encrypted payment.
          <br />
          Your card details are safe!
        </span>
      </p>
      <ul aria-label="Accepted cards">
        {CARDS.map(([icon, name]) => (
          <li key={icon}>
            <Icon name={icon} role="img" aria-hidden={false} aria-label={name} />
          </li>
        ))}
      </ul>
    </div>
  );
}

/** The HBL booking pop-up: pick a date, enter travelers, choose add-ons, then go to the bank's payment page. */
export function BookingProvider({ t, children }: { t: Trip; children: ReactNode }) {
  const cfg = useMemo(() => tripConfig(t), [t]);
  const av = useMemo(() => {
    const m: Record<string, Av> = {};
    // a date with fewer places left than the trip's minimum cannot be booked, so it shows as sold out
    for (const d of t.departures) m[d.start] = { st: d.seats_left !== null && d.seats_left < cfg.min ? "full" : (LEGACY_STATUS[d.status] ?? "open"), start: fmt(d.start), end: fmt(d.end), seats: d.seats_left, id: d.id, price: d.custom ? d.price : null };
    return m;
  }, [t.departures, cfg.min]);
  const dates = useMemo(() => Object.keys(av).sort(), [av]);

  const [S, setS] = useState<State | null>(null);
  const [isOpen, setOpen] = useState(false);
  const bodyRef = useRef<HTMLDivElement>(null);
  const xRef = useRef<HTMLButtonElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLElement | null>(null);

  const fresh = useCallback(
    (depId?: number): State => {
      const k = dates.find((d) => av[d].id === depId) ?? "";
      const a = k ? av[k] : null;
      const first = k || dates[0] || isoDate(new Date());
      const dt = new Date(`${first}T00:00:00Z`);
      return {
        step: 1,
        pax: cfg.min,
        date: a && a.st !== "full" ? k : "",
        month: { y: dt.getUTCFullYear(), m: dt.getUTCMonth() },
        trav: Array.from({ length: cfg.min }, blankTraveler),
        src: "",
        notes: "",
        addons: {},
        promo: "",
        promoOk: null,
        promoMsg: null,
        agree: false,
        accOpen: false,
        visited: { 1: true },
        tried: {},
        mode: "form",
        payErr: "",
      };
    },
    [av, dates, cfg.min],
  );

  const open = useCallback(
    (depId?: number) => {
      opener.current = document.activeElement as HTMLElement | null;
      setS(fresh(depId));
      setOpen(true);
    },
    [fresh],
  );
  const close = useCallback(() => {
    setOpen(false);
    opener.current?.focus?.({ preventScroll: true });
  }, []);

  useEffect(() => {
    document.getElementById("frame")?.classList.toggle("lock", isOpen);
    if (isOpen) xRef.current?.focus({ preventScroll: true });
  }, [isOpen]);

  // Escape closes (an open country list closes first), Tab never leaves the pop-up
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        close();
      } else if (e.key === "Tab" && root.current) {
        const f = [...root.current.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((x) => !(x as HTMLButtonElement).disabled && x.offsetParent !== null);
        if (!f.length) return;
        const i = f.indexOf(document.activeElement as HTMLElement);
        if (e.shiftKey && i <= 0) {
          e.preventDefault();
          f[f.length - 1].focus();
        } else if (!e.shiftKey && i === f.length - 1) {
          e.preventDefault();
          f[0].focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [isOpen, close]);

  const step = S?.step;
  useEffect(() => {
    bodyRef.current?.closest(".hb-box")?.scrollTo({ top: 0, behavior: "instant" });   // a new step starts at the top of the pop-up
  }, [step, S?.mode]);

  const patch = (p: Partial<State>) => setS((s) => (s ? { ...s, ...p } : s));
  const focusBad = () => setTimeout(() => root.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus(), 30);

  return (
    <Ctx.Provider value={{ open }}>
      {children}
      <div className="hb" id="hb" hidden={!isOpen} role="dialog" aria-modal="true" aria-labelledby="hb-title" ref={root}>
        {S ? <Form cfg={cfg} av={av} S={S} patch={patch} setS={setS} close={close} bodyRef={bodyRef} xRef={xRef} focusBad={focusBad} /> : null}
      </div>
    </Ctx.Provider>
  );
}

type FormProps = { cfg: Config; av: Record<string, Av>; S: State; patch: (p: Partial<State>) => void; setS: React.Dispatch<React.SetStateAction<State | null>>; close: () => void; bodyRef: React.RefObject<HTMLDivElement | null>; xRef: React.RefObject<HTMLButtonElement | null>; focusBad: () => void };

function Form({ cfg, av, S, patch, setS, close, bodyRef, xRef, focusBad }: FormProps) {
  const sel = av[S.date];
  const cap = Math.min(14, sel?.seats ?? 14);   // at most 14 travelers; a date with no seat limit allows all 14
  const c = calc(cfg, S.pax, S.addons, S.promoOk, av[S.date]?.price ?? null);

  const setTrav = (i: number, p: Partial<Traveler>) => setS((s) => (s ? { ...s, trav: s.trav.map((t, j) => (j === i ? { ...t, ...p } : t)) } : s));
  const setPax = (n: number) =>
    setS((s) => {
      if (!s) return s;
      const pax = Math.max(cfg.min, Math.min(cap, n));
      const trav = s.trav.slice(0, pax);
      while (trav.length < pax) trav.push(blankTraveler());
      const addons = { ...s.addons };
      for (const a of cfg.addons) if ((addons[a.id] || 0) > maxAddon(a)) addons[a.id] = maxAddon(a);
      return { ...s, pax, trav, addons };
    });

  const go = (n: number) => {
    if (n < 1 || n > 4 || S.mode !== "form" || n === S.step) return;
    const tried = { ...S.tried, [S.step]: true };
    if (n > S.step) {
      const bl = blocker(S, n);
      if (bl) {
        patch({ tried: { ...tried, [bl]: true }, step: bl, visited: { ...S.visited, [bl]: true } });
        focusBad();
        return;
      }
    }
    patch({ tried, step: n, visited: { ...S.visited, [n]: true } });
  };

  const pay = async () => {
    if (S.mode !== "form") return;
    if (!stepOk(S, 2)) {
      patch({ tried: { ...S.tried, 2: true }, step: 2, visited: { ...S.visited, 2: true } });
      focusBad();
      return;
    }
    patch({ payErr: "", mode: "redirect" });
    const back = (msg: string) => patch({ mode: "form", step: 4, payErr: msg });
    const body = {
      departure_id: sel?.id,
      pax: S.pax,
      promo_code: S.promoOk ? S.promoOk.code : null,
      source: S.src,
      notes: S.notes,
      terms: true,
      addons: Object.keys(S.addons).filter((id) => S.addons[id] > 0).map((id) => ({ id: +id, qty: S.addons[id] })),
      travelers: S.trav.map((t) => ({ name: t.n.trim(), email: t.e.trim(), gender: t.g, date_of_birth: t.b, phone: dialString(t), nationality: byIso(t.nat)?.[1] ?? t.nat, passport_number: t.pp.replace(/\s+/g, "") })),
    };
    try {
      const api = (window as unknown as { __API?: string }).__API ?? "";
      const r = await fetch(`${api}/api/bookings`, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(body) });
      const j = await r.json().catch(() => ({}));
      if (r.ok && j.pay_url) {
        window.location.href = j.pay_url;
        return;
      }
      const errs = j?.errors as Record<string, string[]> | undefined;
      const first = errs && Object.keys(errs).length ? errs[Object.keys(errs)[0]][0] : "";
      back(first || j?.message || "We could not start the payment. Please try again in a moment.");
    } catch {
      back("We could not reach our server. Please check your connection and try again.");
    }
  };

  const applyPromo = async () => {
    const code = S.promo.trim().toUpperCase();
    patch({ promo: code });
    if (!code) return patch({ promoOk: null, promoMsg: ["err", "Enter a promo code first."] });
    try {
      const api = (window as unknown as { __API?: string }).__API ?? "";
      const r = await fetch(`${api}/api/bookings/quote`, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify({ departure_id: sel?.id, pax: S.pax, promo_code: code }) });
      const j = await r.json();
      const pr = r.ok && j.quote?.promo;
      if (pr) {
        const promo: Promo = pr.type === "percent" ? { code: pr.code, pct: pr.value } : { code: pr.code, off: pr.value, each: !!pr.per_person };
        const saved = calc(cfg, S.pax, S.addons, promo, av[S.date]?.price ?? null).promoAmt;
        patch({ promoOk: promo, promoMsg: ["ok", `Code applied. You save ${usd(saved)}.`] });
      } else patch({ promoOk: null, promoMsg: ["err", j.errors?.promo_code?.[0] || "We could not apply that code."] });
    } catch {
      patch({ promoOk: null, promoMsg: ["err", "We could not check the code. Please try again."] });
    }
  };

  const e = S.tried[S.step] ? errorsFor(S, S.step) : {};

  const promoBox = (
    <div className="hb-promo">
      <label>
        Promo code <i>(optional)</i>
        <span className="hb-pr">
          <input
            value={S.promo}
            placeholder="Enter code"
            autoComplete="off"
            onChange={(ev) => patch({ promo: ev.target.value })}
            onKeyDown={(ev) => {
              if (ev.key === "Enter") {
                ev.preventDefault();
                applyPromo();
              }
            }}
          />
          <button type="button" onClick={applyPromo}>
            Apply
          </button>
        </span>
      </label>
      {S.promoMsg ? <p className={`hb-msg ${S.promoMsg[0]}`}>{S.promoMsg[1]}</p> : null}
    </div>
  );
  const summary = (
    <div className="hb-sc">
      <div className="hb-sh">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {cfg.img ? <img src={siteImage(cfg.img, 640)} alt={cfg.name} /> : null}
        <div>
          <b>{cfg.name}</b>
          <span>
            {sel?.start} to {sel?.end}
          </span>
        </div>
      </div>
      {promoBox}
      <ul className="hb-sl">
        <li>
          <span>
            {S.pax} traveler{S.pax > 1 ? "s" : ""} x {usd(c.unit)}
          </span>
          <span>{usd(c.base)}</span>
        </li>
        {c.disc > 0 ? (
          <li className="disc">
            <span>{c.label}</span>
            <span>-{usd(c.disc)}</span>
          </li>
        ) : null}
        {c.lines.map((l, i) => (
          <li className="ad" key={i}>
            <span>{l.t}</span>
            <span>{usd(l.amt)}</span>
          </li>
        ))}
        <li className="tot">
          <span>Trip total</span>
          <span>{usd(c.total)}</span>
        </li>
        <li>
          <span>Deposit ({Math.round(cfg.dep * 100)}%)</span>
          <span>{usd(c.deposit, true)}</span>
        </li>
        <li>
          <span>Processing fee ({Math.round(cfg.fee * 1000) / 10}%)</span>
          <span>{usd(c.fee, true)}</span>
        </li>
        <li className="due">
          <span>Pay now</span>
          <span>{usd(c.now, true)}</span>
        </li>
      </ul>
    </div>
  );
  const mob = (
    <>
      <details className="hb-sumM">
        <summary>
          Order summary<b>{usd(c.total)}</b>
          <Ic n="chev" />
        </summary>
        {summary}
        <SecurePay />
      </details>
    </>
  );

  return (
    <div className="hb-box">
      <header className="hb-head">
        <div className="hb-ht">
          <b id="hb-title">Book {cfg.name}</b>
          <span id="hb-sub">{sel ? `${sel.start} to ${sel.end} · ${cfg.days} days` : ""}</span>
        </div>
        <button className="hb-x" id="hb-x" type="button" aria-label="Close booking" ref={xRef} onClick={close}>
          <Ic n="x" />
        </button>
      </header>
      <div className="hb-main">
        <nav className="hb-steps" id="hb-steps" aria-label="Booking steps">
          {S.mode === "form"
            ? STEPS.map((label, i) => {
                const n = i + 1;
                const cur = S.step === n;
                const lk = blocker(S, n) > 0;
                let cls = "";
                if (!cur) {
                  if (lk) cls = "lock";
                  else if (n < 4 && S.visited[n] && stepOk(S, n)) cls = "done";
                  else if (n < 4 && S.visited[n] && S.tried[n] && !stepOk(S, n)) cls = "warn";
                }
                return (
                  <span key={n} style={{ display: "contents" }}>
                    {i ? <span className={`hb-sep${i < S.step ? " on" : ""}`} aria-hidden="true" /> : null}
                    <button type="button" className={`hb-st ${cls}`} aria-current={cur ? "step" : undefined} aria-disabled={lk && !cur ? true : undefined} title={lk && !cur ? "Complete the previous step first" : undefined} onClick={() => go(n)}>
                      <i>{cls === "done" ? <Ic n="check" /> : cls === "warn" ? "!" : n}</i>
                      <span>{label}</span>
                    </button>
                  </span>
                );
              })
            : null}
        </nav>
        <div className="hb-body" id="hb-body" tabIndex={-1} ref={bodyRef}>
          {S.mode === "redirect" ? (
            <div className="hb-proc">
              <div className="hb-spin" role="status" aria-label="Loading" />
              <h3>Taking you to Himalayan Bank</h3>
              <p>We are creating your booking and opening the bank&rsquo;s secure payment page. Please do not close this window.</p>
            </div>
          ) : (
            <>
              {S.step === 1 ? <Step1 cfg={cfg} av={av} S={S} c={c} e={e} cap={cap} patch={patch} setPax={setPax} mob={mob} /> : null}
              {S.step === 2 ? <Step2 S={S} e={e} setTrav={setTrav} patch={patch} mob={mob} sources={cfg.sources} /> : null}
              {S.step === 3 ? <Step3 cfg={cfg} S={S} patch={patch} mob={mob} /> : null}
              {S.step === 4 ? <Step4 cfg={cfg} av={av} S={S} c={c} go={go} mob={mob} /> : null}
            </>
          )}
        </div>
        <footer className="hb-foot" id="hb-foot">
          {S.mode === "form" ? (
            <>
              <div className="hb-ft-sum">
                <small>Pay now</small>
                <b>{usd(c.now, true)}</b>
              </div>
              {S.step > 1 ? (
                <button type="button" className="hb-back" onClick={() => go(S.step - 1)}>
                  Back
                </button>
              ) : (
                <span className="sp" />
              )}
              {S.step < 4 ? (
                <button type="button" className="hb-go" onClick={() => go(S.step + 1)}>
                  {S.step === 1 ? "Continue" : S.step === 2 ? (<span>Continue<span className="hb-more"> to add-ons</span></span>) : "Review order"}
                  <Ic n="arrow" />
                </button>
              ) : (
                <button type="button" className="hb-go" onClick={pay}>
                  <Ic n="lock" />
                  Pay<span className="hb-amt"> {usd(c.now, true)}</span>
                </button>
              )}
            </>
          ) : null}
        </footer>
      </div>
      <aside className="hb-side" id="hb-side" aria-label="Order summary">
        {summary}
        <SecurePay />
      </aside>
    </div>
  );
}

function Counter({ q, min = 0, max, big, label, onChange }: { q: number; min?: number; max: number; big?: boolean; label: string; onChange: (n: number) => void }) {
  return (
    <div className={`hb-ctr${big ? " lg" : ""}`} role="group" aria-label={label}>
      <button type="button" aria-label="Fewer" disabled={q <= min} onClick={() => onChange(q - 1)}>
        <Ic n="minus" />
      </button>
      <output aria-live="polite">{q}</output>
      <button type="button" aria-label="More" disabled={q >= max} onClick={() => onChange(q + 1)}>
        <Ic n="plus" />
      </button>
    </div>
  );
}

function Step1({ cfg, av, S, c, e, cap, patch, setPax, mob }: { cfg: Config; av: Record<string, Av>; S: State; c: Calc; e: Errors; cap: number; patch: (p: Partial<State>) => void; setPax: (n: number) => void; mob: ReactNode }) {
  const { y, m } = S.month;
  const dates = Object.keys(av).sort();
  const minM = dates.length ? +dates[0].slice(0, 4) * 12 + +dates[0].slice(5, 7) - 1 : 0;
  const maxM = dates.length ? +dates[dates.length - 1].slice(0, 4) * 12 + +dates[dates.length - 1].slice(5, 7) - 1 : 0;
  const cur = y * 12 + m;
  const first = new Date(Date.UTC(y, m, 1)).getUTCDay();
  const days = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  const sel = av[S.date];
  const rs = sel ? new Date(`${S.date}T00:00:00Z`) : null;
  const re = sel ? parseDisplay(sel.end) : null; // the last day of the chosen departure, to shade the days between
  const moveMonth = (d: number) => {
    const nm = cur + d;
    patch({ month: { y: Math.floor(nm / 12), m: nm % 12 } });
  };
  const pick = (k: string) => {
    const a = av[k];
    const pax = Math.min(S.pax, Math.min(14, a.seats ?? 14));
    patch({ date: k, pax });
    if (pax !== S.pax) setPax(pax);
  };
  return (
    <>
      <h3>Choose your date and travelers</h3>
      <p className="hb-lead">Pick an available departure, then tell us how many are travelling. {cfg.groupPricing && !sel?.price ? "The price per person drops as your group grows." : null}</p>
      {mob}
      <div className="hb-cal">
        <div className="hb-cal-h">
          <button type="button" aria-label="Previous month" disabled={cur <= minM} onClick={() => moveMonth(-1)}>
            <Ic n="chevl" />
          </button>
          <b aria-live="polite">
            {MNAME[m]} {y}
          </b>
          <button type="button" aria-label="Next month" disabled={cur >= maxM} onClick={() => moveMonth(1)}>
            <Ic n="chevr" />
          </button>
        </div>
        <div className="hb-cal-g" role="grid" aria-label={`Departure dates, ${MNAME[m]} ${y}`}>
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
            const dt = new Date(Date.UTC(y, m, d));
            const k = isoDate(dt);
            const a = av[k];
            const ok = !!a && a.st !== "full";
            const picked = S.date === k;
            const rng = !!(rs && re && dt > rs && dt <= re && !picked);
            const lab = `${MNAME[m]} ${d}, ${y}${a ? (a.st === "full" ? ", sold out" : a.st === "limited" ? ", limited availability" : ", available") : ", no departure"}`;
            return (
              <button key={k} type="button" className={`hb-d ${a ? "s-" + a.st : ""}${picked ? " sel" : ""}${rng ? " rng" : ""}`} disabled={!ok} aria-label={lab} aria-pressed={picked ? true : undefined} onClick={() => pick(k)}>
                {d}
              </button>
            );
          })}
        </div>
        <ul className="hb-leg">
          <li>Available</li>
          <li className="l-l">Limited</li>
          <li className="l-f">Sold out or no departure</li>
        </ul>
      </div>
      <p className={`hb-sel${e.date ? " bad" : ""}`}>{S.date ? `Departure ${sel.start} to ${sel.end}` : e.date || "Select a date above."}</p>
      <div className="hb-card hb-row">
        <div>
          <b>Travelers</b>
          <span>{cfg.min > 1 ? `At least ${cfg.min} travelers for this trip` : "How many people are booking"}</span>
        </div>
        <Counter q={S.pax} min={cfg.min} max={cap} big label="Number of travelers" onChange={setPax} />
      </div>
      {cfg.groupPricing && !sel?.price ? (
        <div className={`hb-acc${S.accOpen ? " open" : ""}`}>
          <button type="button" className="hb-acch" aria-expanded={S.accOpen} aria-controls="hb-accb" onClick={() => patch({ accOpen: !S.accOpen })}>
            <b>See price per person by group size</b>
            <Ic n="chev" />
          </button>
          <div className="hb-accb" id="hb-accb">
            <div>
              <table className="hb-tiers">
                <thead>
                  <tr>
                    <th scope="col">Group size</th>
                    <th scope="col">Per person</th>
                  </tr>
                </thead>
                <tbody>
                  {cfg.tiers.filter((t) => t[1] >= cfg.min).map((t, i) => {
                    const on = t === c.tier;
                    return (
                      <tr className={on ? "on" : undefined} key={i}>
                        <th scope="row">
                          {t[3] || (t[0] === t[1] ? `${t[0]} traveler` : `${t[0]} to ${t[1]} travelers`)}
                          {on ? " (your group)" : ""}
                        </th>
                        <td>{usd(t[2])}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}

/** "Dec 05, 2026" back to a date, for shading the days of the chosen departure. */
function parseDisplay(s: string): Date | null {
  const m = /^(\w{3}) (\d{2}), (\d{4})$/.exec(s.trim());
  if (!m) return null;
  const mi = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"].indexOf(m[1]);
  return mi < 0 ? null : new Date(Date.UTC(+m[3], mi, +m[2]));
}

function Field({ label, opt, error, wide, children }: { label: string; opt?: boolean; error?: string; wide?: boolean; children: ReactNode }) {
  return (
    <label className={`hb-f${wide ? " w" : ""}`}>
      <span>
        {label}
        {opt ? <i> (optional)</i> : null}
      </span>
      {children}
      {error ? <em>{error}</em> : null}
    </label>
  );
}

/** Date of birth as three drop-downs (day, month, year): quicker than paging a calendar back to 1990. The value is "YYYY-MM-DD", with empty parts while it is incomplete. */
function DobField({ value, error, first, onChange }: { value: string; error?: string; first: boolean; onChange: (v: string) => void }) {
  const [y = "", m = "", d = ""] = value ? value.split("-") : [];
  const thisYear = new Date().getFullYear();
  const set = (ny: string, nm: string, nd: string) => {
    const max = ny && nm ? new Date(Date.UTC(+ny, +nm, 0)).getUTCDate() : 31;
    if (nd && +nd > max) nd = String(max).padStart(2, "0");
    onChange(ny || nm || nd ? `${ny}-${nm}-${nd}` : "");
  };
  const bad = error ? "true" : undefined;
  return (
    <div className="hb-f" role="group" aria-label="Date of Birth">
      <span>Date of Birth</span>
      <div className="hb-dob">
        <select value={d} aria-label="Day" aria-invalid={bad} autoComplete={first ? "bday-day" : "off"} onChange={(ev) => set(y, m, ev.target.value)}>
          <option value="">Day</option>
          {Array.from({ length: 31 }, (_, i) => (
            <option key={i} value={String(i + 1).padStart(2, "0")}>
              {i + 1}
            </option>
          ))}
        </select>
        <select value={m} aria-label="Month" aria-invalid={bad} autoComplete={first ? "bday-month" : "off"} onChange={(ev) => set(y, ev.target.value, d)}>
          <option value="">Month</option>
          {MNAME.map((n, i) => (
            <option key={n} value={String(i + 1).padStart(2, "0")}>
              {n.slice(0, 3)}
            </option>
          ))}
        </select>
        <select value={y} aria-label="Year" aria-invalid={bad} autoComplete={first ? "bday-year" : "off"} onChange={(ev) => set(ev.target.value, m, d)}>
          <option value="">Year</option>
          {Array.from({ length: 111 }, (_, i) => thisYear - i).map((yr) => (
            <option key={yr} value={yr}>
              {yr}
            </option>
          ))}
        </select>
      </div>
      {error ? <em>{error}</em> : null}
    </div>
  );
}

function Step2({ S, e, setTrav, patch, mob, sources }: { sources: string[]; S: State; e: Errors; setTrav: (i: number, p: Partial<Traveler>) => void; patch: (p: Partial<State>) => void; mob: ReactNode }) {
  const bad = (k: string) => (e[k] ? "true" : undefined);
  return (
    <>
      <h3>Traveler information</h3>
      <p className="hb-lead">Enter the details of every traveler exactly as shown on their passport.</p>
      {mob}
      {S.trav.map((t, i) => (
        <section className="hb-tc" key={i}>
          <h4>
            <span className="hb-n">{i + 1}</span>Traveler Information{i === 0 ? <small> Lead traveler</small> : null}
          </h4>
          <div className="hb-g">
            <Field label="Full Name" error={e["n" + i]}>
              <input type="text" value={t.n} placeholder="Full Name" aria-invalid={bad("n" + i)} autoComplete={i === 0 ? "name" : "off"} onChange={(ev) => setTrav(i, { n: ev.target.value })} />
            </Field>
            <Field label="Email Address" error={e["e" + i]}>
              <input type="email" value={t.e} placeholder="Email Address" aria-invalid={bad("e" + i)} autoComplete={i === 0 ? "email" : "off"} onChange={(ev) => setTrav(i, { e: ev.target.value })} />
            </Field>
            <Field label="Gender" error={e["g" + i]}>
              <select value={t.g} aria-invalid={bad("g" + i)} onChange={(ev) => setTrav(i, { g: ev.target.value })}>
                <option value="">Select</option>
                {["Female", "Male", "Other", "Prefer not to say"].map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            </Field>
            <DobField value={t.b} error={e["b" + i]} first={i === 0} onChange={(v) => setTrav(i, { b: v })} />
            <div className="hb-f w">
              <span>Phone Number</span>
              <div className="hb-ph">
                <HbPicker kind="dial" value={t.dial} onPick={(iso) => setTrav(i, { dial: iso, dialTouched: true })} />
                <input type="tel" value={t.ph} placeholder="Phone Number" aria-invalid={bad("ph" + i)} autoComplete={i === 0 ? "tel-national" : "off"} inputMode="tel" aria-label="Phone Number" onChange={(ev) => setTrav(i, { ph: ev.target.value })} />
              </div>
              {e["ph" + i] ? <em>{e["ph" + i]}</em> : null}
            </div>
            <div className="hb-f">
              <span>Nationality</span>
              <HbPicker kind="country" value={t.nat} invalid={!!e["nat" + i]} onPick={(iso) => setTrav(i, { nat: iso, ...(t.dialTouched ? {} : { dial: iso }) })} />
              {e["nat" + i] ? <em>{e["nat" + i]}</em> : null}
            </div>
            <Field label="Passport Number" error={e["pp" + i]}>
              <input type="text" value={t.pp} placeholder="Passport Number" aria-invalid={bad("pp" + i)} autoComplete="off" autoCapitalize="characters" spellCheck={false} onChange={(ev) => setTrav(i, { pp: ev.target.value })} />
            </Field>
          </div>
        </section>
      ))}
      <section className="hb-tc hb-more">
        <h4>A little more about you</h4>
        <div className="hb-g">
          <Field label="How did you find Ace the Himalaya?" error={e.src} wide>
            <select value={S.src} aria-invalid={bad("src")} onChange={(ev) => patch({ src: ev.target.value })}>
              <option value="">Select</option>
              {sources.map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </Field>
          <Field label="Notes to Ace the Himalaya" opt wide>
            <textarea rows={3} value={S.notes} placeholder="Dietary needs, special requests, anything we should know" onChange={(ev) => patch({ notes: ev.target.value })} />
          </Field>
        </div>
      </section>
      <label className={`hb-chk${e.agree ? " bad" : ""}`}>
        <input type="checkbox" checked={S.agree} aria-invalid={!!e.agree} onChange={(ev) => patch({ agree: ev.target.checked })} />
        <span>
          I agree to Ace the Himalaya&rsquo;s{" "}
          <a href="/terms-and-conditions/" target="_blank" rel="noopener">
            terms and conditions
          </a>
          .
          {e.agree ? <em>{e.agree}</em> : null}
        </span>
      </label>
    </>
  );
}

function Step3({ cfg, S, patch, mob }: { cfg: Config; S: State; patch: (p: Partial<State>) => void; mob: ReactNode }) {
  return (
    <>
      <h3>Add extras to your trip</h3>
      <p className="hb-lead">All optional. Use the counters to choose how many you need.</p>
      {mob}
      {!cfg.addons.length ? <p className="hb-msg inf">There are no extras for this trip. Continue to review your booking.</p> : null}
      {cfg.addons.map((a) => {
        const q = S.addons[a.id] || 0;
        return (
          <div className={`hb-ad${q ? " on" : ""}`} key={a.id}>
            <span className="hb-adi">
              <Ic n="plus" />
            </span>
            <div className="hb-adt">
              <b>{a.name}</b>
              <p>{a.description}</p>
              <small>
                {usd(a.price)} {a.perTraveler ? "per traveler" : "per booking"}
                {q ? (
                  <>
                    {" "}
                    &middot; <em>{usd(addonAmount(a, q, S.pax))} total</em>
                  </>
                ) : null}
              </small>
            </div>
            <Counter q={q} max={maxAddon(a)} label={`${a.name} quantity`} onChange={(n) => patch({ addons: { ...S.addons, [a.id]: Math.max(0, Math.min(maxAddon(a), n)) } })} />
          </div>
        );
      })}
    </>
  );
}

function Step4({ cfg, av, S, c, go, mob }: { cfg: Config; av: Record<string, Av>; S: State; c: Calc; go: (n: number) => void; mob: ReactNode }) {
  const bad = !stepOk(S, 2);
  const names = S.trav.map((t, i) => t.n.trim() || `Traveler ${i + 1}`).join(", ");
  const sel = av[S.date];
  return (
    <>
      <h3>Review and pay</h3>
      <p className="hb-lead">Check your booking, then pay the deposit securely with Himalayan Bank.</p>
      {mob}
      <ReviewRow title="Departure" onEdit={() => go(1)}>
        <span>
          {sel?.start} to {sel?.end} &middot; {S.pax} traveler{S.pax > 1 ? "s" : ""}
        </span>
      </ReviewRow>
      <ReviewRow title="Travelers" onEdit={() => go(2)}>
        {bad ? (
          <span className="bad">Some details are missing</span>
        ) : (
          <>
            <span>{names}</span>
            <span>
              {S.trav[0].e} &middot; {dialString(S.trav[0])}
            </span>
          </>
        )}
      </ReviewRow>
      <ReviewRow title="Add-ons" onEdit={() => go(3)}>
        {c.lines.length ? c.lines.map((l, i) => <span key={i}>{l.t}</span>) : <span>None selected</span>}
      </ReviewRow>
      <ul className="hb-tb">
        <li>
          <span>Trip total</span>
          <span>{usd(c.total, true)}</span>
        </li>
        <li>
          <span>Deposit ({Math.round(cfg.dep * 100)}%)</span>
          <span>{usd(c.deposit, true)}</span>
        </li>
        <li>
          <span>Card processing fee ({Math.round(cfg.fee * 1000) / 10}%)</span>
          <span>{usd(c.fee, true)}</span>
        </li>
        <li className="tot">
          <span>Pay now</span>
          <span>{usd(c.now, true)}</span>
        </li>
      </ul>
      {S.payErr ? (
        <p className="hb-msg err" role="alert">
          {S.payErr}
        </p>
      ) : null}
      <p className="hb-bank">
        <Ic n="bank" />
        <span>Next, you pay {usd(c.now, true)} by card on Himalayan Bank&rsquo;s secure page. We never see your card details. Your trip is reserved only after the bank confirms the payment.</span>
      </p>
    </>
  );
}

function ReviewRow({ title, onEdit, children }: { title: string; onEdit: () => void; children: ReactNode }) {
  return (
    <div className="hb-rv">
      <div>
        <b>{title}</b>
        {children}
      </div>
      <button type="button" onClick={onEdit}>
        Edit
      </button>
    </div>
  );
}
