import Link from "next/link";
import type { CSSProperties } from "react";
import { Breadcrumb } from "@/components/pages/Breadcrumb";
import { AboutVideo } from "@/components/pages/AboutVideo";
import { WhyPhotos } from "@/components/pages/WhyPhotos";
import { WhySpy } from "@/components/pages/WhySpy";
import { ViewerProvider } from "@/components/ui/Viewer";
import { Icon } from "@/icons/Icon";
import { localHtml } from "@/lib/media";
import type { CmsPage } from "@/lib/pages";
import { SITE_URL } from "@/lib/siteUrl";

type Box = { icon: string | null; title: string; html: string; show_as: "row" | "col" };
type Photo = { url: string; alt: string; title: string | null; caption: string | null; width: number | null; height: number | null };
type Reason = { title: string; icon: string | null; photos: Photo[]; videos: { code: string; title: string | null }[]; html: string; groups: { show_as: "row" | "col"; items: Box[] }[] };
type C = { heading: string; lead: string; intro: string; cta_show?: boolean; cta_title: string; cta_text: string; cta_primary_label: string; cta_primary_url: string; cta_secondary_label: string; cta_secondary_url: string };
type D = { video: { code: string; thumb: { url: string; alt: string; width: number | null; height: number | null } | null } | null; reasons: Reason[] };

/** "Reasons why you…" becomes "19 reasons why you…": the number follows the list. */
const withCount = (lead: string, n: number) => (/^reasons\b/i.test(lead.trim()) && n ? `${n} ${lead.trim().charAt(0).toLowerCase()}${lead.trim().slice(1)}` : lead);

/** Template "Why Ace?" (designed in docs/mockups/why-ace.html): heading and video, an index of the reasons on the left, one card per reason, a closing box. */
export function WhyTemplate({ page }: { page: CmsPage<C, D> }) {
  const c = page.content;
  const { video, reasons } = page.data;
  const n = reasons.length;
  const ld = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "WebPage", "@id": `${SITE_URL}/${page.slug}/#page`, url: `${SITE_URL}/${page.slug}/`, name: page.title, description: c.intro, about: { "@id": `${SITE_URL}/#organization` } },
      { "@type": "ItemList", name: page.title, numberOfItems: n, itemListElement: reasons.map((r, i) => ({ "@type": "ListItem", position: i + 1, name: r.title })) },
    ],
  };
  return (
    <ViewerProvider>
      <main className="tp pg" id="top">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
        <div className="tp-wrap">
          <Breadcrumb title={page.title} trail={[{ label: "About Us", href: "/about-us/" }]} />
          <header className="wr-hero">
            <div>
              <h1>{c.heading}</h1>
              <p className="ds-lead">{withCount(c.lead, n)}</p>
              {c.intro ? <p className="wr-sub">{c.intro}</p> : null}
            </div>
            {video ? <AboutVideo code={video.code} title="Ace the Himalaya: experience the difference" thumb={video.thumb} /> : null}
          </header>

          {n ? (
            <>
              <nav className="wr-pills" id="wr-pills" aria-label="Reasons">
                {reasons.map((r, i) => (
                  <a key={i} href={`#wr-${i + 1}`} aria-label={`${i + 1}. ${r.title}`}>
                    {i + 1}
                  </a>
                ))}
              </nav>
              <div className="wr-body">
                <aside className="wr-nav" aria-label={`All ${n} reasons`}>
                  <p>All {n} reasons</p>
                  <ol>
                    {reasons.map((r, i) => (
                      <li key={i}>
                        <a href={`#wr-${i + 1}`}>
                          <i>{i + 1}</i>
                          <span>{r.title}</span>
                        </a>
                      </li>
                    ))}
                  </ol>
                </aside>
                <div className="wr-list">
                  {reasons.map((r, i) => (
                    <article className="wr" id={`wr-${i + 1}`} aria-labelledby={`wr-h${i + 1}`} key={i}>
                      <header>
                        <span className="wr-n">{i + 1}</span>
                        <h2 id={`wr-h${i + 1}`}>{r.title}</h2>
                        {r.icon ? (
                          <span className="wr-ic">
                            <Icon name={r.icon} />
                          </span>
                        ) : null}
                      </header>
                      <div className="wr-b">
                        {r.html ? <div className="wr-rich" dangerouslySetInnerHTML={{ __html: localHtml(r.html) }} /> : null}
                        {r.groups.map((g, gi) => (
                          <ul className={`wr-boxes ${g.show_as}`} style={{ "--n": g.items.length } as CSSProperties} key={gi}>
                            {g.items.map((b, bi) => (
                              <li className="wr-box" key={bi}>
                                {b.icon ? <Icon name={b.icon} /> : null}
                                <div>
                                  <h3>{b.title}</h3>
                                  {b.html ? <div dangerouslySetInnerHTML={{ __html: localHtml(b.html) }} /> : null}
                                </div>
                              </li>
                            ))}
                          </ul>
                        ))}
                        {r.photos?.length || r.videos?.length ? <WhyPhotos photos={r.photos ?? []} videos={r.videos ?? []} title={r.title} /> : null}
                      </div>
                    </article>
                  ))}
                </div>
              </div>
              <WhySpy />
            </>
          ) : null}

          {c.cta_show !== false ? (
            <section className="ab-cta">
              <div>
                <h2>{c.cta_title}</h2>
                <p>{c.cta_text}</p>
              </div>
              <div>
                <Link className="tp-btn gold" href={c.cta_primary_url} prefetch={false}>
                  {c.cta_primary_label}
                </Link>
                <Link className="tp-btn line" href={c.cta_secondary_url} prefetch={false}>
                  {c.cta_secondary_label}
                </Link>
              </div>
            </section>
          ) : null}
        </div>
      </main>
    </ViewerProvider>
  );
}
