"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type MouseEvent, type ReactNode } from "react";
import { Icon } from "@/icons/Icon";
import { siteImage } from "@/lib/media";

export type ViewerItem = { kind: "photo"; url: string; cap?: string } | { kind: "video"; code: string; title?: string; start?: number };

type Ctx = { open: (items: ViewerItem[], index?: number) => void };
// The photo fills the screen: each screen fetches a copy that fits it, not always the largest one.
const WIDTHS = [828, 1200, 1920];
const SIZES = "100vw";
function photoSource(url: string) {
  const src = siteImage(url, 1920);
  return { src, srcSet: src.startsWith("/_next/image") ? WIDTHS.map((w) => `${siteImage(url, w)} ${w}w`).join(", ") : undefined };
}

const ViewerContext = createContext<Ctx>({ open: () => {} });
export const useViewer = () => useContext(ViewerContext);

/** Was the click on the dark space around the photo? The picture element fills the screen and the photo is centred inside it. */
function besidePhoto(e: MouseEvent<HTMLDivElement>) {
  const t = e.target as HTMLElement;
  if (t === e.currentTarget) return true;
  if (!(t instanceof HTMLImageElement) || !t.naturalWidth) return false;
  const r = t.getBoundingClientRect();
  const scale = Math.min(r.width / t.naturalWidth, r.height / t.naturalHeight);
  const dx = Math.abs(e.clientX - (r.left + r.width / 2));
  const dy = Math.abs(e.clientY - (r.top + r.height / 2));
  return dx > (t.naturalWidth * scale) / 2 || dy > (t.naturalHeight * scale) / 2;
}

const Arrow = ({ dir }: { dir: "l" | "r" }) => <Icon name={dir === "l" ? "ui-chevron-left" : "ui-chevron-right"} />;

/** The shared pop-up for photos (a slider with arrows, keys and swipe) and videos. */
export function ViewerProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<{ items: ViewerItem[]; index: number } | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const ytRef = useRef<HTMLAnchorElement>(null);
  const lastFocus = useRef<HTMLElement | null>(null);
  const touchX = useRef<number | null>(null);
  const [shownUrl, setShownUrl] = useState<string | null>(null); // the photo that has arrived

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
  const loading = item?.kind === "photo" && shownUrl !== item.url;

  // once the photo on screen has arrived, fetch the two after it and the one before, so the arrows show them at once
  useEffect(() => {
    if (!state || loading) return;
    for (const d of [1, 2, -1]) {
      const next = state.items[(state.index + d + state.items.length) % state.items.length];
      if (next.kind !== "photo") continue;
      const { src, srcSet } = photoSource(next.url);
      const img = new window.Image();
      if (srcSet) {
        img.sizes = SIZES;
        img.srcset = srcSet;
      }
      img.src = src;
    }
  }, [state, loading]);
  const label = !state || !item ? "Photos" : item.kind === "video" ? `Video: ${item.title ?? ""}` : `Photo ${state.index + 1} of ${state.items.length}: ${item.cap ?? ""}`;

  return (
    <ViewerContext.Provider value={{ open }}>
      {children}
      <div className="lb" id="lb" hidden={!state} role="dialog" aria-modal="true" aria-label={label} onClick={(e) => e.target === e.currentTarget && close()}>
        <button className="lb-close" id="lbx" type="button" aria-label="Close" ref={closeRef} onClick={close}>
          <Icon name="ui-close" />
        </button>
        <div
          className={`lb-box${item?.kind === "photo" ? " photo" : ""}${loading ? " loading" : ""}`}
          id="lbbox"
          onClick={(e) => item?.kind === "photo" && besidePhoto(e) && close()}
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
            // a new element for each photo, so the previous one never stays under the new caption
            // eslint-disable-next-line @next/next/no-img-element
            <img key={item.url} sizes={SIZES} {...photoSource(item.url)} alt={item.cap ?? ""} onLoad={() => setShownUrl(item.url)} onError={() => setShownUrl(item.url)} />
          ) : null}
          {loading ? <span className="lb-spin" role="status" aria-label="Loading the photo" /> : null}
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
