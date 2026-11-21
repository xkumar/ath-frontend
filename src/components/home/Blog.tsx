import Image from "next/image";
import Link from "next/link";
import type { BlogData } from "@/lib/home";
import { Icon } from "@/icons/Icon";


/** "Blog from the Himalayas": the newest post large on the left, the next ones in a list beside it. */
export function Blog({ data }: { data: BlogData }) {
  const [feat, ...rest] = data.posts;
  return (
    <section className="bl" aria-labelledby="bl-h">
      <div className="bl-wrap">
        <div className="bl-head">
          <h2 id="bl-h">{data.heading}</h2>
          <Link className="bl-all" href="/blog/" prefetch={false}>
            {data.link_label}
            <Icon name="ui-arrow-right" />
          </Link>
        </div>
        <div className="bl-grid">
          <Link className="bl-feat" href={feat.url} prefetch={false}>
            {feat.image ? <Image src={feat.image} alt={feat.title} width={960} height={640} sizes="(max-width: 900px) 95vw, 700px" /> : null}
            <span className="bl-shade" />
            <span className="bl-cap">
              {feat.category ? <small>{feat.category}</small> : null}
              <b>{feat.title}</b>
            </span>
          </Link>
          {rest.length ? (
            <ul className="bl-list">
              {rest.map((p) => (
                <li key={p.url}>
                  <Link className="bl-row" href={p.url} prefetch={false}>
                    <span className="bl-th">{p.image ? <Image src={p.image} alt={p.title} width={480} height={320} sizes="240px" /> : null}</span>
                    <span className="bl-tx">
                      {p.category ? <small>{p.category}</small> : null}
                      <b>{p.title}</b>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      </div>
    </section>
  );
}
