import { Breadcrumb } from "@/components/pages/Breadcrumb";
import { FindTrips, type FindData } from "@/components/find/FindTrips";
import type { CmsPage } from "@/lib/pages";
import { SITE_URL } from "@/lib/siteUrl";

/** Template "Find trips" (designed in docs/mockups/find-trips.html): every trip with filters, a name search and a sort. */
export function FindTripsTemplate({ page }: { page: CmsPage<{ heading?: string; lead?: string }, FindData> }) {
  const ld = { "@context": "https://schema.org", "@type": "CollectionPage", "@id": `${SITE_URL}/${page.slug}/#page`, url: `${SITE_URL}/${page.slug}/`, name: page.title, about: { "@id": `${SITE_URL}/#organization` } };
  return (
    <main className="tp pg" id="top">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
      <div className="tp-wrap">
        <Breadcrumb title={page.title} />
        <FindTrips data={page.data} heading={page.content.heading || page.title} lead={page.content.lead ?? null} />
      </div>
    </main>
  );
}
