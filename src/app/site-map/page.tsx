import type { Metadata } from "next";
import Link from "@/components/site/Link";
import { Breadcrumb } from "@/components/pages/Breadcrumb";
import { pageMeta } from "@/lib/seo";
import { getSiteMap } from "@/lib/siteMap";
import "../mockup-pages.css";

export const metadata: Metadata = pageMeta({
  title: "Site Map",
  description: "Every page of Ace the Himalaya in one list: our company, trekking, climbing and tour packages in Nepal, Bhutan and Tibet, and our blog.",
  path: "/site-map/",
});

const L = ({ href, children }: { href: string; children: React.ReactNode }) => (
  <Link href={href}>
    {children}
  </Link>
);

/** /site-map/: all the pages of the site in one list for visitors (the XML sitemaps are for search engines). It is built from the published content, so it is always up to date. */
export default async function SiteMapPage() {
  const m = await getSiteMap();
  return (
    <main className="tp pg" id="top">
      <div className="tp-wrap">
        <Breadcrumb title="Site Map" />
        <header className="pg-head">
          <h1>Site Map</h1>
          <p className="ds-lead">Every page of the website in one list.</p>
        </header>
        {m ? (
          <div className="smap">
            <section className="sm-sec" aria-labelledby="sm-company">
              <h2 id="sm-company">Company</h2>
              <ul>
                {m.company.map((p) => (
                  <li key={p.url}>
                    <L href={p.url}>{p.title}</L>
                  </li>
                ))}
              </ul>
            </section>

            {m.destinations.map((d) => (
              <section className="sm-sec" key={d.url} aria-labelledby={`sm-${d.url}`}>
                <h2 id={`sm-${d.url}`}>
                  <L href={d.url}>{d.name}</L>
                </h2>
                <div className="sm-cols">
                  {d.activities.map((a) => (
                    <div className="sm-grp" key={a.url}>
                      <h3>
                        <L href={a.url}>{a.name}</L>
                      </h3>
                      {a.trips.length ? (
                        <ul>
                          {a.trips.map((t) => (
                            <li key={t.url}>
                              <L href={t.url}>{t.title}</L>
                            </li>
                          ))}
                        </ul>
                      ) : null}
                    </div>
                  ))}
                  {d.regions.length ? (
                    <div className="sm-grp">
                      <h3>Treks by region</h3>
                      <ul>
                        {d.regions.map((r) => (
                          <li key={r.url}>
                            <L href={r.url}>{r.title}</L>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}
                  {d.more_trips.length ? (
                    <div className="sm-grp">
                      <h3>More trips</h3>
                      <ul>
                        {d.more_trips.map((t) => (
                          <li key={t.url}>
                            <L href={t.url}>{t.title}</L>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}
                </div>
              </section>
            ))}

            {m.more_trips.length ? (
              <section className="sm-sec" aria-labelledby="sm-more">
                <h2 id="sm-more">More trips</h2>
                <ul>
                  {m.more_trips.map((t) => (
                    <li key={t.url}>
                      <L href={t.url}>{t.title}</L>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}

            <section className="sm-sec" aria-labelledby="sm-blog">
              <h2 id="sm-blog">
                <L href={m.blog.url}>Blog</L>
              </h2>
              <div className="sm-cols">
                {m.blog.categories.length ? (
                  <div className="sm-grp">
                    <h3>Topics</h3>
                    <ul>
                      {m.blog.categories.map((c) => (
                        <li key={c.url}>
                          <L href={c.url}>{c.title}</L>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}
                <div className="sm-grp">
                  <h3>Articles</h3>
                  <ul>
                    {m.blog.posts.map((p) => (
                      <li key={p.url}>
                        <L href={p.url}>{p.title}</L>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </section>
          </div>
        ) : (
          <p className="ds-lead">The site map could not be loaded right now. Please try again in a moment.</p>
        )}
      </div>
    </main>
  );
}
