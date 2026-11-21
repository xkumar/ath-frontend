"use client";

import { useEffect, useRef, useState } from "react";
import { Icon } from "@/icons/Icon";

/**
 * The background video of the hero with its pause button. It also tells the hero how tall the offer bar is, so that
 * offer bar + header + hero fill exactly one screen.
 */
export function HeroMedia({ video, videoMobile, poster }: { video: string; videoMobile: string | null; poster: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const sync = () => setPaused(v.paused);
    v.addEventListener("play", sync);
    v.addEventListener("pause", sync);
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) v.pause();
    sync();
    return () => {
      v.removeEventListener("play", sync);
      v.removeEventListener("pause", sync);
    };
  }, []);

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
        <video ref={ref} autoPlay muted loop playsInline preload="metadata" poster={poster} aria-hidden="true">
          {videoMobile ? <source src={videoMobile} type="video/mp4" media="(max-width: 700px)" /> : null}
          <source src={video} type="video/mp4" />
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
          if (v.paused) v.play().catch(() => {});
          else v.pause();
        }}
      >
        <Icon name={paused ? "ui-play-large" : "ui-pause"} fill="currentColor" />
      </button>
    </>
  );
}
