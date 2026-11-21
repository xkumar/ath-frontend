import { AwardsBody } from "@/components/pages/AwardsBody";
import { CoverHead } from "@/components/pages/CoverHead";
import { Breadcrumb } from "@/components/pages/Breadcrumb";
import { ViewerProvider } from "@/components/ui/Viewer";
import type { CmsPage } from "@/lib/pages";
import { SITE_URL } from "@/lib/siteUrl";

type Pic = { url: string; alt: string; caption: string; width: number | null; height: number | null };
type Img = { url: string; alt: string; width: number | null; height: number | null };
type C = React.ComponentProps<typeof AwardsBody>["c"] & { heading: string; lead?: string };
type D = { banner: Img | null; awards: { label: string; title: string; text: string; featured: boolean; photos: Pic[] }[]; local: { photos: Pic[] }; community: { photos: Pic[] } };

/** Template "Awards and achievements" (designed in docs/mockups/awards.html): the introduction, jump links, the awards with their certificates, the local awards and the letters of appreciation. */
export function AwardsTemplate({ page }: { page: CmsPage<C, D> }) {
  const c = page.content;
  const { banner, awards, local, community } = page.data;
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
          <CoverHead className="pg-head fl-head" heading={c.heading} lead={c.lead} cover={banner} />
          <AwardsBody c={c} awards={awards} local={local.photos} community={community.photos} />
        </div>
      </main>
    </ViewerProvider>
  );
}
