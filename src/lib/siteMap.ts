import { cacheLife, cacheTag } from "next/cache";

const API = process.env.API_URL ?? "http://127.0.0.1:8000";

type Link = { title: string; url: string };

/** The "Site Map" page: company pages, every destination with its activities, trips and regions, and the blog. */
export type SiteMapData = {
  company: Link[];
  destinations: { name: string; url: string; activities: { name: string; url: string; trips: Link[] }[]; regions: Link[]; more_trips: Link[] }[];
  more_trips: Link[];
  blog: { url: string; categories: Link[]; posts: Link[] };
};

export async function getSiteMap(): Promise<SiteMapData | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag("sitemap");   // the admin clears this whenever something is saved (see /api/revalidate), so a new trip or post is listed at once
  try {
    const res = await fetch(`${API}/api/site-map`, { headers: { Accept: "application/json" } });
    return res.ok ? ((await res.json()).data as SiteMapData) : null;
  } catch {
    return null;
  }
}
