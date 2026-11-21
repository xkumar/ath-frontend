import { cacheLife, cacheTag } from "next/cache";
import type { ActivityPage } from "@/lib/activities";

const API = process.env.API_URL ?? "http://127.0.0.1:8000";

/** A region's landing page (/everest-region-treks/): the same page as an activity (without regions), for the trips of the region. */
export async function getRegion(slug: string): Promise<ActivityPage | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag("regions", `region-${slug}`);   // the admin clears these when a region is saved (see /api/revalidate)
  try {
    const res = await fetch(`${API}/api/regions/${encodeURIComponent(slug)}`, { headers: { Accept: "application/json" } });
    if (!res.ok) return null;
    return (await res.json()).data;
  } catch {
    return null;
  }
}

export async function getRegionSlugs(): Promise<string[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("regions");
  try {
    const res = await fetch(`${API}/api/regions`, { headers: { Accept: "application/json" } });
    return res.ok ? (await res.json()).data : [];
  } catch {
    return [];
  }
}
