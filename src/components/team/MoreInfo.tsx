"use client";
import { useId, useState } from "react";

/** The "more info" text: clipped at about 600 characters (done on the server) with Read more / Read less. */
export function MoreInfo({ clip, full, clipped }: { clip: string; full: string; clipped: boolean }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  if (!clipped) return <div className="tm-rich" dangerouslySetInnerHTML={{ __html: full }} />;
  return (
    <>
      <div className="tm-rich" id={id} dangerouslySetInnerHTML={{ __html: open ? full : clip }} />
      <button type="button" className="tmp-rm" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>
        {open ? "Read less" : "Read more"}
      </button>
    </>
  );
}
