"use client";

import Link from "@/components/site/Link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ResultShell, ResultSkeleton } from "./ResultShell";

type Result = {
  payment: "initiated" | "authorised" | "captured" | "failed" | "refunded";
  kind?: string;
  purpose?: string | null;
  failure_reason: string | null;
  booking: string | null;
  trip: string | null;
  trip_slug: string | null;
  paid_cents: number;
};

const usd = (c: number) => `USD ${(c / 100).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

/** The page the bank sends the customer back to. It never decides the result: it asks our server, which only trusts the bank's own callback. */
export default function ResultClient() {
  const ref = useSearchParams().get("ref");
  const [r, setR] = useState<Result | null>(null);
  const [lost, setLost] = useState(false);

  useEffect(() => {
    if (!ref) return;
    let tries = 0;
    let stop = false;
    const api = (window as unknown as { __API?: string }).__API ?? "";
    const poll = async () => {
      try {
        const res = await fetch(`${api}/api/payments/${encodeURIComponent(ref)}`, { headers: { Accept: "application/json" } });
        if (res.status === 404) return setLost(true);
        const j: Result = await res.json();
        if (stop) return;
        setR(j);
        // the bank's confirmation can arrive a few seconds after the customer: keep checking for up to a minute
        if ((j.payment === "initiated" || j.payment === "authorised") && ++tries < 20) setTimeout(poll, 3000);
      } catch {
        if (!stop && ++tries < 20) setTimeout(poll, 3000);
      }
    };
    poll();
    return () => {
      stop = true;
    };
  }, [ref]);

  const custom = r?.kind === "pay_page";   // a payment made on /pay/, not a booking deposit
  const tripHref = custom ? "/" : r?.trip_slug ? `/trip/${r.trip_slug}/` : "/";
  let title = "Checking your payment";
  let body = "We are confirming the result with Himalayan Bank. This usually takes a few seconds.";
  let tone: "wait" | "ok" | "bad" = "wait";

  if (!ref || lost) {
    title = "We could not find that payment";
    body = "The link is missing its reference. If you paid, you will get an email from us. Otherwise please contact us and we will help.";
    tone = "bad";
  } else if (r?.payment === "captured" && custom) {
    title = "Payment received";
    body = `Thank you. We have received your payment${r.purpose ? ` for ${r.purpose}` : ""}. A member of our team will confirm it with you by email.`;
    tone = "ok";
  } else if (r?.payment === "failed" && custom) {
    title = "Your payment did not go through";
    body = `${r.failure_reason ? r.failure_reason + ". " : ""}No money was taken. You can try again.`;
    tone = "bad";
  } else if (r?.payment === "captured") {
    title = "Deposit received";
    body = `Thank you. Your trip${r.trip ? `, ${r.trip},` : ""} is reserved and a receipt is on its way to your email. A member of our team will be in touch within 24 hours.`;
    tone = "ok";
  } else if (r?.payment === "failed") {
    title = "We have your information";
    body = "Your payment did not go through, and no money was taken. Our team will contact you shortly with an alternative payment method. You do not need to fill in the form again.";
    tone = "bad";
  } else if (r && tries(r)) {
    body = "The bank has not confirmed your payment yet. If you were charged, you will get a receipt by email as soon as it arrives. You do not need to pay again.";
  }

  // the first answer has not come yet: grey bars in the same frame, so the card does not change size when it arrives
  if (ref && !lost && !r) return <ResultSkeleton />;

  return (
    <ResultShell>
      <h1 className="rs-h">{title}</h1>
      <p className="tp-ptxt rs-p">{body}</p>
      {r?.payment === "captured" && (
        <p className="rs-amt">
          {custom ? "Payment" : "Deposit"} &middot; {usd(r.paid_cents)} paid
        </p>
      )}
      {tone !== "wait" && (
        <Link className="tp-btn gold rs-btn" href={custom && tone === "bad" ? "/pay/" : tripHref}>
          {custom ? (tone === "ok" ? "Back to the home page" : "Try again") : "Back to the trip"}
        </Link>
      )}
    </ResultShell>
  );
}

// still unconfirmed after the first answers: the status stays "initiated"
function tries(r: Result) {
  return r.payment === "initiated";
}
