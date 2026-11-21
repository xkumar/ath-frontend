"use client";

import { useRef, useState } from "react";
import type { FormDefinition } from "@/lib/forms";
import type { NewsletterData } from "@/lib/home";

const api = () => ((window as unknown as { __API?: string }).__API ?? "").replace(/\/$/, "");

/** The newsletter sign-up band. The entries go to Forms > Newsletter sign-up in the admin; nothing is emailed. */
export function Newsletter({ data, form }: { data: NewsletterData; form: FormDefinition }) {
  const s = form.settings;
  const label = (name: string, fallback: string) => form.fields.find((f) => f.name === name)?.placeholder || form.fields.find((f) => f.name === name)?.label || fallback;
  const token = useRef("");
  const [vals, setVals] = useState({ name: "", email: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [line, setLine] = useState<{ text: string; kind: "err" | "ok" | "" }>({ text: "", kind: "" });
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);

  const start = () => {
    if (token.current) return;
    fetch(`${api()}/api/forms/${form.slug}/session`, { headers: { Accept: "application/json" } })
      .then((r) => r.json())
      .then((j) => (token.current = j.token || ""))
      .catch(() => {});
  };

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (vals.name.trim().length < 2) errs.name = "Enter your name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(vals.email.trim())) errs.email = "Enter a valid email address.";
    setErrors(errs);
    if (Object.keys(errs).length) {
      setLine({ text: Object.values(errs)[0], kind: "err" });
      e.currentTarget.querySelector<HTMLInputElement>(`[name=${Object.keys(errs)[0]}]`)?.focus();
      return;
    }
    if (!token.current) start();
    const hp = (e.currentTarget.elements.namedItem(s.honeypot) as HTMLInputElement | null)?.value ?? "";
    setSending(true);
    setLine({ text: "", kind: "" });
    try {
      const r = await fetch(`${api()}/api/forms/${form.slug}/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ data: { name: vals.name.trim(), email: vals.email.trim() }, context: { page_url: location.href }, _t: token.current, [s.honeypot]: hp }),
      });
      const j = await r.json().catch(() => ({}));
      if (r.status === 200 && j.ok) {
        setDone(true);
        setLine({ text: j.message || s.success_message, kind: "ok" });
        return;
      }
      token.current = ""; // the signed timer is single use: ask for a new one
      start();
      if (r.status === 422 && j.errors) {
        const next: Record<string, string> = {};
        let first = "";
        for (const k of Object.keys(j.errors)) {
          const msg: string = j.errors[k][0];
          if (k.startsWith("data.")) next[k.slice(5).split(".")[0]] = msg.replace(/^The data\./, "The ");
          first = first || msg;
        }
        setErrors(next);
        setLine({ text: first, kind: "err" });
      } else if (r.status === 429) setLine({ text: "Too many sign-ups just now. Please try again in a few minutes.", kind: "err" });
      else setLine({ text: "Sorry, something went wrong on our side. Please try again.", kind: "err" });
    } catch {
      setLine({ text: "We could not reach the server. Check your connection and try again.", kind: "err" });
    } finally {
      setSending(false);
    }
  };

  return (
    <section className="nl" aria-labelledby="nl-h">
      <div className="nl-wrap">
        <div className="nl-text">
          <h2 id="nl-h">{data.heading}</h2>
          {data.text ? <p>{data.text}</p> : null}
        </div>
        {done ? (
          <div className="nl-form">
            <p className="nl-note ok" role="status">
              {line.text}
            </p>
          </div>
        ) : (
          <form className="nl-form" id="nl-form" noValidate onSubmit={submit} onFocus={start}>
            <label className="nl-f">
              <span className="sr">{label("name", "Name")}</span>
              <input type="text" name="name" placeholder={label("name", "Name")} autoComplete="name" required aria-invalid={errors.name ? "true" : undefined} value={vals.name} onChange={(e) => setVals({ ...vals, name: e.target.value })} />
            </label>
            <label className="nl-f">
              <span className="sr">{label("email", "Email")}</span>
              <input type="email" name="email" placeholder={label("email", "Email")} autoComplete="email" required aria-invalid={errors.email ? "true" : undefined} value={vals.email} onChange={(e) => setVals({ ...vals, email: e.target.value })} />
            </label>
            <div className="inq-hp" aria-hidden="true">
              <label>
                Leave this field empty
                <input type="text" name={s.honeypot} tabIndex={-1} autoComplete="off" />
              </label>
            </div>
            <button className="nl-btn" type="submit" disabled={sending}>
              {sending ? "Sending…" : s.submit_label}
            </button>
            <p className={`nl-note${line.kind ? ` ${line.kind}` : ""}`} role="status">
              {line.text || data.note}
            </p>
          </form>
        )}
      </div>
    </section>
  );
}
