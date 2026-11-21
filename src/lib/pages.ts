import { cacheLife, cacheTag } from "next/cache";

const API = process.env.API_URL ?? "http://127.0.0.1:8000";

/** A page made in Pages (admin): its own fields (`content`), its SEO, and the extra data its template needs (`data`). */
export type CmsPage<C = Record<string, string | boolean | undefined>, D = unknown> = {
  title: string;
  slug: string;
  template: string;
  content: C;
  seo: { title?: string; description?: string; noindex?: boolean };
  data: D;
};

export async function getPage(slug: string): Promise<CmsPage | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag("pages", `page-${slug}`);   // the admin clears these when a page is saved (see /api/revalidate)
  try {
    const res = await fetch(`${API}/api/pages/${encodeURIComponent(slug)}`, { headers: { Accept: "application/json" } });
    if (!res.ok) return null;
    return (await res.json()).data;
  } catch {
    return null;
  }
}

export async function getPageSlugs(): Promise<string[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("pages");
  try {
    const res = await fetch(`${API}/api/pages`, { headers: { Accept: "application/json" } });
    return res.ok ? (await res.json()).data : [];
  } catch {
    return [];
  }
}
