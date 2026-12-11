import { cacheLife, cacheTag } from "next/cache";
import type { TripCard } from "@/lib/home";
import { API, apiHeaders } from "@/lib/backend";


/** An activity's landing page (/trekking-in-nepal/), made from the activity in the admin (Trips & Places > Activities). */
export type ActivityPage = {
  name: string;
  slug: string;
  /** the page above this one in the breadcrumb (a region page: its activity) */
  parent?: { name: string; slug: string } | null;
  destination: { name: string; slug: string } | null;
  lead: string | null;
  body: string | null;
  hero: { url: string; alt: string; width: number | null; height: number | null } | null;
  regions: { heading: string; intro: string | null; items: { name: string; slug: string; url: string; intro: string | null; image: string | null; count: number }[] };
  trips: { heading: string; count: number; items: TripCard[] };
  content: { heading: string; items: { title: string; title_html: string; text: string }[] };
  faqs: { question: string; question_html: string; answer: string }[];
  seo: { title?: string; description?: string; noindex?: boolean };
};

export async function getActivity(slug: string): Promise<ActivityPage | null> {
  "use cache";
  cacheLife("content");
  cacheTag("content", "activities", `activity-${slug}`);   // the admin clears these when an activity is saved (see /api/revalidate)
  try {
    const res = await fetch(`${API}/api/activities/${encodeURIComponent(slug)}`, { headers: apiHeaders() });
    if (!res.ok) return null;
    return (await res.json()).data;
  } catch {
    return null;
  }
}

export async function getActivitySlugs(): Promise<string[]> {
  "use cache";
  cacheLife("content");
  cacheTag("content", "activities");
  try {
    const res = await fetch(`${API}/api/activities`, { headers: apiHeaders() });
    return res.ok ? (await res.json()).data : [];
  } catch {
    return [];
  }
}
