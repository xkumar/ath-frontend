"use client";

import { useEffect, useRef, useState } from "react";
import { Icon } from "@/icons/Icon";
import { SearchSelect } from "@/components/forms/SearchSelect";
import { loadTurnstile, turnstile } from "@/lib/turnstile";
import type { PayConfig } from "@/lib/pay";

type Errors = Record<string, string>;
const usd = (n: number) => `USD ${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

/** The /pay/ form: who is paying, what for (a trip, or "Other" with a short note), how much. The bank's fee is shown before the customer leaves for the bank's page. */
export function PayForm({ config }: { config: PayConfig }) {
  const [v, setV] = useState({ name: "", email: "", paying_for: "", other_text: "", amount: "", remarks: "" });
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState("");
  const [sending, setSending] = useState(false);
  const tsBox = useRef<HTMLDivElement>(null);
  const tsToken = useRef("");
  const tsId = useRef<string | null>(null);
  const set = (k: keyof typeof v, val: string) => {
    setV((o) => ({ ...o, [k]: val }));
    if (errors[k]) setErrors((e) => ({ ...e, [k]: "" }));
  };

  useEffect(() => {
    const key = config.turnstile_site_key;
    if (!key) return;
    loadTurnstile(() => {
      if (!tsBox.current || tsId.current) return;
      tsId.current = turnstile()!.render(tsBox.current, { sitekey: key, appearance: "interaction-only", callback: (t: string) => (tsToken.current = t), "expired-callback": () => (tsToken.current = "") });
    });
  }, [config.turnstile_site_key]);

  const amount = parseFloat(v.amount);
  const valid = Number.isFinite(amount) && amount > 0;
  const fee = valid ? Math.round(amount * config.fee_percent) / 100 : 0;
  const total = valid ? Math.round((amount + fee) * 100) / 100 : 0;
  const other = v.paying_for === "other";
  const maxAmount = config.max;
  const minAmount = config.min;
  const options = config.trips.map((t) => ({ value: String(t.id), label: t.title }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const bad: Errors = {};
    if (v.name.trim().length < 2) bad.name = "Please enter your full name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email.trim())) bad.email = "Please enter a valid email address.";
    if (!v.paying_for) bad.paying_for = "Please choose a trip, or Other.";
    if (other && !v.other_text.trim()) bad.other_text = "Please tell us what you are paying for.";
    if (!valid) bad.amount = "Please enter the amount you are paying.";
    else if (amount < minAmount) bad.amount = `The smallest payment is ${usd(minAmount)}.`;
    else if (amount > maxAmount) bad.amount = `The largest payment on this page is ${usd(maxAmount)}. Please contact us for a bigger one.`;
    setErrors(bad);
    setFormError("");
    if (Object.keys(bad).length) {
      document.querySelector<HTMLElement>(`.pay-form [data-field="${Object.keys(bad)[0]}"] :is(input,select,textarea,button)`)?.focus();
      return;
    }
    setSending(true);
    try {
      const api = ((window as unknown as { __API?: string }).__API ?? "").replace(/\/$/, "");
      const r = await fetch(`${api}/api/pay`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ ...v, name: v.name.trim(), email: v.email.trim(), amount, "cf-turnstile-response": tsToken.current }),
      });
      const j = await r.json().catch(() => ({}));
      if (r.status === 201 && j.pay_url) {
        window.location.href = j.pay_url;   // the bank's secure page
        return;
      }
      if (r.status === 422 && j.errors) {
        const next: Errors = {};
        for (const [k, m] of Object.entries(j.errors as Record<string, string[]>)) next[k] = m[0];
        setErrors(next);
        setFormError(next.turnstile || next.payment || "");
      } else setFormError("Something went wrong. Please try again in a moment.");
      if (tsId.current) turnstile()?.reset(tsId.current);
      tsToken.current = "";
    } catch {
      setFormError("We could not reach the server. Check your connection and try again.");
    } finally {
      setSending(false);
    }
  };

  const fe = (k: string) => (
    <em className="inq-fe" role="alert" hidden={!errors[k]}>
      {errors[k]}
    </em>
  );
  const bad = (k: string) => (errors[k] ? "true" : undefined);

  return (
    <div className="inq-ui pay-form">
      <form className="tp-form" noValidate onSubmit={submit}>
        <label className="inq-f" data-field="name">
          <span className="inq-l">
            Full name<i aria-hidden="true"> *</i>
          </span>
          <input type="text" name="name" autoComplete="name" maxLength={120} aria-required="true" aria-invalid={bad("name")} value={v.name} onChange={(e) => set("name", e.target.value)} />
          {fe("name")}
        </label>
        <label className="inq-f" data-field="email">
          <span className="inq-l">
            Email address<i aria-hidden="true"> *</i>
          </span>
          <input type="email" name="email" autoComplete="email" maxLength={190} aria-required="true" aria-invalid={bad("email")} value={v.email} onChange={(e) => set("email", e.target.value)} />
          {fe("email")}
        </label>
        <div className="inq-f wide" data-field="paying_for">
          <span className="inq-l" id="pay-for-l">
            Paying for<i aria-hidden="true"> *</i>
          </span>
          <SearchSelect
            labelledBy="pay-for-l"
            options={options}
            pinned={{ value: "other", label: "Other" }}
            value={v.paying_for}
            placeholder="Select a trip, or Other"
            searchPlaceholder="Search trips"
            invalid={!!errors.paying_for}
            onChange={(x) => set("paying_for", x)}
          />
          {fe("paying_for")}
        </div>
        {other ? (
          <label className="inq-f wide" data-field="other_text">
            <span className="inq-l">
              What are you paying for?<i aria-hidden="true"> *</i>
            </span>
            <textarea name="other_text" rows={3} maxLength={300} aria-required="true" aria-invalid={bad("other_text")} placeholder="For example: airport pickup, hotel upgrade, a trip not in the list" value={v.other_text} onChange={(e) => set("other_text", e.target.value)} style={{ minHeight: 84 }} />
            {fe("other_text")}
          </label>
        ) : null}
        <label className="inq-f wide" data-field="amount">
          <span className="inq-l">
            Payment amount (USD)<i aria-hidden="true"> *</i>
          </span>
          <span className="pay-amt">
            <b aria-hidden="true">USD</b>
            <input type="number" name="amount" inputMode="decimal" min={minAmount} max={maxAmount} step="0.01" placeholder="0.00" aria-required="true" aria-invalid={bad("amount")} value={v.amount} onChange={(e) => set("amount", e.target.value)} />
          </span>
          {fe("amount")}
        </label>
        <label className="inq-f wide" data-field="remarks">
          <span className="inq-l">Remarks</span>
          <textarea name="remarks" rows={3} maxLength={1000} placeholder="Anything we should know, such as your booking reference" value={v.remarks} onChange={(e) => set("remarks", e.target.value)} />
        </label>

        <dl className="wide pay-sum" aria-live="polite">
          <div>
            <dt>Payment amount</dt>
            <dd>{valid ? usd(amount) : "—"}</dd>
          </div>
          <div>
            <dt>Card processing fee ({config.fee_percent}%)</dt>
            <dd>{valid ? usd(fee) : "—"}</dd>
          </div>
          <div className="tot">
            <dt>Total to pay</dt>
            <dd>{valid ? usd(total) : "—"}</dd>
          </div>
        </dl>

        {config.turnstile_site_key ? <div className="wide inq-ts" ref={tsBox} /> : null}
        <p className="wide inq-err" role="alert" hidden={!formError}>
          {formError}
        </p>
        <button className="tp-btn gold wide" type="submit" disabled={sending}>
          <Icon name="ui-lock" />
          {sending ? "Taking you to the bank…" : "Continue to secure payment"}
        </button>
      </form>
    </div>
  );
}
