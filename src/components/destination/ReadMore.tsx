"use client";

import { useId, useState } from "react";

/** The text after the lead (rich text written in the admin): three lines at first, all of it after "Read more". */
export function ReadMore({ html }: { html?: string | null }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  if (!html) return null;
  return (
    <>
      <div className={`ds-more${open ? " open" : ""}`} id={id}>
        <div dangerouslySetInnerHTML={{ __html: html }} />
      </div>
      <button className="ds-rm" type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>
        {open ? "Read less" : "Read more"}
      </button>
    </>
  );
}
