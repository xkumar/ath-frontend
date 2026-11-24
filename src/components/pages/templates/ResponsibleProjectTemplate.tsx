import Image from "next/image";
import { Breadcrumb } from "@/components/pages/Breadcrumb";
import { TeamGallery } from "@/components/team/TeamGallery";
import { ViewerProvider } from "@/components/ui/Viewer";
import { localHtml } from "@/lib/media";
import type { CmsPage } from "@/lib/pages";
import { SITE_URL } from "@/lib/siteUrl";

type Img = { url: string; alt: string; width: number | null; height: number | null };
type D = { banner: Img | null; html: string; gallery_title: string; photos: Img[] };

/** Template "Responsible travel: project page": a banner, the title, the text and a photo gallery (one programme under Responsible travel). */
export function ResponsibleProjectTemplate({ page }: { page: CmsPage<Record<string, never>, D> }) {
  const { banner, html, gallery_title, photos } = page.data;
  const ld = { "@context": "https://schema.org", "@type": "WebPage", "@id": `${SITE_URL}/${page.slug}/#page`, url: `${SITE_URL}/${page.slug}/`, name: page.title, about: { "@id": `${SITE_URL}/#organization` } };
  return (
    <ViewerProvider>
      <main className="tp pg" id="top">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
        {banner ? (
          <section className="fl-banner" aria-label={page.title}>
            <Image src={banner.url} alt={banner.alt} width={banner.width ?? 2400} height={banner.height ?? 800} sizes="100vw" priority />
          </section>
        ) : null}
        <div className="tp-wrap">
          <Breadcrumb
            title={page.title}
            trail={[
              { label: "About Us", href: "/about-us/" },
              { label: "Responsible Travel", href: "/responsible-travel/" },
            ]}
          />
          <header className="pg-head">
            <h1>{page.title}</h1>
          </header>
          {html ? <div className="bs-body pl-body" dangerouslySetInnerHTML={{ __html: localHtml(html) }} /> : null}
          {photos.length ? (
            <section className="tp-sec tms" aria-labelledby="rp-gal">
              <h2 id="rp-gal">{gallery_title}</h2>
              <TeamGallery photos={photos} />
            </section>
          ) : null}
        </div>
      </main>
    </ViewerProvider>
  );
}
