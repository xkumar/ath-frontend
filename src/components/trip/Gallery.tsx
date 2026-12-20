"use client";

import Image from "next/image";
import { useViewer, type ViewerItem } from "@/components/ui/Viewer";
import { Icon } from "@/icons/Icon";
import type { Trip } from "@/lib/types";

/** The photo grid at the top of a trip page. Clicking a photo (or "See all photos") opens the viewer on the full list. */
export function Gallery({ t }: { t: Trip }) {
  const viewer = useViewer();
  const g = t.gallery.slice(0, 5);
  if (!g.length) return null;
  const alt = (p: Trip["gallery"][number], i: number) => p.alt || `${t.title} photo ${i + 1}`;
  // the lightbox shows the photos of the Photos tab first, then the photos and videos of the itinerary from day 1 onward
  const items: ViewerItem[] = t.gallery.map((p, i) => ({ kind: "photo" as const, url: p.url, cap: p.caption || p.alt || `${t.title} photo ${i + 1}` }));
  const seen = new Set(items.map((x) => (x.kind === "photo" ? x.url : "")));
  for (const d of [...t.itinerary].sort((a, b) => a.day - b.day)) {
    const day = `Day ${d.day}: ${d.title}`;
    for (const p of d.photos) {
      if (seen.has(p.url)) continue;   // a photo already shown is not repeated
      seen.add(p.url);
      items.push({ kind: "photo", url: p.url, cap: p.caption || p.alt ? `Day ${d.day} · ${p.caption || p.alt}` : day });   // the photo's own caption, else the day's title
    }
    for (const v of d.videos ?? []) items.push({ kind: "video", code: v.code, title: `${day}${v.title ? ` · ${v.title}` : ""}` });
  }
  const seeAll = (extra = "") => <button className={`tp-all${extra}`} type="button" onClick={() => viewer.open(items, 0)} ><Icon name="ui-gallery" />See all photos</button>;

  return (
    <section className="tp-gal" aria-label="Photos">
      <div className="g0w">
        <a
          className="g0"
          href="#"
          onClick={(e) => {
            e.preventDefault();
            viewer.open(items, 0);
          }}
        >
          <Image src={g[0].url} alt={alt(g[0], 0)} title={g[0].title ?? undefined} fill preload loading="eager" fetchPriority="high" sizes="(max-width: 760px) 100vw, 600px" />
        </a>
        {seeAll()}
      </div>
      {g.slice(1).map((p, i) => (
        <a
          key={p.url}
          className={`g${i + 1}`}
          href="#"
          onClick={(e) => {
            e.preventDefault();
            viewer.open(items, i + 1);
          }}
        >
          <Image src={p.url} alt={alt(p, i + 1)} title={p.title ?? undefined} fill sizes="(max-width: 760px) 25vw, 300px" />
        </a>
      ))}
      {g.length > 1 && seeAll(" tp-all-last")}
    </section>
  );
}
