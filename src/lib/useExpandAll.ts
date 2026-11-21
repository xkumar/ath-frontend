"use client";

import { useState } from "react";

/** Open/closed state for a list of <details> plus the "Expand all / Collapse all" button. */
export function useExpandAll(count: number, initiallyOpen: (i: number) => boolean = () => false) {
  const [open, setOpen] = useState<boolean[]>(() => Array.from({ length: count }, (_, i) => initiallyOpen(i)));
  const all = open.length > 0 && open.every(Boolean);
  return {
    open,
    all,
    toggleAll: () => setOpen((o) => o.map(() => !all)),
    set: (i: number, v: boolean) => setOpen((o) => (o[i] === v ? o : o.map((x, k) => (k === i ? v : x)))),
  };
}
