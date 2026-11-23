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
  const reviews = r.count ? `${r.count} reviews in TripAdvisor` : null;
  return (
    <header className="tp-head">
      <div className="tp-title">
        <h1 className={t.display_title.length > 56 ? "tp-h1-s" : t.display_title.length > 44 ? "tp-h1-m" : undefined}>{t.display_title}</h1>
        {r.show ? (
          <p className="tp-rate">
            {reviews ? (
              <span className="tp-ta">
                <Icon name="ui-ta-bubbles" className="tp-bub" />
                {r.url ? (
                  <a href={r.url} target="_blank" rel="noopener noreferrer">
                    {reviews}
                  </a>
                ) : (
                  <span>{reviews}</span>
                )}
              </span>
            ) : null}
            <span className="tp-rec">
              <Icon name="ui-heart-badge" />
              Recommended by 99% of travelers
            </span>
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
        <span className={`cpill t-${t.group.enabled ? "both" : "private"}`}>
          <Icon name={t.group.enabled ? "ui-group" : "ui-person"} />
          {t.group.enabled ? "Group & Private" : "Private"}
        </span>
      </div>
    </header>
  );
}
