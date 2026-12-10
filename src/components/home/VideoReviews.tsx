"use client";

import Image from "next/image";
import Link from "@/components/site/Link";
import { useRef } from "react";
import { useViewer } from "@/components/ui/Viewer";
import type { VideoReviewsData } from "@/lib/home";
import { useRail } from "./useRail";
import { Icon } from "@/icons/Icon";

/** "They Aced It!": a dark band with a rail of video review thumbnails; a click plays the video in the pop-up. */
export function VideoReviews({ data }: { data: VideoReviewsData }) {
  const viewer = useViewer();
  const track = useRef<HTMLDivElement>(null);
  const { bar, jump } = useRail(track, ".vcard");
  return (
    <section className="vr" aria-labelledby="vr-h">
      <div className="vr-wrap">
        <div className="vr-head">
          <div>
            <h2 id="vr-h">{data.heading}</h2>
            {data.subheading ? <p>{data.subheading}</p> : null}
          </div>
          <div className="vr-ctl">
            <button className="rb" id="vprev" type="button" aria-label="Previous video reviews" disabled={bar.prev} onClick={() => jump(-1)}>
              <Icon name="ui-chevron-left" />
            </button>
            <button className="rb" id="vnext" type="button" aria-label="Next video reviews" disabled={bar.next} onClick={() => jump(1)}>
              <Icon name="ui-chevron-right" />
            </button>
          </div>
        </div>
        <div className="vtrack" id="vtrack" role="list" tabIndex={0} aria-label="Video reviews" ref={track}>
          {data.items.map((v) => (
            <div className="vcard" role="listitem" key={v.code}>
              <div className="vopen">
                <button className="vhit" type="button" aria-label={`Play video review: ${v.title}${v.trip ? `, ${v.trip}` : ""}`} onClick={() => viewer.open([{ kind: "video", code: v.code, title: `${v.title} - video review` }])} />
                <span className="vthumb">
                  <Image src={v.thumbnail ?? `https://i.ytimg.com/vi/${v.code}/hqdefault.jpg`} alt={v.title} width={600} height={338} sizes="(max-width: 700px) 85vw, 312px" unoptimized={!v.thumbnail} />
                  <span className="vplay">
                    <Icon name="ui-play" />
                  </span>
                </span>
                <p className="vname" title={v.title}>
                  {v.title}
                </p>
                {v.trip ? (
                  <span className="vtrip" title={v.trip}>
                    {v.trip}
                  </span>
                ) : null}
              </div>
            </div>
          ))}
          <Link className="vcard vmore" role="listitem" href="/video-reviews/">
            <span className="vmtxt">
              <b>View all video reviews</b>
              <span>Watch more travellers tell their story in their own words.</span>
            </span>
            <span className="vgo">
              <Icon name="ui-arrow-right" />
            </span>
          </Link>
        </div>
        <div className="vprog" aria-hidden="true">
          <i style={{ width: `${bar.width}%`, left: `${bar.left}%` }} />
        </div>
      </div>
    </section>
  );
}
