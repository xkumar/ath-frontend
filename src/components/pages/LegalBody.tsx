"use client";

import Image from "next/image";
import { useViewer } from "@/components/ui/Viewer";
import { Icon } from "@/icons/Icon";

type Pic = { url: string; alt: string; caption: string; width: number | null; height: number | null };
type Group = { id: string; heading: string; photos: Pic[] };

/** The jump links and the grids of documents. A click on a document opens it large, with previous / next within its group. */
export function LegalBody({ groups }: { groups: Group[] }) {
  const viewer = useViewer();
  return (
    <>
      {groups.length > 1 ? (
        <nav className="lg-jump" aria-label="Jump to">
          {groups.map((g) => (
            <a key={g.id} href={`#${g.id}`}>
              {g.heading} <b>{g.photos.length}</b>
            </a>
          ))}
        </nav>
      ) : null}
      {groups.map((g) => {
        const items = g.photos.map((p) => ({ kind: "photo" as const, url: p.url, cap: p.caption }));
        return (
          <section className="lg-sec" id={g.id} aria-labelledby={`${g.id}-h`} key={g.id}>
            <h2 id={`${g.id}-h`}>{g.heading}</h2>
            <ul className="lg-grid">
              {g.photos.map((p, i) => (
                <li className="lgc" key={p.url}>
                  <button type="button" aria-label={`View: ${p.caption}`} onClick={() => viewer.open(items, i)}>
                    <span className="lgp">
                      <Image src={p.url} alt={p.alt || p.caption} width={p.width ?? 800} height={p.height ?? 1000} sizes="(max-width: 640px) 45vw, 260px" />
                    </span>
                    <span className="lgn">{p.caption}</span>
                    <Icon className="lgz" name="ui-zoom" />
                  </button>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </>
  );
}
