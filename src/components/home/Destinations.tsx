import Image from "next/image";
import Link from "next/link";
import type { DestinationsData } from "@/lib/home";
import { Icon } from "@/icons/Icon";

/** "Journey to the Himalayan Lands": a large photo card for each destination. */
export function Destinations({ data }: { data: DestinationsData }) {
  return (
    <section className="dst" aria-labelledby="dst-h">
      <div className="dst-wrap">
        <div className="dst-head">
          <h2 id="dst-h">{data.heading}</h2>
          {data.intro ? <p>{data.intro}</p> : null}
        </div>
        <ul className="dc-grid">
          {data.tiles.map((t) => (
            <li key={t.url}>
              <Link className="dc" href={t.url} prefetch={false}>
                {t.image ? <Image src={t.image.url} alt={t.name} width={960} height={640} sizes="(max-width: 800px) 95vw, 400px" /> : null}
                <span className="dc-shade" />
                <span className="dc-top">
                  <span className="dc-count">
                    {t.trips} {t.trips === 1 ? "trip" : "trips"}
                  </span>
                </span>
                <span className="dc-bot">
                  <span className="dc-txt">
                    <b>{t.name}</b>
                    {t.activities.length ? <small>{t.activities.join(" · ")}</small> : null}
                  </span>
                  <span className="dc-go">
                    <Icon name="ui-arrow-right" />
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
