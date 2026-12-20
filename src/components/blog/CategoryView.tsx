import { BlogList } from "@/components/blog/BlogList";
import { TripCardView } from "@/components/home/TripCard";
import { Breadcrumb } from "@/components/pages/Breadcrumb";
import { JsonLd } from "@/components/JsonLd";
import type { BlogCategory } from "@/lib/categories";
import { pageBreadcrumbGraph } from "@/lib/schema";
import { getContacts } from "@/lib/site";
import { SITE_NAME, SITE_URL } from "@/lib/siteUrl";

/** A blog category page: the title and intro of the category, the category chips (links), its articles and an optional trip. */
export async function CategoryView({ c }: { c: BlogCategory }) {
  const url = `${SITE_URL}/category/${c.slug}/`;
  const crumbs = pageBreadcrumbGraph(await getContacts(), url, c.name, [{ name: "Blog", url: `${SITE_URL}/blog/` }]);
  const ld = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "CollectionPage", "@id": `${url}#page`, url, name: c.title, description: c.intro ?? undefined, breadcrumb: crumbs ? { "@id": `${url}#breadcrumb` } : undefined, isPartOf: { "@type": "Blog", name: `${SITE_NAME} Blog`, url: `${SITE_URL}/blog/` } },
      { "@type": "ItemList", itemListElement: c.posts.slice(0, 20).map((p, i) => ({ "@type": "ListItem", position: i + 1, url: `${SITE_URL}${p.url}`, name: p.title })) },
    ],
  };
  return (
    <main className="tp pg" id="top">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
      <JsonLd data={crumbs} />
      <div className="tp-wrap">
        <Breadcrumb title={c.name} trail={[{ label: "Blog", href: "/blog/" }]} />
        <BlogList heading={c.title} intro={c.intro ?? ""} categories={c.categories} posts={c.posts} emptyText="No articles in this category yet." current={c.slug} />
        {c.trip ? (
          <section className="tp-sec ds-act" aria-labelledby="cat-trip-h">
            <div className="ds-ah">
              <div>
                <h2 id="cat-trip-h">Trek this route</h2>
              </div>
            </div>
            <div className="ds-grid" role="list">
              <div role="listitem">
                <TripCardView t={c.trip} i={0} />
              </div>
            </div>
          </section>
        ) : null}
      </div>
    </main>
  );
}
