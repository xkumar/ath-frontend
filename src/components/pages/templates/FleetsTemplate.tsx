import { Breadcrumb } from "@/components/pages/Breadcrumb";
import { FleetGrid } from "@/components/pages/FleetGrid";
import { ViewerProvider } from "@/components/ui/Viewer";
import type { CmsPage } from "@/lib/pages";
import { SITE_URL } from "@/lib/siteUrl";

type Img = { url: string; alt: string; width: number | null; height: number | null };
type C = { heading: string; lead: string; body_text?: string };
type D = { vehicles: { caption: string; image: Img }[] };

/** Template "Our fleets" (designed in docs/mockups/our-fleets.html): the title with two paragraphs, then the pictures of the vehicles. */
export function FleetsTemplate({ page }: { page: CmsPage<C, D> }) {
  const c = page.content;
  const { vehicles } = page.data;
  const ld = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": `${SITE_URL}/${page.slug}/#page`,
    url: `${SITE_URL}/${page.slug}/`,
    name: page.title,
    description: c.lead,
    about: { "@id": `${SITE_URL}/#organization` },
    ...(vehicles.length ? { hasPart: vehicles.map((v) => ({ "@type": "ImageObject", contentUrl: v.image.url, name: v.caption || v.image.alt })) } : {}),
  };
  return (
    <ViewerProvider>
      <main className="tp pg" id="top">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
        <div className="tp-wrap">
          <Breadcrumb title={page.title} trail={[{ label: "About Us", href: "/about-us/" }]} />
          <header className="pg-head fl-head">
            <h1>{c.heading}</h1>
            <p className="ds-lead">{c.lead}</p>
            {c.body_text ? <div className="fl-p pg-text" dangerouslySetInnerHTML={{ __html: c.body_text }} /> : null}
          </header>
          {vehicles.length ? <FleetGrid vehicles={vehicles} /> : null}
        </div>
      </main>
    </ViewerProvider>
  );
}
