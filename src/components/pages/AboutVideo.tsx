"use client";

import Image from "next/image";
import { useViewer } from "@/components/ui/Viewer";
import { Icon } from "@/icons/Icon";

/** The video picture with its play button: opens the YouTube video in the site's own viewer. */
export function AboutVideo({ code, title, thumb, priority = true }: { code: string; title: string; priority?: boolean; thumb: { url: string; alt: string; width: number | null; height: number | null } | null }) {
  const viewer = useViewer();
  return (
    <button type="button" className="ab-vid" aria-label={`Play video: ${title}`} onClick={() => viewer.open([{ kind: "video", code, title }])}>
      {thumb ? <Image src={thumb.url} alt={thumb.alt || title} width={thumb.width || 960} height={thumb.height || 540} sizes="(max-width: 900px) 95vw, 640px" quality={90} priority={priority} /> : <img loading={priority ? "eager" : "lazy"} src={`https://i.ytimg.com/vi/${code}/maxresdefault.jpg`} alt={title} onError={(e) => { const i = e.currentTarget; if (!i.dataset.fb) { i.dataset.fb = "1"; i.src = `https://i.ytimg.com/vi/${code}/hqdefault.jpg`; } }} />}
      <span className="ab-play">
        <Icon name="ui-play" />
      </span>
    </button>
  );
}
