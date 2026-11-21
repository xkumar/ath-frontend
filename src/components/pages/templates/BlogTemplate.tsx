/* eslint-disable @next/next/no-img-element */
import Image from "next/image";
import { BlogList, type BlogCardData } from "@/components/blog/BlogList";
import { Breadcrumb } from "@/components/pages/Breadcrumb";
import type { CmsPage } from "@/lib/pages";
import { SITE_NAME, SITE_URL } from "@/lib/siteUrl";

type C = { heading: string; intro: string; empty_text: string };
type Data = { banner: { url: string; alt: string; width: number | null; height: number | null } | null; categories: { name: string; slug: string; count: number; url: string | null }[]; posts: BlogCardData[] };

/** Template "Blog" (designed in docs/mockups/blog.html): the title with a search box, the category chips, the first post large with the next three beside it and then the other posts. An optional banner picture can sit above. */
export function BlogTemplate({ page }: { page: CmsPage<C, Data> }) {
  const c = page.content;
  const { banner, categories, posts } = page.data;
  const ld = {
    "@context": "https://schema.org",
    "@type": "Blog",
    name: c.heading,
    description: c.intro,
    url: `${SITE_URL}/blog/`,
    publisher: { "@type": "Organization", name: SITE_NAME, url: SITE_URL },
    blogPost: posts.slice(0, 20).map((p) => ({ "@type": "BlogPosting", headline: p.title, url: `${SITE_URL}${p.url}`, datePublished: p.published_at ?? undefined, image: p.image?.url })),
  };
  return (
    <main className="tp pg" id="top">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
      {banner ? (
        <header className="bl-banner">
          <Image src={banner.url} alt={banner.alt} fill priority fetchPriority="high" sizes="100vw" />
        </header>
      ) : null}
      <div className="tp-wrap">
        <Breadcrumb title={page.title} />
        <BlogList heading={c.heading} intro={c.intro} categories={categories} posts={posts} emptyText={c.empty_text} />
      </div>
    </main>
  );
}
