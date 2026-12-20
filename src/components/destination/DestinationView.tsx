import Image from "next/image";
import Link from "@/components/site/Link";
import type { CSSProperties } from "react";
import { Blog } from "@/components/home/Blog";
import { TripCardView } from "@/components/home/TripCard";
import { Breadcrumb } from "@/components/pages/Breadcrumb";
import { ScrollRow } from "@/components/trip/ScrollRow";
import { ReadMore } from "@/components/destination/ReadMore";
import { inlineHtml } from "@/lib/inlineHtml";
import { JsonLd } from "@/components/JsonLd";
import type { TripCard } from "@/lib/home";
import type { DestinationPage } from "@/lib/destinations";
import { AV, SITES } from "@/lib/tripHtml";
import { pageBreadcrumbGraph } from "@/lib/schema";
import { getContacts } from "@/lib/site";
import { SITE_URL } from "@/lib/siteUrl";
import { Icon } from "@/icons/Icon";

const Grid = ({ trips, label }: { trips: TripCard[]; label: string }) => (
  <div className="ds-grid" role="list" aria-label={label}>
    {trips.map((t, i) => (
      <TripCardView key={t.slug} t={t} i={i} />
    ))}
  </div>
);

/** The landing page of a destination (designed in docs/mockups/destination-bhutan.html): trips as plain card grids. */
export async function DestinationView({ d }: { d: DestinationPage }) {
  const url = `${SITE_URL}/${d.slug}/`;
  const crumbs = pageBreadcrumbGraph(await getContacts(), url, d.name);
  const ld = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "CollectionPage", "@id": `${url}#page`, url, name: d.seo.title || d.name, description: d.seo.description || d.lead || undefined, about: { "@type": "Country", name: d.name }, breadcrumb: crumbs ? { "@id": `${url}#breadcrumb` } : undefined },
      ...(d.faqs.length ? [{ "@type": "FAQPage", mainEntity: d.faqs.map((f) => ({ "@type": "Question", name: f.question, acceptedAnswer: { "@type": "Answer", text: f.answer } })) }] : []),
    ],
  };
  return (
    <main className="tp pg" id="top">
      <JsonLd data={ld} />
      <JsonLd data={crumbs} />
      <div className="tp-wrap">
        <Breadcrumb title={d.name} />
        <header className="ds-hero">
          <div className="ds-txt">
            <h1>{`${d.name} Tours and Travel Packages`}</h1>
            {d.lead ? <p className="ds-lead">{d.lead}</p> : null}
            <ReadMore html={d.body} />
          </div>
          {d.hero ? (
            <div className="ds-img">
              <Image src={d.hero.url} alt={d.hero.alt} width={d.hero.width ?? 960} height={d.hero.height ?? 640} sizes="(max-width: 900px) 95vw, 600px" priority fetchPriority="high" />
            </div>
          ) : null}
        </header>

        {d.featured.length ? (
          <section className="tp-sec ds-act ds-feat" aria-labelledby="ds-ft-h">
            <div className="ds-ah">
              <div>
                <h2 id="ds-ft-h">{`Featured ${d.name} tours and travel packages`}</h2>
                <p>{`Our most popular ways to see ${d.name}.`}</p>
              </div>
            </div>
            <Grid trips={d.featured} label={`Featured ${d.name} tours`} />
          </section>
        ) : null}

        {d.activities.map((a) => (
          <section className="tp-sec ds-act" id={`act-${a.slug}`} aria-labelledby={`act-${a.slug}-h`} key={a.slug}>
            <div className="ds-ah">
              <div>
                <h2 id={`act-${a.slug}-h`}>{a.name}</h2>
                {a.intro ? <p>{a.intro}</p> : null}
              </div>
              <div className="ds-ar">
                <Link className="ds-all" href={a.url}>
                  {`View all ${a.count} ${a.count === 1 ? "trip" : "trips"}`}
                  <Icon name="ui-arrow-right" />
                </Link>
              </div>
            </div>
            <Grid trips={a.trips} label={a.name} />
          </section>
        ))}
      </div>

      <div className="tp-wrap">
        {d.reviews.length ? (
          <section className="tp-sec ds-rvs" id="ds-reviews" aria-labelledby="dr-h">
            <ScrollRow className="rtrack" label={`${d.name} tour reviews`} head={{ id: "dr-h", title: `${d.name} tour reviews` }}
              intro={
                <p className="tp-ptxt">
                  Full and frank reviews from travellers who have joined Ace the Himalaya before.{" "}
                  <Link className="rv-all" href="/reviews/">
                    Read all our reviews
                    <Icon name="ui-arrow-right" />
                  </Link>
                </p>
              }>
              {d.reviews.map((r, i) => {
                const ini = r.name.split(/\s+/).map((w) => w[0]).join("").slice(0, 2).toUpperCase();
                const site = SITES[r.source];
                const body = r.body.length > 140 ? r.body.slice(0, 140).trimEnd() + "…" : r.body;
                return (
                  <article className="rcard" style={{ "--i": i, "--sc": site?.color ?? "var(--gold)" } as CSSProperties} role="listitem" key={i}>
                    {site ? (
                      <span className="rsrc" title={site.name} role="img" aria-label={`${site.name} review`}>
                        <Icon name={site.icon} />
                      </span>
                    ) : null}
                    <div className="ruser">
                      <span className="rav" style={{ "--av": AV[i % AV.length] } as CSSProperties} aria-hidden="true">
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
        ) : null}

        {d.guide.items.length ? (
          <section className="tp-sec ds-guide" aria-labelledby="dg-h">
            <h2 id="dg-h">{`${d.name} travel guide`}</h2>
            {d.guide.intro ? <div className="ds-gl ds-rich" dangerouslySetInnerHTML={{ __html: d.guide.intro }} /> : null}
            <div className="dg-list">
              {d.guide.items.map((g) => (
                <details className="dg-i" key={g.title}>
                  <summary>
                    <span className="dg-ic">{g.icon ? <Icon name={g.icon} /> : null}</span>
                    <h3 dangerouslySetInnerHTML={inlineHtml(g.title_html, g.title)} />
                  </summary>
                  <div className="dg-t ds-rich" dangerouslySetInnerHTML={{ __html: g.text }} />
                </details>
              ))}
            </div>
          </section>
        ) : null}

        {d.faqs.length ? (
          <section className="tp-sec ac-faq ds-faq" aria-labelledby="dg-fq-h">
            <h2 id="dg-fq-h">{`${d.name} travel FAQs`}</h2>
            <div className="ac-fqs">
              {d.faqs.map((f) => (
                <details className="fq" key={f.question}>
                  <summary>
                    <span dangerouslySetInnerHTML={inlineHtml(f.question_html, f.question)} />
                    <Icon name="ui-plus" />
                  </summary>
                  <div className="ds-rich" dangerouslySetInnerHTML={{ __html: f.answer }} />
                </details>
              ))}
            </div>
          </section>
        ) : null}
      </div>

      {d.blog.length ? <Blog data={{ heading: `${d.name} travel blogs`, link_label: "View all blogs", posts: d.blog }} /> : null}
    </main>
  );
}
