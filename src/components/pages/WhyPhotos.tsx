"use client";

import Image from "next/image";
import { Icon } from "@/icons/Icon";
import { useViewer, type ViewerItem } from "@/components/ui/Viewer";

type Photo = { url: string; alt: string; title: string | null; caption: string | null; width: number | null; height: number | null };
type Video = { code: string; title: string | null };

/** The photos and videos of one reason, in the same tiles as the media of an itinerary day. A click opens them large, one after another; a video's picture comes from YouTube. */
export function WhyPhotos({ photos, videos, title }: { photos: Photo[]; videos: Video[]; title: string }) {
  const viewer = useViewer();
  const items: ViewerItem[] = [
    ...photos.map((p): ViewerItem => ({ kind: "photo", url: p.url, cap: p.caption || p.alt || title })),
    ...videos.map((v): ViewerItem => ({ kind: "video", code: v.code, title: v.title || title })),
  ];
  const tiles = items.length;
  return (
    <div className={`tp-gal3 t${Math.min(4, Math.max(2, tiles))}${videos.length ? " hasv" : ""}${tiles > 4 ? " scrolls" : ""} wr-photos`}>
      {photos.map((p, k) => (
        <button type="button" className="tp-gi" key={p.url} onClick={() => viewer.open(items, k)}>
          <Image src={p.url} alt={p.alt || title} title={p.title ?? undefined} width={p.width ?? 960} height={p.height ?? 720} sizes="(max-width: 760px) 80vw, 300px" />
        </button>
      ))}
      {videos.map((v, k) => (
        <button type="button" className="tp-vtile" key={v.code} aria-label={`Play video: ${v.title || title}`} onClick={() => viewer.open(items, photos.length + k)}>
          {/* maxresdefault has no black bars; a few old videos only have hqdefault */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`https://i.ytimg.com/vi/${v.code}/maxresdefault.jpg`}
            alt={v.title || title}
            width={480}
            height={360}
            loading="lazy"
            onError={(e) => {
              const i = e.currentTarget;
              if (!i.dataset.fb) {
                i.dataset.fb = "1";
                i.src = `https://i.ytimg.com/vi/${v.code}/hqdefault.jpg`;
              }
            }}
          />
          <span className="pl">
            <Icon name="ui-play" />
          </span>
          <span className="vt">Video</span>
        </button>
      ))}
    </div>
  );
}
