import { CoverHead } from "@/components/pages/CoverHead";
import { Breadcrumb } from "@/components/pages/Breadcrumb";
import { LegalBody } from "@/components/pages/LegalBody";
import { ViewerProvider } from "@/components/ui/Viewer";
import type { CmsPage } from "@/lib/pages";
import { SITE_URL } from "@/lib/siteUrl";

type Pic = { url: string; alt: string; caption: string; width: number | null; height: number | null };
type Img = { url: string; alt: string; width: number | null; height: number | null };
type C = { heading: string; lead?: string; body_text?: string };
type D = { banner: Img | null; groups: { id: string; heading: string; photos: Pic[] }[] };

/** Template "Legal documents" (designed in docs/mockups/legal-documents.html): the introduction, jump links with the number of documents, and the groups of documents as grids of pictures. */
export function LegalDocumentsTemplate({ page }: { page: CmsPage<C, D> }) {
  const c = page.content;
  const { banner, groups } = page.data;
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
    <ViewerProvider>
      <main className="tp pg" id="top">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
        <div className="tp-wrap">
          <Breadcrumb title={page.title} trail={[{ label: "About Us", href: "/about-us/" }]} />
          <CoverHead className="pg-head lg-head" heading={c.heading} lead={c.lead} cover={banner}>
            {c.body_text ? <div className="lg-p pg-text" dangerouslySetInnerHTML={{ __html: c.body_text }} /> : null}
          </CoverHead>
          <LegalBody groups={groups} />
        </div>
      </main>
    </ViewerProvider>
  );
}
