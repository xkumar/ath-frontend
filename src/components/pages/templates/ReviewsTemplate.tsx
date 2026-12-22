import type { CSSProperties } from "react";
import { Breadcrumb } from "@/components/pages/Breadcrumb";
import { ReviewsList, type Rv } from "@/components/pages/ReviewsList";
import type { CmsPage } from "@/lib/pages";
import { SITE_URL } from "@/lib/siteUrl";

type Site = { id: string; name: string; color: string; count: number | null; url: string | null };
type C = {
  heading: string;
  summary_show?: boolean;
  summary_score: string;
  summary_text: string;
  platforms_show?: boolean;
  video_label?: string;
  video_url?: string;
  cta_show?: boolean;
  cta_title: string;
  cta_text: string;
  cta_primary_label: string;
  cta_primary_url?: string;
  cta_secondary_label: string;
  cta_secondary_url?: string;
};
type D = { sites: Site[]; total: string; reviews: Rv[]; texts: { lead: string | null; summary_title: string | null }; tripadvisor_url: string | null; google_url: string | null };

const LOGO: Record<string, string> = { tripadvisor: "/m/logos/tripadvisor-mark.svg", google: "/m/logos/google-mark.svg", trustpilot: "/m/logos/trustpilot-mark.svg", exped: "/m/logos/exped-mark.svg" };

/** Template "Customer reviews" (designed in docs/mockups/reviews.html): a rating summary, a card for each review site, filter buttons and the written reviews. */
export function ReviewsTemplate({ page }: { page: CmsPage<C, D> }) {
  const c = page.content;
  const d = page.data;
  const platforms = d.sites.filter((s) => s.count || s.url);
  const primary = c.cta_primary_url || d.tripadvisor_url;
  const secondary = c.cta_secondary_url || d.google_url;
  const ld = { "@context": "https://schema.org", "@type": "WebPage", "@id": `${SITE_URL}/${page.slug}/#page`, url: `${SITE_URL}/${page.slug}/`, name: page.title, description: d.texts.lead, about: { "@id": `${SITE_URL}/#organization` } };
  return (
    <main className="tp pg" id="top">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
      <div className="tp-wrap">
        <Breadcrumb title="Customer reviews" trail={[{ label: "About Us", href: "/about-us/" }]} />
        <header className="pg-head">
          <h1>{c.heading}</h1>
          {d.texts.lead ? <p className="ds-lead">{d.texts.lead}</p> : null}
        </header>

        {c.summary_show !== false ? (
          <section className="rvs" aria-label="Overall rating">
            <div className="rvs-score">
              <b>{c.summary_score}</b>
              <span className="rvs-st" aria-hidden="true">
                ★★★★★
              </span>
            </div>
            <p>
              <b>{d.texts.summary_title}</b>
              {c.summary_text ? <span>{c.summary_text}</span> : null}
            </p>
          </section>
        ) : null}

        {c.platforms_show !== false && platforms.length ? (
          <ul className="rvps">
            {platforms.map((s) => {
              const inner = (
                <>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={LOGO[s.id]} alt={`${s.name} logo`} width={32} height={32} style={s.id === "exped" ? { width: "auto", height: 24 } : undefined} />
                  <div>
                    <b>{s.name}</b>
                    <span>{s.count ? `${s.count.toLocaleString("en-US")} reviews` : "Recommended"}</span>
                  </div>
                  <span className="rvp-st">★ 5.0</span>
                </>
              );
              return (
                <li key={s.id} style={{ "--pc": s.color } as CSSProperties} className="rvp">
                  {s.url ? (
                    <a className="rvp-a" href={s.url} target="_blank" rel="noopener noreferrer" aria-label={`${s.name}: read the reviews (opens in a new tab)`}>
                      {inner}
                    </a>
                  ) : (
                    inner
                  )}
                </li>
              );
            })}
          </ul>
        ) : null}

        <ReviewsList reviews={d.reviews} sites={d.sites} videoLabel={c.video_label ?? null} videoUrl={c.video_url ?? null} />

        {c.cta_show !== false && (primary || secondary) ? (
          <section className="ab-cta rv-cta">
            <div>
              <h2>{c.cta_title}</h2>
              <p>{c.cta_text}</p>
            </div>
            <div>
              {primary ? (
                <a className="tp-btn gold" href={primary} target="_blank" rel="noopener noreferrer">
                  {c.cta_primary_label}
                </a>
              ) : null}
              {secondary ? (
                <a className="tp-btn line" href={secondary} target="_blank" rel="noopener noreferrer">
                  {c.cta_secondary_label}
                </a>
              ) : null}
            </div>
          </section>
        ) : null}
      </div>
    </main>
  );
}
