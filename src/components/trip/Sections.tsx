import Image from "next/image";
import Link from "@/components/site/Link";
import { DiscountTable } from "@/components/trip/Interactive";
import { ScrollRow } from "@/components/trip/ScrollRow";
import { GoLink } from "@/components/ui/GoLink";
import { InquireLink } from "@/components/forms/InquireLink";
import { AV, INC_ICON_ORDER, listItems, num, rich, SITES } from "@/lib/tripHtml";
import type { Trip } from "@/lib/types";
import { Icon } from "@/icons/Icon";
import { sitePath } from "@/lib/media";

const html = (h: string) => ({ __html: rich(h) });
const groupIcon = (key: string) => `inc-${INC_ICON_ORDER.includes(key) ? key : INC_ICON_ORDER[0]}`;
const Usd = ({ n }: { n: number }) => (
  <b>
    <i>USD</i>
    {num(n)}
  </b>
);

export function Inclusions({ t }: { t: Trip }) {
  const inc = t.inclusions;
  const ex = listItems(inc.excludes.html);
  if (!inc.groups.length && !ex.length) return null;
  return (
    <section className="tp-sec" id="tp-inclusions" aria-labelledby="tp-in-h">
      <h2 id="tp-in-h">{inc.title ?? "Inclusions"}</h2>
      <div className="tp-ig-grid">
        {inc.groups.map((g) => (
          <div className="tp-ig" key={g.name}>
            <h3>
              <span className="hi">
                <Icon name={groupIcon(g.icon)} />
              </span>
              {g.name}
            </h3>
            <ul>
              {listItems(g.html).map((x, i) => (
                <li key={i}>
                  <Icon name="ui-check" />
                  <span dangerouslySetInnerHTML={{ __html: rich(x) }} />
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      {ex.length ? (
        <>
          <h2 className="tp-h2b">{inc.excludes.title || "Price excludes"}</h2>
          <div className="tp-exc">
            <ul className="tp-exl">
              {ex.map((x, i) => (
                <li key={i}>
                  <Icon name="ui-close" />
                  <span dangerouslySetInnerHTML={{ __html: rich(x) }} />
                </li>
              ))}
            </ul>
          </div>
        </>
      ) : null}
    </section>
  );
}

export function Different({ t }: { t: Trip }) {
  if (!t.different.items.length) return null;
  return (
    <section className="tp-sec" id="tp-different" aria-labelledby="tp-df-h">
      <div className="tp-sh">
        <h2 id="tp-df-h">{t.different.title}</h2>
      </div>
      <div className="tp-diff">
        {t.different.items.map((i, k) => (
          <div className="tp-dfi" key={k}>
            <div className="tp-dfh">
              {i.icon ? (
                <span className="tp-dfic">
                  <Image src={sitePath(i.icon.url)} alt={i.title} width={40} height={40} unoptimized />
                </span>
              ) : null}
              <h3>{i.title}</h3>
            </div>
            <div className="tp-dfb" dangerouslySetInnerHTML={html(i.html)} />
          </div>
        ))}
      </div>
    </section>
  );
}

export function Reviews({ t }: { t: Trip }) {
  if (!t.reviews.length) return null;
  return (
    <section className="tp-sec" id="tp-reviews" aria-labelledby="tp-rv-h">
      <div className="tp-sh">
        <h2 id="tp-rv-h">Traveller reviews</h2>
        <Link className="rv-all" href="/reviews/">
          Read all reviews
          <Icon name="ui-arrow-right" />
        </Link>
      </div>
      <p className="tp-ptxt">Full and frank reviews from travellers who have joined Ace the Himalaya before.</p>
      <ScrollRow className="rtrack" label="Traveller reviews">
        {t.reviews.map((r, i) => {
          const ini = r.name
            .split(/\s+/)
            .map((w) => w[0])
            .join("")
            .slice(0, 2)
            .toUpperCase();
          const site = SITES[r.source];
          const body = r.body.length > 140 ? r.body.slice(0, 140).trimEnd() + "…" : r.body;
          return (
            <article className="rcard" style={{ "--i": i, "--sc": site?.color ?? "var(--gold)" } as React.CSSProperties} role="listitem" key={i}>
              {site ? (
                <span className="rsrc" title={site.name} role="img" aria-label={`${site.name} review`}>
                  <Icon name={site.icon} />
                </span>
              ) : null}
              <div className="ruser">
                <span className="rav" style={{ "--av": AV[i % AV.length] } as React.CSSProperties} aria-hidden="true">
                  <b>{ini}</b>
                </span>
                <div className="rwho">
                  <b>{r.name}</b>
                  <div className="stars" role="img" aria-label={`${r.rating} out of 5 stars`}>
                    {Array.from({ length: r.rating }, (_, k) => (
                      <Icon key={k} name="ui-star" />
                    ))}
                  </div>
                </div>
              </div>
              {r.title ? <h3>{r.title}</h3> : null}
              <p>{body}</p>
            </article>
          );
        })}
      </ScrollRow>
    </section>
  );
}

const endsOn = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

/** The offer picked for the trip in the admin, shown inside the price card. */
function OfferBlock({ o }: { o: NonNullable<Trip["offer"]> }) {
  return (
    <div className="tp-offer">
      <div className="tp-offer-h">
        <Icon name="ui-tag" />
        <b>{o.title}</b>
      </div>
      {o.description ? <p>{o.description}</p> : null}
      <small>
        Offer ends {endsOn(o.ends_at)}
        {o.code ? (
          <>
            {" · Use code "}
            <b>{o.code}</b>
          </>
        ) : null}
      </small>
    </div>
  );
}

export function Side({ t }: { t: Trip }) {
  const p = t.price;
  const pill = (
    <span className={`cpill tp-gp t-${t.group.enabled ? "both" : "private"}`}>
      <Icon name={t.group.enabled ? "ui-group" : "ui-person"} />
      {t.group.enabled ? "Group & Private" : "Private"}
    </span>
  );
  return (
    <aside className="tp-side" aria-label="Booking">
      <div className="tp-book" id="tp-book">
        {p.from !== null ? pill : null}
        {p.from !== null ? (
          <div className="tp-price">
            <small>{p.group_pricing ? "From" : "Price"}</small>
            {p.old_from ? (
              <div className="tp-was-row">
                <s className="tp-was">USD {p.old_from.toLocaleString("en-US")}</s>
                {t.offer?.discount ? <em className="tp-off">{t.offer.discount}</em> : null}
              </div>
            ) : null}
            <div className="tp-pr">
              <Usd n={p.from} />
              <span>per person</span>
            </div>
          </div>
        ) : (
          <div className="tp-por">
            <div className="tp-price">
              <b className="por">Price on request</b>
            </div>
            {pill}
          </div>
        )}
        {t.offer ? <OfferBlock o={t.offer} /> : null}
        {p.tiers.length > 1 ? <DiscountTable tiers={t.offer ? p.offer_tiers : p.tiers} /> : null}
        {t.price_note ? (
          <p className="tp-bnote" id="tp-bnote">
            {t.price_note}
          </p>
        ) : null}
        <GoLink id="tp-departures" className="tp-btn gold">
          Check availability
        </GoLink>
        <InquireLink className="tp-btn line">
          Inquire now
        </InquireLink>
        {t.trust_signals.length ? (
          <ul className="tp-trust">
            {t.trust_signals.map((x, i) => (
              <li key={i}>
                <Icon name="ui-check" />
                {x}
              </li>
            ))}
          </ul>
        ) : null}
      </div>
      {t.contact ? (
        <div className="tp-ask">
          <Icon name="ui-chat" />
          <div>
            <b>Questions about this trip?</b>
            <a href={t.contact.whatsapp_url ?? `tel:${t.contact.tel}`} {...(t.contact.whatsapp_url ? { target: "_blank", rel: "noopener" } : {})}>
              {t.contact.whatsapp_url ? "WhatsApp" : "Call"} {t.contact.phone}
            </a>
          </div>
        </div>
      ) : null}
      {t.show_pdf === false ? null : (
        <a className="tp-btn line tp-pdf" href={`/api/trips/${t.slug}/pdf/`} download rel="nofollow">
          <Icon name="ui-download" />
          Download PDF
        </a>
      )}
    </aside>
  );
}
