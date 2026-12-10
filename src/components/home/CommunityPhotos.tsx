"use client";

import Image from "next/image";
import { useViewer } from "@/components/ui/Viewer";

type Photo = { url: string; alt: string };

/** The photo grid of "Community support". A click opens the photos in the same pop-up as the trip page (arrows, keys, swipe). */
export function CommunityPhotos({ photos }: { photos: Photo[] }) {
  const viewer = useViewer();
  const items = photos.map((p) => ({ kind: "photo" as const, url: p.url, cap: p.alt }));
  return (
    <div className="cmn-mosaic">
      {photos.map((p, i) => (
        <figure key={p.url}>
          <button type="button" aria-label={`Open photo ${i + 1} of ${photos.length}${p.alt ? `: ${p.alt}` : ""}`} onClick={() => viewer.open(items, i)}>
            <Image src={p.url} alt={p.alt} fill sizes="(max-width: 560px) 45vw, (max-width: 860px) 24vw, 170px" loading={i < 2 ? "eager" : "lazy"} />
          </button>
        </figure>
      ))}
    </div>
  );
}
