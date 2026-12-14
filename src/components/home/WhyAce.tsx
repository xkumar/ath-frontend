import type { WhyAceData } from "@/lib/home";
import { WHY_ICONS } from "./whyIcons";
import { Icon } from "@/icons/Icon";

/** "Why choose Ace the Himalaya": an introduction on the left and a grid of illustrated points on the right. */
export function WhyAce({ data }: { data: WhyAceData }) {
  return (
    <section className="why" aria-labelledby="why-h">
      <div className="why-wrap">
        <div className="why-intro">
          {data.eyebrow ? <p className="why-eyebrow">{data.eyebrow}</p> : null}
          <h2 id="why-h">{data.heading}</h2>
          {data.intro ? <p>{data.intro}</p> : null}
          {data.link_label && data.link_url ? (
            <a className="why-link" href={data.link_url} target="_blank" rel="noopener">
              {data.link_label}
              <Icon name="ui-arrow-right" />
            </a>
          ) : null}
        </div>
        <ul className="why-grid">
          {data.points.map((p) => (
            <li key={p.title}>
              <span className="wi">
                <Icon name={`why-${WHY_ICONS.includes(p.icon) ? p.icon : "check"}`} />
              </span>
              <div>
                <h3>{p.title}</h3>
                <p>{p.text}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
