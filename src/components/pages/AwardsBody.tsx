"use client";

import Image from "next/image";
import type { CSSProperties } from "react";
import { useViewer, type ViewerItem } from "@/components/ui/Viewer";

type Pic = { url: string; alt: string; caption: string; width: number | null; height: number | null };
type Award = { label: string; title: string; text: string; featured: boolean; photos: Pic[] };
type C = {
  awards_label: string;
  local_show?: boolean;
  local_label?: string;
  local_heading: string;
  local_text?: string;
  community_show?: boolean;
  community_heading: string;
  community_text?: string;
};

const ratio = (p: Pic) => (p.width && p.height ? p.width / p.height : 4 / 3);

/** The awards, the local awards and the letters of appreciation. A click on any picture opens it large, with previous / next within its group. */
export function AwardsBody({ c, awards, local, community }: { c: C; awards: Award[]; local: Pic[]; community: Pic[] }) {
  const viewer = useViewer();
  const awardItems: ViewerItem[] = awards.flatMap((a) => a.photos.map((p): ViewerItem => ({ kind: "photo", url: p.url, cap: a.title })));
  const localItems: ViewerItem[] = local.map((p) => ({ kind: "photo", url: p.url, cap: p.caption }));
  const commItems: ViewerItem[] = community.map((p) => ({ kind: "photo", url: p.url, cap: p.caption }));
  let n = 0;
  const showLocal = c.local_show !== false && local.length > 0;
  const showComm = c.community_show !== false && community.length > 0;
  const jump = [
    awards.length ? { href: "#aw-ta", label: c.awards_label } : null,
    showLocal ? { href: "#aw-loc", label: c.local_heading } : null,
    showComm ? { href: "#aw-com", label: c.community_heading } : null,
  ].filter(Boolean) as { href: string; label: string }[];

  return (
    <>
      {jump.length > 1 ? (
        <nav className="aw-jump" aria-label="Jump to">
          {jump.map((j) => (
            <a key={j.href} href={j.href}>
              {j.label}
            </a>
          ))}
        </nav>
      ) : null}

      {awards.length ? (
        <section className="aw-sec" id="aw-ta" aria-label={c.awards_label}>
          <div className="aw-list">
            {awards.map((a) => (
              <article className={`aw-e${a.featured ? " feat" : ""}`} key={a.title}>
                <div className="aw-tx">
                  {a.label ? <span className="aw-y">{a.label}</span> : null}
                  <h2>{a.title}</h2>
                  {a.text ? <p>{a.text}</p> : null}
                </div>
                {a.photos.length ? (
                  <div className="aw-ph">
                    {a.photos.map((p) => {
                      const i = n++;
                      return (
                        <button type="button" className="aw-i" style={{ "--r": ratio(p) } as CSSProperties} key={p.url} aria-label={`View: ${a.title}`} onClick={() => viewer.open(awardItems, i)}>
                          <Image src={p.url} alt={p.alt || a.title} width={p.width ?? 1200} height={p.height ?? 900} sizes="(max-width: 800px) 70vw, 300px" />
                        </button>
                      );
                    })}
                  </div>
                ) : null}
              </article>
            ))}
          </div>
        </section>
      ) : null}

      {showLocal ? (
        <section className="aw-sec" id="aw-loc" aria-labelledby="aw-loc-h">
          <article className="aw-e stack">
            <div className="aw-tx">
              {c.local_label ? <span className="aw-y">{c.local_label}</span> : null}
              <h2 id="aw-loc-h">{c.local_heading}</h2>
              {c.local_text ? <p>{c.local_text}</p> : null}
            </div>
            <div className="aw-ph tall">
              {local.map((p, i) => (
                <button type="button" className="aw-i" style={{ "--r": ratio(p) } as CSSProperties} key={p.url} aria-label={`View: ${p.caption}`} onClick={() => viewer.open(localItems, i)}>
                  <Image src={p.url} alt={p.alt || p.caption} width={p.width ?? 1200} height={p.height ?? 900} sizes="(max-width: 640px) 100vw, 420px" />
                </button>
              ))}
            </div>
          </article>
        </section>
      ) : null}

      {showComm ? (
        <section className="aw-sec aw-simple" id="aw-com" aria-labelledby="aw-com-h">
          <h2 id="aw-com-h">{c.community_heading}</h2>
          {c.community_text ? <p>{c.community_text}</p> : null}
          <ul className="aw-grid">
            {community.map((p, i) => (
              <li key={p.url}>
                <button type="button" aria-label={`View: ${p.caption}`} onClick={() => viewer.open(commItems, i)}>
                  <span className="awd">
                    <Image src={p.url} alt={p.alt || p.caption} width={p.width ?? 800} height={p.height ?? 1000} sizes="(max-width: 640px) 45vw, 260px" />
                  </span>
                  <span className="awn">{p.caption}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </>
  );
}
