"use client";

import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState } from "react";
import type { FormDefinition, FormField } from "@/lib/forms";
import { byIso, Combobox } from "./Combobox";
import { Icon } from "@/icons/Icon";

type Val = string | boolean | string[];
type Errors = Record<string, string>;
export type InquiryFormHandle = { start: () => void; focusFirst: () => void };

const CHECK = (
  <Icon name="ui-check" />
);
const API = () => ((window as unknown as { __API?: string }).__API ?? "").replace(/\/$/, "");
const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

type TurnstileApi = { render: (el: HTMLElement, o: Record<string, unknown>) => string; reset: (id?: string) => void };
const turnstile = () => (window as unknown as { turnstile?: TurnstileApi }).turnstile;

function loadTurnstile(cb: () => void) {
  if (turnstile()) return cb();
  const existing = document.getElementById("cf-turnstile-js");
  if (existing) {
    const t = setInterval(() => {
      if (turnstile()) {
        clearInterval(t);
        cb();
      }
    }, 150);
    return;
  }
  const s = document.createElement("script");
  s.id = "cf-turnstile-js";
  s.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
  s.async = true;
  s.onload = cb;
  document.head.appendChild(s);
}

/**
 * A form built from the definition managed in the admin (Forms). Used in the inquiry pop-up and the Private trip tab.
 * Call `start()` (through the ref) when it becomes visible: it fetches the signed timer and shows the human check.
 */
