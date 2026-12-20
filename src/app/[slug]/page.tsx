import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { notFound } from "next/navigation";
import { TEMPLATES } from "@/components/pages/templates";
import { BlogPostView } from "@/components/blog/BlogPostView";
import { getPage, getPageSlugs } from "@/lib/pages";
import { getPost, getPostSlugs } from "@/lib/posts";
import { getDestination, getDestinationSlugs } from "@/lib/destinations";
import { DestinationView } from "@/components/destination/DestinationView";
import { getActivity, getActivitySlugs } from "@/lib/activities";
import { ActivityView } from "@/components/activity/ActivityView";
import { getRegion, getRegionSlugs } from "@/lib/regions";
import { getContacts } from "@/lib/site";
import { JsonLd } from "@/components/JsonLd";
import { pageBreadcrumbGraph } from "@/lib/schema";
import { SITE_URL } from "@/lib/siteUrl";
import "../mockup-pages.css";

// Pages made in the admin (Pages): the template chosen there decides the layout. Built ahead for every published page.
export const instant = false;

export async function generateStaticParams() {
  const slugs = [...(await getPageSlugs()), ...(await getPostSlugs()), ...(await getDestinationSlugs()), ...(await getActivitySlugs()), ...(await getRegionSlugs())];   // pages, posts, destinations, activities and regions share the root URL
  return (slugs.length ? slugs : ["video-reviews"]).map((slug) => ({ slug }));
}

export async function generateMetadata(props: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await props.params;
  const page = await getPage(slug);
  if (!page) {
    const post = await getPost(slug);
    if (!post) {
      const d = await getDestination(slug);
      if (!d) {
        const act = (await getActivity(slug)) ?? (await getRegion(slug));   // an activity and a region are shown by the same page
        if (!act) return { title: "Page not found", robots: { index: false } };
        return pageMeta({ title: act.seo.title || act.name, description: act.seo.description || act.lead, path: `/${act.slug}/`, noindex: act.seo.noindex, image: act.hero });
      }
      return pageMeta({ title: d.seo.title || `${d.name} Tours and Travel Packages`, description: d.seo.description || d.lead, path: `/${d.slug}/`, noindex: d.seo.noindex, image: d.hero });
    }
    const m = pageMeta({ title: post.seo.title || post.title, description: post.seo.description || post.excerpt, path: `/${post.slug}/`, type: "article", noindex: post.seo.noindex, image: post.image });
    return {
      ...m,
      authors: post.author ? [{ name: post.author.name }] : undefined,
      keywords: post.tags.length ? post.tags : undefined,
      openGraph: { ...m.openGraph, type: "article", publishedTime: post.published_at ?? undefined, modifiedTime: post.updated_at ?? undefined, section: post.category?.name, tags: post.tags.length ? post.tags : undefined, authors: post.author ? [post.author.name] : undefined },
    };
  }
  return pageMeta({ title: page.seo.title || page.title, description: page.seo.description, path: `/${page.slug}/`, noindex: page.seo.noindex, image: (page.data as { banner?: { url: string; alt?: string | null; width?: number | null; height?: number | null } | null } | null)?.banner });
}

export default function CmsPageRoute(props: { params: Promise<{ slug: string }> }) {
  return <CmsPageView params={props.params} />;
}

async function CmsPageView({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const page = await getPage(slug);
  if (!page) {
    const post = await getPost(slug);
    if (post) return <BlogPostView post={post} />;
    const destination = await getDestination(slug);
    if (destination) return <DestinationView d={destination} />;
    const activity = (await getActivity(slug)) ?? (await getRegion(slug));
    if (!activity) notFound();
    return <ActivityView a={activity} />;
  }
  const Template = TEMPLATES[page.template] ?? TEMPLATES.default;
  // the breadcrumb trail for search engines on every page, except ad landing pages (they are not for search)
  const crumbs = page.template === "ad-landing" ? null : pageBreadcrumbGraph(await getContacts(), `${SITE_URL}/${page.slug}/`, page.title);
  return (
    <>
      <Template page={page} />
      <JsonLd data={crumbs} />
    </>
  );
}
