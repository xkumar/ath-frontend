"use client";

import { getImageProps } from "next/image";
import { useEffect, useRef, useState } from "react";
import { Icon } from "@/icons/Icon";

/**
 * The background video of the hero with its pause button. The video is several MB, so it is only fetched once the rest of the page
 * has loaded (the poster picture shows until then), and not at all for visitors who ask for reduced motion or data saving, unless
 * they press play. It also tells the hero how tall the offer bar is, so that offer bar + header + hero fill exactly one screen.
 */
export function HeroMedia({ video, videoMobile, poster, alt }: { video: string; videoMobile: string | null; poster: string; alt: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  // The still picture is the first thing a visitor sees, so it is a real image under the video (resized and in a modern format),
  // not the video's own "poster". On a phone it is cropped to a tall box, so it needs to be wider than the screen to stay sharp.
  const { props: still } = getImageProps({ src: poster, alt, fill: true, sizes: "(max-width: 700px) 640px, 100vw", loading: "eager", fetchPriority: "high" });
  const [paused, setPaused] = useState(false);
  const [load, setLoad] = useState(false);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const sync = () => setPaused(v.paused);
    v.addEventListener("play", sync);
    v.addEventListener("pause", sync);
    return () => {
      v.removeEventListener("play", sync);
      v.removeEventListener("pause", sync);
    };
  }, []);

  useEffect(() => {
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    if (saveData || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      const still = window.setTimeout(() => setPaused(true)); // the button offers "play"
      return () => window.clearTimeout(still);
    }
    let timer = 0;
    const start = () => {
      timer = window.setTimeout(() => setLoad(true), 200);
    };
    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true });
    return () => {
      window.removeEventListener("load", start);
      window.clearTimeout(timer);
    };
  }, []);

  // the sources are in the page now: fetch them and play
  useEffect(() => {
    const v = ref.current;
    if (!load || !v) return;
    v.muted = true; // browsers only let a muted video start by itself
    v.load();
    v.play().catch(() => setPaused(true));
  }, [load]);

  useEffect(() => {
    const sc = document.querySelector<HTMLElement>(".scroller");
    const off = document.getElementById("offer");
    if (!sc) return;
    const set = () => sc.style.setProperty("--offer-h", `${off && !off.hidden ? off.offsetHeight : 0}px`);
    set();
    const ro = off && "ResizeObserver" in window ? new ResizeObserver(set) : null;
    if (off) ro?.observe(off);
    const mo = off ? new MutationObserver(set) : null;
    if (off) mo?.observe(off, { attributes: true, attributeFilter: ["hidden"] });
    window.addEventListener("resize", set);
    return () => {
      ro?.disconnect();
      mo?.disconnect();
      window.removeEventListener("resize", set);
      sc.style.removeProperty("--offer-h");
    };
  }, []);

  return (
    <>
      <div className="hero-bg">
        {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text -- getImageProps gives the same attributes as next/image, alt included */}
        <img {...still} />
        <video ref={ref} muted loop playsInline preload="none" aria-hidden="true">
          {load && videoMobile ? <source src={videoMobile} type="video/mp4" media="(max-width: 700px)" /> : null}
          {load ? <source src={video} type="video/mp4" /> : null}
        </video>
      </div>
      <div className="hero-shade" />
      <button
        className="pp"
        id="pp"
        type="button"
        aria-label={paused ? "Play background video" : "Pause background video"}
        onClick={() => {
          const v = ref.current;
          if (!v) return;
          if (!load) setLoad(true);
          else if (v.paused) v.play().catch(() => {});
          else v.pause();
        }}
      >
        <Icon name={paused ? "ui-play-large" : "ui-pause"} fill="currentColor" />
      </button>
    </>
  );
}
