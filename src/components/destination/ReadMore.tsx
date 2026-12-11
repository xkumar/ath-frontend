"use client";

import { useId, useRef, useState, type MouseEvent } from "react";
import { flushSync } from "react-dom";

/** The text after the lead (rich text written in the admin): three lines at first, all of it after "Read more". */
export function ReadMore({ html }: { html?: string | null }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const titleAt = useRef(0); // where the page title was on screen when "Read more" was clicked
  if (!html) return null;

  const toggle = (e: MouseEvent<HTMLButtonElement>) => {
    const title = e.currentTarget.closest("header")?.querySelector("h1");
    if (!open) {
      titleAt.current = title?.getBoundingClientRect().top ?? 0;
      setOpen(true);
      return;
    }
    flushSync(() => setOpen(false));
    // after reading down to "Read less" the title has scrolled off the top: bring it back to where it was
    const moved = title ? title.getBoundingClientRect().top - titleAt.current : 0;
    if (moved >= 0) return;
    const box = title?.closest<HTMLElement>(".scroller");
    const scrolls = box && /auto|scroll/.test(getComputedStyle(box).overflowY);
    (scrolls ? box : window).scrollBy({ top: moved, behavior: "instant" });
  };

  return (
    <>
      <div className={`ds-more${open ? " open" : ""}`} id={id}>
        <div dangerouslySetInnerHTML={{ __html: html }} />
      </div>
      <button className="ds-rm" type="button" aria-expanded={open} aria-controls={id} onClick={toggle}>
        {open ? "Read less" : "Read more"}
      </button>
    </>
  );
}
