import { num } from "@/lib/tripHtml";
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
  const parts: React.ReactNode[] = [];
  if (r.show && r.count) {
    parts.push(
      <span key="ta" className="tp-ta">
        <Icon name="brand-tripadvisor" />
        <span className="tp-stars" aria-hidden="true">
          {Array.from({ length: 5 }, (_, i) => (
            <Icon key={i} name="ui-star" />
          ))}
        </span>
        <b>{num(r.count)} reviews</b> on Tripadvisor
      </span>,
    );
  }
  if (r.show) {
    parts.push(
      <span key="rec">
        Recommended by <b>99%</b> of travellers
      </span>,
    );
  }
  return (
    <header className="tp-head">
      <div className="tp-title">
        <h1 className={t.display_title.length > 56 ? "tp-h1-s" : t.display_title.length > 44 ? "tp-h1-m" : undefined}>{t.display_title}</h1>
        {parts.length ? (
          <p className="tp-rate">
            {parts.flatMap((p, i) => (i ? [<span key={`d${i}`} className="tp-dot" aria-hidden="true" />, p] : [p]))}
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
