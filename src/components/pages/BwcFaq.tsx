"use client";

import { useRef, useState } from "react";
import { Icon } from "@/icons/Icon";

type Faq = { question: string; answer: string };

/**
 * The questions of "Book with confidence". One question is open at a time (opening another closes the one before);
 * "Expand all" lets them all stay open.
 */
export function BwcFaq({ heading, faqs }: { heading: string; faqs: Faq[] }) {
  const refs = useRef<(HTMLDetailsElement | null)[]>([]);
  const all = useRef(false);
  const [every, setEvery] = useState(false);
  const sync = () => {
    const els = refs.current.filter(Boolean) as HTMLDetailsElement[];
    if (!els.some((d) => d.open)) all.current = false;
    setEvery(els.length > 0 && els.every((d) => d.open));
  };
  const toggleAll = () => {
    const els = refs.current.filter(Boolean) as HTMLDetailsElement[];
    const open = !els.every((d) => d.open);
    all.current = open;
    els.forEach((d) => (d.open = open));
    sync();
  };
  return (
    <section className="bw-sec" aria-labelledby="bw-fq-h">
      <div className="bw-sh">
        <h2 id="bw-fq-h">{heading}</h2>
        <button type="button" className="bw-ea" aria-pressed={every} onClick={toggleAll}>
          {every ? "Collapse all" : "Expand all"}
        </button>
      </div>
      <div className="bw-faq">
        {faqs.map((f, i) => (
          <details
            className="bw-q"
            key={f.question}
            ref={(el) => {
              refs.current[i] = el;
            }}
            onToggle={(e) => {
              if (e.currentTarget.open && !all.current) refs.current.forEach((o) => o && o !== e.currentTarget && o.open && (o.open = false));
              sync();
            }}
          >
            <summary>
              <span>{f.question}</span>
              <Icon name="ui-plus" />
            </summary>
            <p>{f.answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
