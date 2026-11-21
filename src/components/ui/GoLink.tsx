"use client";

import type { ReactNode } from "react";
import { goTo } from "@/lib/scroll";

/** A link that glides to a section of the page, under the sticky header and tab strip. */
export function GoLink({ id, className, children, onGo, ...rest }: { id: string; className?: string; children: ReactNode; onGo?: (done: Promise<void>) => void } & Record<string, unknown>) {
  return (
    <a
      href={`#${id}`}
      className={className}
      onClick={(e) => {
        e.preventDefault();
        const done = goTo(id);
        onGo?.(done);
      }}
      {...rest}
    >
      {children}
    </a>
  );
}