export const InquiryForm = forwardRef<InquiryFormHandle, { form: FormDefinition; idPrefix: string; tripTitle: string; tripSlug: string; header?: React.ReactNode; onClose?: () => void }>(function InquiryForm({ form, idPrefix: p, tripTitle, tripSlug, header, onClose }, ref) {
  const s = form.settings;
  const siteKey = s.turnstile_site_key ?? "";
  const root = useRef<HTMLFormElement>(null);
  const doneRef = useRef<HTMLDivElement>(null);
  const tsBox = useRef<HTMLDivElement>(null);
  const token = useRef("");
  const tsToken = useRef("");
  const tsId = useRef<string | null>(null);
  const started = useRef(false);
  const dialTouched = useRef(false);

  const blank = useCallback(() => {
    const v: Record<string, Val> = {};
    for (const f of form.fields) v[f.name] = f.type === "checkboxes" ? [] : f.type === "checkbox" ? false : "";
    return v;
  }, [form.fields]);

  const [vals, setVals] = useState<Record<string, Val>>(blank);
  const [countryIso, setCountryIso] = useState<Record<string, string>>({});
  const [dial, setDial] = useState<string>("");
  const [errors, setErrors] = useState<Errors>({});
  const [dialBad, setDialBad] = useState(false);
  const [formError, setFormError] = useState("");
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState<{ title: string; text: string; ref: string | null } | null>(null);
  const [min, setMin] = useState("");

  const defaultDial = useCallback(() => {
    dialTouched.current = false;
    const region = ((navigator.language || "").split("-")[1] || "").toUpperCase();
    setDial(byIso(region) ? region : "");
  }, []);
  useEffect(() => {
    // after hydration: today's date and the visitor's region come from the browser
    const t = setTimeout(() => {
      setMin(today());
      defaultDial();
    }, 0);
    return () => clearTimeout(t);
  }, [defaultDial]);

  const fetchToken = useCallback(() => {
    return fetch(`${API()}/api/forms/${form.slug}/session`, { headers: { Accept: "application/json" } })
      .then((r) => r.json())
      .then((j) => {
        token.current = j.token || "";
      })
      .catch(() => {
        token.current = "";
      });
  }, [form.slug]);

  const renderTurnstile = useCallback(() => {
    if (!siteKey || !tsBox.current) return;
    loadTurnstile(() => {
      const api = turnstile();
      if (!api || !tsBox.current) return;
      if (tsId.current !== null) {
        api.reset(tsId.current);
        tsToken.current = "";
        return;
      }
      tsId.current = api.render(tsBox.current, {
        sitekey: siteKey,
        appearance: "interaction-only", // the check runs unseen; the box shows only if Cloudflare needs the visitor to tick it
        callback: (t: string) => {
          tsToken.current = t;
          setFormError("");
        },
        "expired-callback": () => {
          tsToken.current = "";
        },
        "error-callback": () => {
          tsToken.current = "";
        },
      });
    });
  }, [siteKey]);

  const resetTs = () => {
    if (siteKey && tsId.current !== null) {
      turnstile()?.reset(tsId.current);
      tsToken.current = "";
    }
  };

  useImperativeHandle(
    ref,
    () => ({
      start() {
        setDone(null);
        setErrors({});
        setDialBad(false);
        setFormError("");
        fetchToken();
        renderTurnstile();
        started.current = true;
      },
      focusFirst() {
        root.current?.querySelector<HTMLElement>("input:not([type=hidden]):not(.inq-cbs):not([tabindex='-1']), select, textarea, .inq-cbb")?.focus({ preventScroll: true });
      },
    }),
    [fetchToken, renderTurnstile],
  );

  const set = (name: string, v: Val) => {
    setVals((o) => ({ ...o, [name]: v }));
    setErrors((e) => {
      if (!e[name]) return e;
      const { [name]: _gone, ...rest } = e; // eslint-disable-line @typescript-eslint/no-unused-vars
      return rest;
    });
  };

  const phoneField = form.fields.find((f) => f.type === "tel");
  const phoneValue = (f: FormField) => {
    const num = String(vals[f.name] ?? "").trim();
    const code = byIso(dial)?.[2] ?? "";
    return num ? (code ? `${code} ${num}` : num) : "";
  };

  const collect = () => {
    const data: Record<string, Val> = {};
    for (const f of form.fields) {
      const v = vals[f.name];
      if (f.type === "tel") data[f.name] = phoneValue(f);
      else if (f.type === "country") data[f.name] = byIso(countryIso[f.name])?.[1] ?? "";
      else data[f.name] = typeof v === "string" ? v.trim() : v;
    }
    return data;
  };

  const validate = (data: Record<string, Val>) => {
    const errs: Errors = {};
    let dialErr = false;
    for (const f of form.fields) {
      if (f.type === "hidden") continue;
      const raw = data[f.name];
      const v = f.type === "tel" ? String(vals[f.name] ?? "").trim() : raw;
      const empty = v === undefined || v === "" || v === false || (Array.isArray(v) && !v.length);
      if (f.required && empty) errs[f.name] = f.type === "checkbox" ? "Please tick this box to continue." : f.type === "country" ? "Please choose your country." : "This field is required.";
      else if (!empty && f.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(v))) errs[f.name] = "Enter a valid email address.";
      else if (f.type === "tel" && !empty) {
        if (!byIso(dial)) {
          errs[f.name] = "Choose the country code.";
          dialErr = true;
        } else if (!/^[0-9+().\-\s]{6,25}$/.test(String(v))) errs[f.name] = "Enter a valid phone number.";
      } else if (f.type === "date" && !empty && f.future_only && min && String(v) < min) errs[f.name] = "Choose a date from today onward.";
    }
    setErrors(errs);
    setDialBad(dialErr);
    const first = Object.keys(errs)[0];
    if (first) focusField(first, dialErr && first === phoneField?.name);
    return !first;
  };

  const focusField = (name: string, dialPicker = false) => {
    requestAnimationFrame(() => {
      const box = root.current?.querySelector(`[data-field="${name}"]`);
      const sel = dialPicker ? '[data-cb="dial"] .inq-cbb' : "input:not([type=hidden]):not(.inq-cbs), select, textarea, .inq-cbb";
      (box?.querySelector(sel) as HTMLElement | null)?.focus();
    });
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    setDialBad(false);
    setFormError("");
    if (!started.current) {
      fetchToken();
      renderTurnstile();
      started.current = true;
    }
    const data = collect();
    if (!validate(data)) return;
    if (siteKey && !tsToken.current) {
      setFormError(`Please confirm that you are not a robot, then press ${s.submit_label} again.`);
      return;
    }
    const hp = (root.current?.elements.namedItem(s.honeypot) as HTMLInputElement | null)?.value ?? "";
    const body: Record<string, unknown> = {
      data,
      context: { trip_title: tripTitle, trip_slug: tripSlug, page_url: location.href },
      _t: token.current,
      "cf-turnstile-response": tsToken.current,
      [s.honeypot]: hp,
    };
    setSending(true);
    try {
      const r = await fetch(`${API()}/api/forms/${form.slug}/submit`, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(body) });
      const j = await r.json().catch(() => ({}));
      setSending(false);
      if (r.status === 200 && j.ok) {
        setDone({ title: j.title || "Thank you", text: j.message || "", ref: j.reference || null });
        setVals(blank());
        setCountryIso({});
        defaultDial();
        requestAnimationFrame(() => doneRef.current?.focus());
        return;
      }
      if (r.status === 422 && j.errors) {
        const errs: Errors = {};
        let first = "";
        for (const k of Object.keys(j.errors)) {
          const msg: string = j.errors[k][0];
          if (k.startsWith("data.")) {
            const n = k.slice(5).split(".")[0];
            errs[n] = msg.replace(/^The data\./, "The ");
            first = first || n;
          } else setFormError(msg);
        }
        setErrors(errs);
        if (j.errors.form) fetchToken();
        resetTs();
        if (first) focusField(first);
        return;
      }
      if (r.status === 429) return setFormError("You have sent several inquiries just now. Please wait a few minutes and try again, or message us on WhatsApp.");
      setFormError("Sorry, something went wrong on our side. Please try again, or message us on WhatsApp.");
    } catch {
      setSending(false);
      setFormError("We could not reach the server. Check your connection and try again.");
    }
  };

  const err = (name: string) => (
    <em className="inq-fe" data-for={name} role="alert" hidden={!errors[name]}>
      {errors[name] ?? ""}
    </em>
  );

  const renderField = (f: FormField) => {
    if (f.type === "hidden") return null;
    const wide = f.width === "half" ? "" : " wide";
    const id = `${p}-${f.name}`;
    const lid = `${p}-l-${f.name}`;
    const bad = errors[f.name] ? "true" : undefined;
    const req = f.required ? true : undefined;
    const help = f.help ? <small className="inq-help">{f.help}</small> : null;
    const star = f.required ? <i aria-hidden="true"> *</i> : null;
    const label = (
      <span className="inq-l" id={lid}>
        {f.label}
        {star}
      </span>
    );

    if (f.type === "checkbox") {
      return (
        <span key={f.name} style={{ display: "contents" }}>
          <label className="chk wide" data-field={f.name} data-type="checkbox">
            <input type="checkbox" name={f.name} id={id} aria-required={req} aria-invalid={bad} checked={vals[f.name] === true} onChange={(e) => set(f.name, e.target.checked)} />
            <span>
              {f.label}
              {f.required ? <i aria-hidden="true"> *</i> : null}
            </span>
          </label>
          {err(f.name)}
        </span>
      );
    }
    if (f.type === "country") {
      return (
        <div key={f.name} className={`inq-f${wide}`} data-field={f.name} data-type="country">
          {label}
          <Combobox
            mode="country"
            id={id}
            labelledBy={lid}
            value={countryIso[f.name] ?? null}
            placeholder={f.placeholder || "Select your country"}
            invalid={!!bad}
            onChange={(iso) => {
              setCountryIso((o) => ({ ...o, [f.name]: iso }));
              set(f.name, byIso(iso)?.[1] ?? "");
              if (!dialTouched.current) setDial(iso); // a country suggests its phone code
            }}
          />
          {help}
          {err(f.name)}
        </div>
      );
    }
    if (f.type === "tel") {
      return (
        <div key={f.name} className={`inq-f${wide}`} data-field={f.name} data-type="tel">
          {label}
          <div className="inq-phone">
            <Combobox
              mode="dial"
              value={dial || null}
              placeholder="Code"
              ariaLabel="Country calling code"
              invalid={dialBad}
              onChange={(iso) => {
                dialTouched.current = true;
                setDial(iso);
                setDialBad(false);
                setErrors((e) => {
                  const { [f.name]: _g, ...rest } = e; // eslint-disable-line @typescript-eslint/no-unused-vars
                  return rest;
                });
              }}
            />
            <input type="tel" className="inq-pn" id={id} name={`${f.name}_local`} placeholder={f.placeholder || "Phone number"} autoComplete="tel-national" inputMode="tel" maxLength={20} aria-required={req} aria-invalid={dialBad ? undefined : bad} aria-labelledby={lid} value={String(vals[f.name] ?? "")} onChange={(e) => set(f.name, e.target.value)} />
          </div>
          {help}
          {err(f.name)}
        </div>
      );
    }
    const text = (v: string) => set(f.name, v);
    let control: React.ReactNode;
    const val = String(vals[f.name] ?? "");
    switch (f.type) {
      case "textarea":
        control = <textarea name={f.name} id={id} aria-required={req} aria-invalid={bad} placeholder={f.placeholder} rows={4} maxLength={5000} value={val} onChange={(e) => text(e.target.value)} />;
        break;
      case "select":
        control = (
          <select name={f.name} id={id} aria-required={req} aria-invalid={bad} value={val} onChange={(e) => text(e.target.value)}>
            <option value="">{f.placeholder || "Select"}</option>
            {(f.options ?? []).map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        );
        break;
      case "radio":
        control = (
          <span className="inq-opts">
            {(f.options ?? []).map((o) => (
              <span className="inq-opt" key={o.value}>
                <input type="radio" name={f.name} value={o.value} checked={val === o.value} onChange={() => text(o.value)} /> {o.label}
              </span>
            ))}
          </span>
        );
        break;
      case "checkboxes": {
        const cur = (vals[f.name] as string[]) ?? [];
        control = (
          <span className="inq-opts">
            {(f.options ?? []).map((o) => (
              <span className="inq-opt" key={o.value}>
                <input type="checkbox" name={f.name} value={o.value} checked={cur.includes(o.value)} onChange={(e) => set(f.name, e.target.checked ? [...cur, o.value] : cur.filter((x) => x !== o.value))} /> {o.label}
              </span>
            ))}
          </span>
        );
        break;
      }
      case "email":
        control = <input type="email" name={f.name} id={id} aria-required={req} aria-invalid={bad} placeholder={f.placeholder} autoComplete="email" maxLength={190} value={val} onChange={(e) => text(e.target.value)} />;
        break;
      case "number":
        control = <input type="number" name={f.name} id={id} aria-required={req} aria-invalid={bad} placeholder={f.placeholder} inputMode="decimal" value={val} onChange={(e) => text(e.target.value)} />;
        break;
      case "date":
        control = <input type="date" name={f.name} id={id} aria-required={req} aria-invalid={bad} min={f.future_only ? min || undefined : undefined} value={val} onClick={(e) => { try { e.currentTarget.showPicker(); } catch {} }} onChange={(e) => text(e.target.value)} />;
        break;
      default:
        control = <input type="text" name={f.name} id={id} aria-required={req} aria-invalid={bad} placeholder={f.placeholder} maxLength={255} autoComplete={f.name.includes("name") ? "name" : undefined} value={val} onChange={(e) => text(e.target.value)} />;
    }
    const Tag = f.type === "radio" || f.type === "checkboxes" ? "div" : "label";
    return (
      <Tag key={f.name} className={`inq-f${wide}`} data-field={f.name} data-type={f.type}>
        {label}
        {control}
        {help}
        {err(f.name)}
      </Tag>
    );
  };

  return (
    <>
      <div data-role="formwrap" hidden={!!done}>
        {header}
        <form className="tp-form" noValidate autoComplete="on" ref={root} onSubmit={submit}>
          {form.fields.map(renderField)}
          <div className="inq-hp" aria-hidden="true">
            <label>
              Leave this field empty
              <input type="text" name={s.honeypot} tabIndex={-1} autoComplete="off" />
            </label>
          </div>
          <div className="wide inq-ts" ref={tsBox} />
          <p className="wide inq-err" role="alert" hidden={!formError}>
            {formError}
          </p>
          <button className="tp-btn gold wide" type="submit" disabled={sending}>
            {sending ? "Sending…" : s.submit_label}
          </button>
        </form>
      </div>
      <div className="inq-done" hidden={!done} tabIndex={-1} ref={doneRef}>
        <span className="inq-ok">{CHECK}</span>
        <p className="inq-dt">{done?.title ?? s.success_title}</p>
        <p>{done?.text ?? s.success_message}</p>
        {done?.ref ? (
          <p className="inq-ref">
            Your reference: <b>{done.ref}</b>
          </p>
        ) : null}
        {onClose ? (
          <button className="tp-btn gold" type="button" id={`${p}-close2`} onClick={onClose}>
            Close
          </button>
        ) : null}
      </div>
    </>
  );
});
