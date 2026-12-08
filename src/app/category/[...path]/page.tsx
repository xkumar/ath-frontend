import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { CategoryView } from "@/components/blog/CategoryView";
import { getCategory, getCategorySlugs } from "@/lib/categories";
import { pageMeta } from "@/lib/seo";
import "../../mockup-pages.css";

// /category/{slug}/ is a blog category page. A category without a page, and the old numbered pages (/category/{slug}/page/2/), go to the blog or to the category page.
export const instant = false;

export async function generateStaticParams() {
  const slugs = await getCategorySlugs();
  return (slugs.length ? slugs : ["ask-an-expert"]).map((s) => ({ path: [s] }));
}

export async function generateMetadata(props: { params: Promise<{ path: string[] }> }): Promise<Metadata> {
  const { path } = await props.params;
  const c = path.length === 1 ? await getCategory(path[0]) : null;
  if (!c) return { title: "Blog", robots: { index: false } };
  return pageMeta({ title: c.seo.title || `${c.title}: Blog Articles`, description: c.seo.description || c.intro, path: `/category/${c.slug}/`, noindex: c.seo.noindex });
}

export default function CategoryRoute(props: { params: Promise<{ path: string[] }> }) {
  return <CategoryPage params={props.params} />;
}

async function CategoryPage({ params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params;
  const slug = path[0];
  const c = await getCategory(slug);
  if (!c) {
    if (!/^[a-z0-9-]+$/.test(slug)) notFound();
    permanentRedirect("/blog/");
  }
  if (path.length > 1) permanentRedirect(`/category/${c.slug}/`);
  return <CategoryView c={c} />;
}
