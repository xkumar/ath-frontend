"use client";

import Image, { getImageProps } from "next/image";
import Link from "@/components/site/Link";
import { useEffect, useRef, useState } from "react";
import { useViewer, type ViewerItem } from "@/components/ui/Viewer";
import type { AboutData } from "@/lib/home";
import { Icon } from "@/icons/Icon";

/** An empty 16:9 picture. */
const BLANK = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='1280' height='720'/%3E";

/** "Your Trusted Partner...": photos and a video beside a long text that is cut short with "Read more" (the whole text stays in the page). */
export function About({ data }: { data: AboutData }) {
  const [open, setOpen] = useState(false);
  const clamp = useRef<HTMLDivElement>(null);
  const cols = useRef<HTMLDivElement>(null);
  const collage = useRef<HTMLDivElement>(null);
  const actions = useRef<HTMLDivElement>(null);
  const section = useRef<HTMLElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  // The video's picture comes from YouTube. loading="lazy" alone still fetches it with the page (browsers start a screen or two
  // early), so its address is only filled in when the section is about to be seen; until then an empty picture of the same shape holds its place.
  const [near, setNear] = useState(false);
  useEffect(() => {
    const el = collage.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        setNear(true);
        io.disconnect();
      },
      { rootMargin: "300px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // two-column layout: the text is cut exactly where the photos end, so "Read more" sits on that line
  useEffect(() => {
    const c = clamp.current;
    const box = cols.current;
    const media = collage.current;
    const acts = actions.current;
    if (!c || !box || !media || !acts) return;
    const align = () => {
      if (c.classList.contains("open")) return;
      const wide = getComputedStyle(box).gridTemplateColumns.split(" ").length > 1;
      if (!wide) return c.style.removeProperty("--t2h");
      const h = media.getBoundingClientRect().bottom - c.getBoundingClientRect().top - acts.offsetHeight - parseFloat(getComputedStyle(acts).marginTop);
      c.style.setProperty("--t2h", `${Math.max(160, Math.round(h))}px`);
    };
    align();
    const ro = "ResizeObserver" in window ? new ResizeObserver(align) : null;
    ro?.observe(media);
    ro?.observe(box);
    window.addEventListener("resize", align);
    window.addEventListener("load", align);
    return () => {
      ro?.disconnect();
      window.removeEventListener("resize", align);
      window.removeEventListener("load", align);
    };
  }, []);

  const toggle = () => {
    const c = clamp.current;
    if (!c) return;
    const calm = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (timer.current) clearTimeout(timer.current);
    if (!open) {
      c.classList.add("open");
      c.style.maxHeight = `${c.scrollHeight}px`;
      timer.current = setTimeout(() => (c.style.maxHeight = "none"), calm ? 0 : 520);
    } else {
      c.style.maxHeight = `${c.scrollHeight}px`;
      void c.offsetHeight;
      c.classList.remove("open");
      c.style.maxHeight = "";
      const sec = section.current;
      if (sec) window.scrollTo({ top: sec.getBoundingClientRect().top + window.scrollY - 112, behavior: calm ? "auto" : "smooth" });
    }
    setOpen(!open);
  };

  const [group, team] = data.photos;
  // YouTube's sharp picture is 1280px wide (over 300 KB): it is resized to the width it is shown at
  const still = data.video?.code ? getImageProps({ src: `https://i.ytimg.com/vi/${data.video.code}/maxresdefault.jpg`, alt: "", width: 1280, height: 720, sizes: "(max-width: 700px) 100vw, (max-width: 1000px) 722px, 443px" }).props : null;
  // the video and the two photos open in the site's lightbox (the video can be stepped to the photos and back)
  const viewer = useViewer();
  const items: ViewerItem[] = [
    ...(data.video?.code ? [{ kind: "video", code: data.video.code, title: data.video.label } as ViewerItem] : []),
    ...(group ? [{ kind: "photo", url: group.url, cap: group.alt } as ViewerItem] : []),
    ...(team ? [{ kind: "photo", url: team.url, cap: team.alt } as ViewerItem] : []),
  ];
  const at = (kind: "video" | "group" | "team") => (kind === "video" ? 0 : kind === "group" ? (data.video?.code ? 1 : 0) : items.length - 1);
  const show = (e: React.MouseEvent, kind: "video" | "group" | "team") => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;   // a new tab / window still works
    e.preventDefault();
    viewer.open(items, at(kind));
  };
  return (
    <section className="trust2" aria-labelledby="trust2-h" ref={section}>
      <div className="t2-wrap">
        <h2 id="trust2-h">{data.heading}</h2>
        <div className="t2-box">
          <div className="t2-cols" ref={cols}>
            <figure className="t2-media">
              <div className="t2-collage" ref={collage}>
                {data.video ? (
                  <a className="ct video" href={data.video.url} target="_blank" rel="noopener" aria-label={`Play the video: ${data.video.label}`} onClick={data.video.code ? (e) => show(e, "video") : undefined}>
                    {data.video.code && still ? (
                      // the sharp 16:9 picture does not exist for every video, so fall back to the standard one, straight from YouTube
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={near ? still.src : BLANK} srcSet={near ? still.srcSet : undefined} sizes={still.sizes} alt={data.video.label} width={1280} height={720} loading="lazy" decoding="async" onError={(e) => { const i = e.currentTarget; if (!i.src.startsWith("data:") && !i.src.includes("hqdefault")) { i.removeAttribute("srcset"); i.src = `https://i.ytimg.com/vi/${data.video?.code}/hqdefault.jpg`; } }} />
                    ) : null}
                    <span className="t2-play">
                      <Icon name="ui-play" />
                      {data.video.label}
                    </span>
                  </a>
                ) : null}
                {group ? (
                  <a className="ct group" href={group.url} aria-label={`View photo: ${group.alt}`} onClick={(e) => show(e, "group")}>
                    <Image src={group.url} alt={group.alt} width={960} height={720} sizes="260px" />
                  </a>
                ) : null}
                {team ? (
                  <a className="ct team" href={team.url} aria-label={`View photo: ${team.alt}`} onClick={(e) => show(e, "team")}>
                    <Image src={team.url} alt={team.alt} width={1200} height={410} sizes="260px" />
                  </a>
                ) : null}
              </div>
            </figure>
            <div className="t2-text">
              <div
                className="t2-clamp"
                id="t2c"
                ref={clamp}
                onClick={(e) => {
                  if (open || (e.target as HTMLElement).closest("a") || String(window.getSelection())) return;
                  toggle();
                }}
              >
                <div className="t2-body" dangerouslySetInnerHTML={{ __html: data.body ?? "" }} />
              </div>
              <div className="t2-actions" ref={actions}>
                <button className="t2-more" id="t2m" type="button" aria-expanded={open} aria-controls="t2c" onClick={toggle}>
                  <span>{open ? "Show less" : "Read more"}</span>
                  <Icon name="ui-chevron-down" />
                </button>
                {data.link_label && data.link_url ? (
                  <Link className="t2-link" href={data.link_url}>
                    {data.link_label}
                  </Link>
                ) : null}
              </div>
            </div>
          </div>
          {data.badges.length ? (
            <div className="t2-trust">
              <ul className="cred-row" aria-label="Awards and certifications">
                {data.badges.map((b) => (
                  <li key={b.name}>
                    {(() => {
                      const inner = (
                        <>
                          <span className="cimg">{b.image ? <Image src={b.image.url} alt={b.image.alt} width={b.image.width ?? 120} height={b.image.height ?? 120} sizes="56px" /> : null}</span>
                          <span className="ctext">
                            <b>{b.name}</b>
                            {b.description ? <span>{b.description}</span> : null}
                          </span>
                        </>
                      );
                      return b.link ? (
                        <a className="ci" href={b.link} target="_blank" rel="noopener" aria-label={`${b.name} (opens in a new tab)`}>
                          {inner}
                          <Icon name="ui-arrow-right" />
                        </a>
                      ) : (
                        <div className="ci">{inner}</div>
                      );
                    })()}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
