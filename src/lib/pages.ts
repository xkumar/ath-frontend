import { cacheLife, cacheTag } from "next/cache";
import { API, apiHeaders } from "@/lib/backend";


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
  cacheLife("content");
  cacheTag("content", "pages", `page-${slug}`);   // the admin clears these when a page is saved (see /api/revalidate)
  try {
    const res = await fetch(`${API}/api/pages/${encodeURIComponent(slug)}`, { headers: apiHeaders() });
    if (!res.ok) return null;
    return (await res.json()).data;
  } catch {
    return null;
  }
}

export async function getPageSlugs(): Promise<string[]> {
  "use cache";
  cacheLife("content");
  cacheTag("content", "pages");
  try {
    const res = await fetch(`${API}/api/pages`, { headers: apiHeaders() });
    return res.ok ? (await res.json()).data : [];
  } catch {
    return [];
  }
}
