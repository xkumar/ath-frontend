import { cacheLife, cacheTag } from "next/cache";
import type { TripCard } from "@/lib/home";
import { API, apiHeaders } from "@/lib/backend";


/** A destination's landing page (/bhutan/), made from the destination in the admin (Trips & Places > Destinations). */
export type DestinationPage = {
  name: string;
  slug: string;
  lead: string | null;
  body: string | null;
  hero: { url: string; alt: string; width: number | null; height: number | null } | null;
  featured: TripCard[];
  activities: { name: string; slug: string; url: string; intro: string | null; count: number; trips: TripCard[] }[];
  reviews: { name: string; country: string | null; rating: number; title: string | null; body: string; source: string; date: string | null }[];
  guide: { intro: string | null; items: { icon: string | null; title: string; title_html: string; text: string }[] };
  faqs: { question: string; question_html: string; answer: string }[];
  blog: { title: string; url: string; category: string | null; image: string | null }[];
  seo: { title?: string; description?: string; noindex?: boolean };
};

export async function getDestination(slug: string): Promise<DestinationPage | null> {
  "use cache";
  cacheLife("content");
  cacheTag("content", "destinations", `destination-${slug}`);   // the admin clears these when a destination is saved (see /api/revalidate)
  try {
    const res = await fetch(`${API}/api/destinations/${encodeURIComponent(slug)}`, { headers: apiHeaders() });
    if (!res.ok) return null;
    return (await res.json()).data;
  } catch {
    return null;
  }
}

export async function getDestinationSlugs(): Promise<string[]> {
  "use cache";
  cacheLife("content");
  cacheTag("content", "destinations");
  try {
    const res = await fetch(`${API}/api/destinations`, { headers: apiHeaders() });
    return res.ok ? (await res.json()).data : [];
  } catch {
    return [];
  }
}
