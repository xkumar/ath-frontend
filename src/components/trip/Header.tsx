import { Icon } from "@/icons/Icon";
import type { Trip } from "@/lib/types";

export function Crumbs({ t }: { t: Trip }) {
  return (
    <nav className="tp-crumbs" aria-label="Breadcrumb">
      <ol>
        <li>
          <a href={`/${t.destination.slug}/`}>{t.destination.name}</a>
        </li>
        {t.activity ? (
          <li>
            <a href={`/${t.activity.slug}/`}>{t.activity.name}</a>
          </li>
        ) : null}
      </ol>
    </nav>
  );
}

export function Head({ t }: { t: Trip }) {
  const r = t.rating;
  const sources = [
    { icon: "brand-tripadvisor", name: "Tripadvisor", count: r.count, url: r.url },
    { icon: "brand-google", name: "Google", count: r.google_count, url: r.google_url },
  ].filter((s) => s.count);
  return (
    <header className="tp-head">
      <div className="tp-title">
        <h1 className={t.display_title.length > 56 ? "tp-h1-s" : t.display_title.length > 44 ? "tp-h1-m" : undefined}>{t.display_title}</h1>
        {r.show && sources.length ? (
          <p className="tp-rate">
            {sources.map((s) => {
              const text = `${Number(s.count).toLocaleString("en-US")} reviews on ${s.name}`;
              return (
                <span className="tp-ta" key={s.name}>
                  <Icon name={s.icon} />
                  {s.name === "Google" ? (
                    <span className="tp-stars" role="img" aria-label="Rated 5 out of 5 stars">
                      {[1, 2, 3, 4, 5].map((k) => (
                        <Icon key={k} name="ui-star" />
                      ))}
                    </span>
                  ) : (
                    <Icon name="ui-ta-bubbles" className="tp-bub" role="img" aria-hidden={false} aria-label="Rated 5 out of 5 bubbles" />
                  )}
                  {s.url ? (
                    <a href={s.url} target="_blank" rel="noopener noreferrer">
                      {text}
                    </a>
                  ) : (
                    <span>{text}</span>
                  )}
                </span>
              );
            })}
          </p>
        ) : null}
      </div>
      <div className="tp-badges">
        {t.travelers_choice ? (
          <span className="tp-award">
            <Icon name="ui-award" />
            Travellers’ Choice · Best of the Best 2026
          </span>
        ) : null}
      </div>
    </header>
  );
}
