"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { Icon } from "@/icons/Icon";

type Ctx = { open: (url: string) => void };
const WeTravelContext = createContext<Ctx>({ open: () => {} });
export const useWeTravel = () => useContext(WeTravelContext);

/** The WeTravel checkout in a pop-up: the payment page of a departure opens over the trip page, in an iframe. */
export function WeTravelProvider({ children }: { children: ReactNode }) {
  const [url, setUrl] = useState<string | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const lastFocus = useRef<HTMLElement | null>(null);

  const open = useCallback((u: string) => {
    lastFocus.current = document.activeElement as HTMLElement | null;
    setUrl(u);
  }, []);
  const close = useCallback(() => {
    setUrl(null);
    lastFocus.current?.focus?.({ preventScroll: true });
  }, []);

  useEffect(() => {
    document.getElementById("frame")?.classList.toggle("lock", !!url);
    if (url) closeRef.current?.focus({ preventScroll: true });
  }, [url]);

  // Escape closes it, Tab never leaves it (the only control is the close button)
  useEffect(() => {
    if (!url) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        close();
      } else if (e.key === "Tab") {
        e.preventDefault();
        closeRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey, true);
    return () => document.removeEventListener("keydown", onKey, true);
  }, [url, close]);

  return (
    <WeTravelContext.Provider value={{ open }}>
      {children}
      <div className="wt" id="wt" hidden={!url} role="dialog" aria-modal="true" aria-label="Book your departure" onClick={(e) => e.target === e.currentTarget && close()}>
        <button className="wt-x" id="wt-x" type="button" aria-label="Close booking" ref={closeRef} onClick={close}>
          <Icon name="ui-close" />
        </button>
        <div className="wt-body" id="wt-body">
          {url ? <iframe title="WeTravel checkout" src={url} allow="payment *; clipboard-write" referrerPolicy="strict-origin-when-cross-origin" /> : null}
        </div>
      </div>
    </WeTravelContext.Provider>
  );
}
