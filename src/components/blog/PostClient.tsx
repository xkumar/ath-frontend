"use client";

import { useEffect, useRef, useState } from "react";
import { Icon } from "@/icons/Icon";

/** The thin gold bar under the header that fills while the article is read. */
export function PostProgress() {
  const bar = useRef<HTMLElement>(null);
  useEffect(() => {
    const upd = () => {
      const body = document.getElementById("bs-body");
      if (!body || !bar.current) return;
      const r = body.getBoundingClientRect();
      const total = r.height - window.innerHeight * 0.6;
      const done = Math.min(1, Math.max(0, (window.innerHeight * 0.2 - r.top) / Math.max(1, total)));
      bar.current.style.width = `${(done * 100).toFixed(1)}%`;
    };
    upd();
    window.addEventListener("scroll", upd, { passive: true });
    window.addEventListener("resize", upd);
    return () => {
      window.removeEventListener("scroll", upd);
      window.removeEventListener("resize", upd);
    };
  }, []);
  return (
    <div className="bs-prog" aria-hidden="true">
      <i ref={bar} />
    </div>
  );
}

/** "On this page": the headings of the article, the one being read is marked. On a phone or tablet it is a slim bar under the header that stays in view, shows the section being read and opens the list on tap. */
export function PostToc({ toc }: { toc: { id: string; title: string }[] }) {
  const [active, setActive] = useState("");
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLElement>(null);
  useEffect(() => {
    const upd = () => {
      let cur = "";
      for (const t of toc) {
        const el = document.getElementById(t.id);
        if (el && el.getBoundingClientRect().top <= 160) cur = t.id;
      }
      setActive(cur);
    };
    upd();
    window.addEventListener("scroll", upd, { passive: true });
    return () => window.removeEventListener("scroll", upd);
  }, [toc]);
  // a long list scrolls inside its sticky box: keep the section being read in view
  useEffect(() => {
    const a = box.current?.querySelector<HTMLElement>("a[aria-current]");
    const aside = box.current?.closest<HTMLElement>(".bs-aside");
    if (!a || !aside || aside.scrollHeight <= aside.clientHeight) return;
    const ar = aside.getBoundingClientRect();
    const r = a.getBoundingClientRect();
    if (r.top < ar.top + 24) aside.scrollTop -= ar.top + 24 - r.top;
    else if (r.bottom > ar.bottom - 24) aside.scrollTop += r.bottom - (ar.bottom - 24);
  }, [active]);
  useEffect(() => {
    if (!open) return;
    const off = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !box.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", off);
    document.addEventListener("keydown", off);
    return () => {
      document.removeEventListener("mousedown", off);
      document.removeEventListener("keydown", off);
    };
  }, [open]);
  if (!toc.length) return null;
  const current = toc.find((t) => t.id === active);
  return (
    <nav className={`bs-toc${open ? " open" : ""}`} aria-label="Table of contents" ref={box}>
      <button type="button" className="bs-toc-btn" aria-expanded={open} aria-controls="bs-toc-list" onClick={() => setOpen((v) => !v)}>
        <span className="bs-toc-k">Table of contents</span>
        <span className="bs-toc-cur">{current?.title ?? "Contents"}</span>
        <Icon name="ui-chevron-down" />
      </button>
      <b className="bs-toc-h">Table of contents</b>
      <ol id="bs-toc-list">
        {toc.map((t) => (
          <li key={t.id}>
            <a href={`#${t.id}`} aria-current={active === t.id ? "true" : undefined} onClick={() => setOpen(false)}>
              {t.title}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}


/**
 * The videos of the article (a YouTube link on a line of its own, made into a picture with a play button by the backend) turn into the player
 * when clicked. Until then nothing of YouTube is loaded, and without scripting the picture is still a link to the video. A click with Ctrl, Cmd
 * or Shift, or the middle button, keeps its normal meaning (open the video on YouTube in a new tab).
 */
export function PostVideos() {
  useEffect(() => {
    const body = document.getElementById("bs-body");
    if (!body) return;
    // the sharp picture (maxresdefault) does not exist for every video: YouTube then sends an error or a tiny grey image, and the 480x360 one is used instead
    body.querySelectorAll<HTMLImageElement>(".bs-yt img").forEach((img) => {
      const id = img.closest<HTMLElement>(".bs-yt")?.dataset.yt;
      if (!id) return;
      const fallback = () => {
        if (img.dataset.fb) return;
        img.dataset.fb = "1";
        img.src = `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
      };
      const check = () => {
        if (img.naturalWidth <= 120) fallback();
      };
      if (img.complete) check();
      else {
        img.addEventListener("error", fallback, { once: true });
        img.addEventListener("load", check, { once: true });
      }
    });
    const click = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const box = (e.target as Element).closest<HTMLElement>(".bs-yt-a")?.parentElement;
      const id = box?.dataset.yt;
      if (!box || !id || !/^[\w-]{11}$/.test(id)) return;
      e.preventDefault();
      const f = document.createElement("iframe");
      f.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&modestbranding=1&playsinline=1`;
      f.title = "YouTube video player";
      f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
      f.allowFullscreen = true;
      f.className = "bs-yt-f";
      box.replaceChildren(f);
      f.focus();
    };
    body.addEventListener("click", click);
    return () => body.removeEventListener("click", click);
  }, []);
  return null;
}

/** The share icon: hover, focus or click opens a menu with the ways to share the article. */
export function ShareMenu({ title }: { title: string }) {
  const [open, setOpen] = useState(false);
  const [url, setUrl] = useState("");
  const [copied, setCopied] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  // the address of this page is only known in the browser, so it is read once after the page has appeared
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setUrl(`${location.origin}${location.pathname}`), []);
  useEffect(() => {
    if (!open) return;
    const off = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !box.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", off);
    document.addEventListener("keydown", off);
    return () => {
      document.removeEventListener("mousedown", off);
      document.removeEventListener("keydown", off);
    };
  }, [open]);
  const u = encodeURIComponent(url);
  const t = encodeURIComponent(title);
  const items: [string, string, string][] = [
    ["Facebook", `https://www.facebook.com/sharer/sharer.php?u=${u}`, "brand-share-facebook"],
    ["X", `https://twitter.com/intent/tweet?url=${u}&text=${t}`, "brand-share-x"],
    ["LinkedIn", `https://www.linkedin.com/sharing/share-offsite/?url=${u}`, "brand-share-linkedin"],
    ["WhatsApp", `https://wa.me/?text=${t}%20${u}`, "brand-share-whatsapp"],
  ];
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };
  return (
    <div className={`bs-sharebox${open ? " open" : ""}`} ref={box}>
      <button type="button" className="bs-sharebtn" aria-haspopup="true" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
        <Icon name="ui-share" />
        Share
      </button>
      <ul className="bs-sharemenu" aria-label="Share this article">
        {items.map(([name, href, icon]) => (
          <li key={name}>
            <a href={href} target="_blank" rel="noopener noreferrer">
              <Icon name={icon} className="ln" />
              Share on {name}
            </a>
          </li>
        ))}
        <li>
          <a href={`mailto:?subject=${t}&body=${u}`}>
            <Icon name="ui-mail" className="ln" />
            Share by email
          </a>
        </li>
        <li>
          <button type="button" onClick={copy}>
            <Icon name="ui-link" className="ln" />
            {copied ? "Link copied" : "Copy link"}
          </button>
        </li>
      </ul>
    </div>
  );
}
