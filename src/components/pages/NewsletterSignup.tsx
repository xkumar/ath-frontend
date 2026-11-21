"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { Icon } from "@/icons/Icon";
import type { FormDefinition } from "@/lib/forms";

const api = () => ((window as unknown as { __API?: string }).__API ?? "").replace(/\/$/, "");

type Props = {
  form: FormDefinition;
  cardTitle: string;
  cardSub: string;
  interestsLabel: string;
  note: string;
  noteLinkLabel: string;
  noteLinkUrl: string;
};

/** The sign-up card of the newsletter page: name, email, the interests to pick and the button. The entries go to Forms > Newsletter sign-up. */
export function NewsletterSignup({ form, cardTitle, cardSub, interestsLabel, note, noteLinkLabel, noteLinkUrl }: Props) {
  const s = form.settings;
  const interests = form.fields.find((f) => f.name === "interests");
  const token = useRef("");
  const [vals, setVals] = useState({ name: "", email: "" });
  const [picked, setPicked] = useState<string[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [line, setLine] = useState<{ text: string; kind: "err" | "" }>({ text: "", kind: "" });
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState<{ title: string; text: string } | null>(null);
  const doneRef = useRef<HTMLDivElement>(null);

  // the signed timer starts when the person starts filling the form
  const start = () => {
    if (token.current) return;
    fetch(`${api()}/api/forms/${form.slug}/session`, { headers: { Accept: "application/json" } })
      .then((r) => r.json())
      .then((j) => (token.current = j.token || ""))
      .catch(() => {});
  };
  const toggle = (v: string) => setPicked((p) => (p.includes(v) ? p.filter((x) => x !== v) : [...p, v]));

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (vals.name.trim().length < 2) errs.name = "Please enter your name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(vals.email.trim())) errs.email = "Please enter a valid email address.";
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
        body: JSON.stringify({ data: { name: vals.name.trim(), email: vals.email.trim(), ...(interests ? { interests: picked } : {}) }, context: { page_url: location.href }, _t: token.current, [s.honeypot]: hp }),
      });
      const j = await r.json().catch(() => ({}));
      if (r.status === 200 && j.ok) {
        setDone({ title: j.title || s.success_title, text: j.message || s.success_message });
        requestAnimationFrame(() => doneRef.current?.focus());
        return;
      }
      token.current = ""; // the signed timer is single use: ask for a new one
      start();
      if (r.status === 422 && j.errors) {
        const next: Record<string, string> = {};
        let first = "";
        for (const k of Object.keys(j.errors)) {
          const msg: string = j.errors[k][0];
          if (k.startsWith("data.")) next[k.slice(5).split(".")[0]] = msg;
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

  const again = () => {
    setDone(null);
    setVals({ name: "", email: "" });
    setPicked([]);
    setErrors({});
    setLine({ text: "", kind: "" });
  };

  return (
    <div className="nlp-card" id="nlp-card">
      {done ? (
        <div className="nlp-done" ref={doneRef} tabIndex={-1} role="status">
          <span className="nlp-ok">
            <Icon name="ui-check" />
          </span>
          <h2>{done.title}</h2>
          <p>{done.text}</p>
          <button type="button" className="nlp-again" onClick={again}>
            Sign up someone else
          </button>
        </div>
      ) : (
        <form noValidate onSubmit={submit} onFocus={start}>
          <h2>{cardTitle}</h2>
          {cardSub ? <p className="nlp-sub">{cardSub}</p> : null}
          <label className="nlp-f">
            <span>Your name</span>
            <input type="text" name="name" autoComplete="name" placeholder="Full name" required aria-invalid={errors.name ? "true" : undefined} value={vals.name} onChange={(e) => setVals({ ...vals, name: e.target.value })} />
          </label>
          <label className="nlp-f">
            <span>Email address</span>
            <input type="email" name="email" autoComplete="email" placeholder="you@example.com" required aria-invalid={errors.email ? "true" : undefined} value={vals.email} onChange={(e) => setVals({ ...vals, email: e.target.value })} />
          </label>
          {interests?.options?.length ? (
            <fieldset className="nlp-int">
              <legend>
                {interestsLabel} <em>(optional)</em>
              </legend>
              <div className="nlp-chips">
                {interests.options.map((o) => (
                  <button type="button" className="nlp-chip" key={o.value} aria-pressed={picked.includes(o.value)} onClick={() => toggle(o.value)}>
                    {o.label}
                  </button>
                ))}
              </div>
            </fieldset>
          ) : null}
          <div className="nlp-hp" aria-hidden="true">
            <label>
              Leave this field empty
              <input type="text" name={s.honeypot} tabIndex={-1} autoComplete="off" />
            </label>
          </div>
          <button className="nlp-btn" type="submit" disabled={sending}>
            {sending ? "Sending…" : s.submit_label}
          </button>
          <p className={`nlp-note${line.kind ? ` ${line.kind}` : ""}`} role="status">
            {line.text || (
              <>
                {note}{" "}
                {noteLinkLabel && noteLinkUrl ? (
                  <Link href={noteLinkUrl} prefetch={false}>
                    {noteLinkLabel}
                  </Link>
                ) : null}
              </>
            )}
          </p>
        </form>
      )}
    </div>
  );
}
