import Image from "next/image";
import Link from "@/components/site/Link";
import { TripGrid } from "@/components/activity/TripGrid";
import { ReadMore } from "@/components/destination/ReadMore";
import { inlineHtml } from "@/lib/inlineHtml";
import { Breadcrumb } from "@/components/pages/Breadcrumb";
import { JsonLd } from "@/components/JsonLd";
import type { ActivityPage } from "@/lib/activities";
import { pageBreadcrumbGraph } from "@/lib/schema";
import { getContacts } from "@/lib/site";
import { SITE_URL } from "@/lib/siteUrl";
import { Icon } from "@/icons/Icon";

/** The landing page of an activity (designed in docs/mockups/activity.html): its regions when it has any, all its trips six at a time, a text with headings and FAQs. */
export async function ActivityView({ a }: { a: ActivityPage }) {
  const site = await getContacts();
  const url = `${SITE_URL}/${a.slug}/`;
  const trail = [...(a.destination ? [{ name: a.destination.name, url: `${SITE_URL}/${a.destination.slug}/` }] : []), ...(a.parent ? [{ name: a.parent.name, url: `${SITE_URL}/${a.parent.slug}/` }] : [])];
  const crumbs = pageBreadcrumbGraph(site, url, a.name, trail);
  const ld = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "CollectionPage", "@id": `${url}#page`, url, name: a.seo.title || a.name, description: a.seo.description || a.lead || undefined, breadcrumb: crumbs ? { "@id": `${url}#breadcrumb` } : undefined },
      ...(a.faqs.length ? [{ "@type": "FAQPage", mainEntity: a.faqs.map((f) => ({ "@type": "Question", name: f.question, acceptedAnswer: { "@type": "Answer", text: f.answer } })) }] : []),
    ],
  };
  return (
    <main className="tp pg" id="top">
      <JsonLd data={ld} />
      <JsonLd data={crumbs} />
      <div className="tp-wrap">
        <Breadcrumb title={a.name} trail={[...(a.destination ? [{ label: a.destination.name, href: `/${a.destination.slug}/` }] : []), ...(a.parent ? [{ label: a.parent.name, href: `/${a.parent.slug}/` }] : [])]} />
        <header className="ds-hero">
          <div className="ds-txt">
            <h1>{a.name}</h1>
            {a.lead ? <p className="ds-lead">{a.lead}</p> : null}
            <ReadMore html={a.body} />
          </div>
          {a.hero ? (
            <div className="ds-img">
              <Image src={a.hero.url} alt={a.hero.alt} width={a.hero.width ?? 960} height={a.hero.height ?? 640} sizes="(max-width: 900px) 95vw, 600px" priority fetchPriority="high" />
            </div>
          ) : null}
        </header>

        {a.regions.items.length ? (
          <section className="tp-sec ds-act ds-feat" aria-labelledby="ac-rg-h">
            <div className="ds-ah">
              <div>
                <h2 id="ac-rg-h">{a.regions.heading}</h2>
                {a.regions.intro ? <p>{a.regions.intro}</p> : null}
              </div>
            </div>
            <ul className="ds-grid rg-grid" aria-label={a.regions.heading}>
              {a.regions.items.map((r) => (
                <li key={r.slug}>
                  <Link className="rg" href={r.url}>
                    <span className="rg-m">{r.image ? <Image src={r.image} alt={r.name} width={720} height={480} sizes="(max-width: 700px) 95vw, 400px" /> : null}</span>
                    <span className="rg-b">
                      <span className="rg-t">
                        <b>{r.name}</b>
                        <small>{`${r.count} ${r.count === 1 ? "trip" : "trips"}`}</small>
                      </span>
                      <span className="go2">
                        <Icon name="ui-arrow-right" />
                      </span>
                    </span>
                    {r.intro ? <span className="rg-p">{r.intro}</span> : null}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        {a.trips.items.length ? (
          <section className={`tp-sec ds-act${a.regions.items.length ? "" : " ds-feat"}`} aria-labelledby="ac-tr-h">
            <div className="ds-ah">
              <div>
                <h2 id="ac-tr-h">{a.trips.heading}</h2>
                <p>{`${a.trips.count} ${a.trips.count === 1 ? "trip" : "trips"}`}</p>
              </div>
            </div>
            <TripGrid trips={a.trips.items} label={a.trips.heading} />
          </section>
        ) : null}

        {a.content.items.length ? (
          <section className="tp-sec ac-content" aria-labelledby="ac-ct-h">
            <h2 id="ac-ct-h">{a.content.heading}</h2>
            <div className="ac-cols">
              {a.content.items.map((c) => (
                <div key={c.title}>
                  <h3 dangerouslySetInnerHTML={inlineHtml(c.title_html, c.title)} />
                  <div className="ds-rich" dangerouslySetInnerHTML={{ __html: c.text }} />
                </div>
              ))}
            </div>
          </section>
        ) : null}

        {a.faqs.length ? (
          <section className="tp-sec ac-faq ds-faq" aria-labelledby="ac-fq-h">
            <h2 id="ac-fq-h">{`${a.name} FAQs`}</h2>
            <div className="ac-fqs">
              {a.faqs.map((f) => (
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
    </main>
  );
}
