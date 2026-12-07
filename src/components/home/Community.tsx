import Link from "@/components/site/Link";
import type { CommunityData } from "@/lib/home";
import { Icon } from "@/icons/Icon";
import { CommunityPhotos } from "./CommunityPhotos";

const external = (url: string) => /^https?:\/\//i.test(url);

/** "Community support": an introduction with two buttons beside a grid of photos, and the major works below, each with an icon. */
export function Community({ data }: { data: CommunityData }) {
  const button = (b: { label: string; url: string }, kind: "pri" | "sec") => {
    const inside = (
      <>
        {b.label}
        <Icon name="ui-arrow-right" />
      </>
    );
    return external(b.url) ? (
      <a className={`cmn-btn ${kind}`} href={b.url} target="_blank" rel="noopener noreferrer">
        {inside}
      </a>
    ) : (
      <Link className={`cmn-btn ${kind}`} href={b.url}>
        {inside}
      </Link>
    );
  };
  return (
    <section className="cmn" aria-labelledby="cmn-h">
      <div className="cmn-wrap">
        <div className="cmn-head">
          <div className="cmn-txt">
            {data.eyebrow ? <p className="cmn-eyebrow">{data.eyebrow}</p> : null}
            <h2 id="cmn-h">{data.heading}</h2>
            {data.intro ? <div className="cmn-lede" dangerouslySetInnerHTML={{ __html: data.intro }} /> : null}
            {data.button || data.button2 ? (
              <div className="cmn-links">
                {data.button ? button(data.button, "pri") : null}
                {data.button2 ? button(data.button2, "sec") : null}
              </div>
            ) : null}
          </div>
          {data.photos.length ? <CommunityPhotos photos={data.photos} /> : null}
        </div>
        <ul className="cmn-grid">
          {data.items.map((it, i) => (
            <li className="cmn-card" key={i}>
              <span className="cmn-ic" aria-hidden="true">
                <Icon name={it.icon} />
              </span>
              <p dangerouslySetInnerHTML={{ __html: it.html }} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
