"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { Icon } from "@/icons/Icon";
import { siteImage } from "@/lib/media";

export type ViewerItem = { kind: "photo"; url: string; cap?: string } | { kind: "video"; code: string; title?: string; start?: number };

type Ctx = { open: (items: ViewerItem[], index?: number) => void };
const ViewerContext = createContext<Ctx>({ open: () => {} });
export const useViewer = () => useContext(ViewerContext);

const Arrow = ({ dir }: { dir: "l" | "r" }) => <Icon name={dir === "l" ? "ui-chevron-left" : "ui-chevron-right"} />;

/** The shared pop-up for photos (a slider with arrows, keys and swipe) and videos. */
export function ViewerProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<{ items: ViewerItem[]; index: number } | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const ytRef = useRef<HTMLAnchorElement>(null);
  const lastFocus = useRef<HTMLElement | null>(null);
  const touchX = useRef<number | null>(null);

  const open = useCallback((items: ViewerItem[], index = 0) => {
    if (!items.length) return;
    lastFocus.current = document.activeElement as HTMLElement | null;
    setState({ items, index: Math.max(0, Math.min(index, items.length - 1)) });
  }, []);
  const close = useCallback(() => {
    setState(null);
    lastFocus.current?.focus?.({ preventScroll: true });
  }, []);
  const go = useCallback((d: number) => setState((s) => (s ? { ...s, index: (s.index + d + s.items.length) % s.items.length } : s)), []);

  // the page behind does not scroll; the close button takes focus
  useEffect(() => {
    document.getElementById("frame")?.classList.toggle("lock", !!state);
    if (state) closeRef.current?.focus({ preventScroll: true });
  }, [!!state]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!state) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        close();
      } else if (e.key === "ArrowRight" && state.items.length > 1) {
        e.preventDefault();
        go(1);
      } else if (e.key === "ArrowLeft" && state.items.length > 1) {
        e.preventDefault();
        go(-1);
      } else if (e.key === "Tab") {
        // keep focus inside: close button and, for a video, the YouTube link
        e.preventDefault();
        const f = [closeRef.current, state.items[state.index].kind === "video" ? ytRef.current : null].filter(Boolean) as HTMLElement[];
        const i = f.indexOf(document.activeElement as HTMLElement);
        f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
      }
    };
    document.addEventListener("keydown", onKey, true);
    return () => document.removeEventListener("keydown", onKey, true);
  }, [state, close, go]);

  const item = state ? state.items[state.index] : null;
  const many = !!state && state.items.length > 1;
  const label = !state || !item ? "Photos" : item.kind === "video" ? `Video: ${item.title ?? ""}` : `Photo ${state.index + 1} of ${state.items.length}: ${item.cap ?? ""}`;

  return (
    <ViewerContext.Provider value={{ open }}>
      {children}
      <div className="lb" id="lb" hidden={!state} role="dialog" aria-modal="true" aria-label={label} onClick={(e) => e.target === e.currentTarget && close()}>
        <button className="lb-close" id="lbx" type="button" aria-label="Close" ref={closeRef} onClick={close}>
          <Icon name="ui-close" />
        </button>
        <div
          className={`lb-box${item?.kind === "photo" ? " photo" : ""}`}
          id="lbbox"
          onTouchStart={(e) => {
            touchX.current = e.touches[0].clientX;
          }}
          onTouchEnd={(e) => {
            if (touchX.current === null || !many) return;
            const dx = e.changedTouches[0].clientX - touchX.current;
            touchX.current = null;
            if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
          }}
        >
          {item?.kind === "video" ? (
            <iframe
              key={item.code}
              src={`https://www.youtube-nocookie.com/embed/${item.code}?autoplay=1${item.start ? `&start=${item.start}` : ""}&rel=0&modestbranding=1&playsinline=1`}
              title={item.title ?? "Video"}
              allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
              allowFullScreen
              referrerPolicy="strict-origin-when-cross-origin"
            />
          ) : item ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={siteImage(item.url, 1920)} alt={item.cap ?? ""} />
          ) : null}
          {many ? (
            <>
              <button type="button" className="lb-nav prev" aria-label="Previous" onClick={() => go(-1)}>
                <Arrow dir="l" />
              </button>
              <button type="button" className="lb-nav next" aria-label="Next" onClick={() => go(1)}>
                <Arrow dir="r" />
              </button>
              <span className="lb-count">
                {state!.index + 1} / {state!.items.length}
              </span>
            </>
          ) : null}
          {item?.kind === "photo" && item.cap ? <span className="lb-cap">{item.cap}</span> : null}
        </div>
        <p className="lb-note" style={item?.kind === "photo" ? { display: "none" } : undefined}>
          Video not playing?{" "}
          <a id="lbyt" ref={ytRef} href={item?.kind === "video" ? `https://www.youtube.com/watch?v=${item.code}${item.start ? `&t=${item.start}s` : ""}` : "#"} target="_blank" rel="noopener">
            Watch it on YouTube
          </a>
        </p>
      </div>
    </ViewerContext.Provider>
  );
}
