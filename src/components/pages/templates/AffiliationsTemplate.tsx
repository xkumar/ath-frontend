import Image from "next/image";
import { CoverHead } from "@/components/pages/CoverHead";
import { Breadcrumb } from "@/components/pages/Breadcrumb";
import { localHtml } from "@/lib/media";
import type { CmsPage } from "@/lib/pages";
import { SITE_URL } from "@/lib/siteUrl";

type Img = { url: string; alt: string; width: number | null; height: number | null };
type C = { heading: string; lead?: string };
type D = { banner: Img | null; items: { name: string; logo: Img | null; html: string }[] };

/** Template "Affiliations" (designed in docs/mockups/affiliations.html): the introduction and one card for each organisation (logo, name, what it is). */
export function AffiliationsTemplate({ page }: { page: CmsPage<C, D> }) {
  const c = page.content;
  const { banner, items } = page.data;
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
      <div className="tp-wrap">
        <Breadcrumb title={page.title} trail={[{ label: "About Us", href: "/about-us/" }]} />
        <CoverHead className="pg-head fl-head" heading={c.heading} lead={c.lead} cover={banner} />
        {items.length ? (
          <ul className="af-grid">
            {items.map((o) => (
              <li className="afc" key={o.name}>
                {o.logo ? (
                  <span className="afl">
                    <Image src={o.logo.url} alt={o.logo.alt} width={o.logo.width ?? 400} height={o.logo.height ?? 200} sizes="132px" />
                  </span>
                ) : null}
                <div>
                  <h3>{o.name}</h3>
                  {o.html ? <div className="af-tx" dangerouslySetInnerHTML={{ __html: localHtml(o.html) }} /> : null}
                </div>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </main>
  );
}
