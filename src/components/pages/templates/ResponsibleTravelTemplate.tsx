import Image from "next/image";
import Link from "next/link";
import { Breadcrumb } from "@/components/pages/Breadcrumb";
import type { CmsPage } from "@/lib/pages";
import { SITE_URL } from "@/lib/siteUrl";
import { Icon } from "@/icons/Icon";

type Img = { url: string; alt: string; width: number | null; height: number | null };
type C = { heading: string; lead?: string };
type D = { banner: Img | null; paragraphs: string[]; cards: { title: string; text: string; image: Img | null; url: string | null }[] };

/** Template "Responsible travel" (designed in docs/mockups/responsible-travel.html): the introduction and one card for each programme or policy. */
export function ResponsibleTravelTemplate({ page }: { page: CmsPage<C, D> }) {
  const c = page.content;
  const { banner, paragraphs, cards } = page.data;
  const ld = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": `${SITE_URL}/${page.slug}/#page`,
    url: `${SITE_URL}/${page.slug}/`,
    name: page.title,
    description: c.lead,
    about: { "@id": `${SITE_URL}/#organization` },
  };
  return (
    <main className="tp pg" id="top">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
      {banner ? (
        <section className="fl-banner" aria-label={page.title}>
          <Image src={banner.url} alt={banner.alt} width={banner.width ?? 2400} height={banner.height ?? 800} sizes="100vw" priority />
        </section>
      ) : null}
      <div className="tp-wrap">
        <Breadcrumb title={page.title} trail={[{ label: "About Us", href: "/about-us/" }]} />
        <header className="pg-head cs-head">
          <h1>{c.heading}</h1>
          {c.lead ? <p className="ds-lead">{c.lead}</p> : null}
          {paragraphs.map((t) => (
            <p className="cs-p" key={t}>
              {t}
            </p>
          ))}
        </header>
        {cards.length ? (
          <ul className="cs-grid">
            {cards.map((k) => {
              const inner = (
                <>
                  {k.image ? <Image src={k.image.url} alt={k.image.alt} width={k.image.width ?? 960} height={k.image.height ?? 640} sizes="(max-width: 640px) 95vw, (max-width: 900px) 48vw, 400px" /> : null}
                  <div>
                    <h3>{k.title}</h3>
                    <p>{k.text}</p>
                    {k.url ? (
                      <span className="csc-more">
                        Read more
                        <Icon name="ui-arrow-right" />
                      </span>
                    ) : null}
                  </div>
                </>
              );
              return (
                <li className={`csc${k.url ? " csl" : ""}`} key={k.title}>
                  {k.url ? (
                    /^https?:/i.test(k.url) ? (
                      <a href={k.url} target="_blank" rel="noopener noreferrer" aria-label={`${k.title} (opens in a new tab)`}>
                        {inner}
                      </a>
                    ) : (
                      <Link href={k.url} prefetch={false}>
                        {inner}
                      </Link>
                    )
                  ) : (
                    inner
                  )}
                </li>
              );
            })}
          </ul>
        ) : null}
      </div>
    </main>
  );
}
