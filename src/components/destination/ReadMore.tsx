"use client";

import { useId, useState } from "react";

/** The text after the lead: three lines at first, all of it after "Read more". Plain paragraphs, or rich text (`html`) written in the admin. */
export function ReadMore({ paragraphs = [], html }: { paragraphs?: string[]; html?: string | null }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  if (!paragraphs.length && !html) return null;
  return (
    <>
      <div className={`ds-more${open ? " open" : ""}`} id={id}>
        {html ? <div dangerouslySetInnerHTML={{ __html: html }} /> : paragraphs.map((p, i) => <p key={i}>{p}</p>)}
      </div>
      <button className="ds-rm" type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>
        {open ? "Read less" : "Read more"}
      </button>
    </>
  );
}
