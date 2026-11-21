import { cacheLife, cacheTag } from "next/cache";
import type { TripCard } from "@/lib/home";

const API = process.env.API_URL ?? "http://127.0.0.1:8000";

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
  content: { heading: string; items: { title: string; text: string }[] };
  faqs: { question: string; answer: string }[];
  seo: { title?: string; description?: string; noindex?: boolean };
};

export async function getActivity(slug: string): Promise<ActivityPage | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag("activities", `activity-${slug}`);   // the admin clears these when an activity is saved (see /api/revalidate)
  try {
    const res = await fetch(`${API}/api/activities/${encodeURIComponent(slug)}`, { headers: { Accept: "application/json" } });
    if (!res.ok) return null;
    return (await res.json()).data;
  } catch {
    return null;
  }
}

export async function getActivitySlugs(): Promise<string[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("activities");
  try {
    const res = await fetch(`${API}/api/activities`, { headers: { Accept: "application/json" } });
    return res.ok ? (await res.json()).data : [];
  } catch {
    return [];
  }
}
