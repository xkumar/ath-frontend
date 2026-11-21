import { cacheLife, cacheTag } from "next/cache";
import type { TripCard } from "@/lib/home";
import type { BlogCardData } from "@/components/blog/BlogList";

const API = process.env.API_URL ?? "http://127.0.0.1:8000";

export type BlogCategory = {
  name: string;
  slug: string;
  title: string;
  intro: string | null;
  trip: TripCard | null;
  categories: { name: string; slug: string; count: number; url: string | null }[];
  posts: BlogCardData[];
  seo: { title?: string; description?: string; noindex?: boolean };
};

/** A blog category page (/category/everest-base-camp-trek/); null when the category has no page (its address goes to the blog). */
export async function getCategory(slug: string): Promise<BlogCategory | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag("categories", `category-${slug}`);   // the admin clears these when a category is saved (see /api/revalidate)
  try {
    const res = await fetch(`${API}/api/categories/${encodeURIComponent(slug)}`, { headers: { Accept: "application/json" } });
    if (!res.ok) return null;
    return (await res.json()).data;
  } catch {
    return null;
  }
}

export async function getCategorySlugs(): Promise<string[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("categories");
  try {
    const res = await fetch(`${API}/api/categories`, { headers: { Accept: "application/json" } });
    return res.ok ? (await res.json()).data : [];
  } catch {
    return [];
  }
}
