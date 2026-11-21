import { cacheLife, cacheTag } from "next/cache";
import type { Trip } from "./types";

const API = process.env.API_URL ?? "http://127.0.0.1:8000";

/** Returns null when the trip does not exist or is not published. */
export async function getTrip(slug: string): Promise<Trip | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag("trips", `trip-${slug}`);   // the admin clears these tags when a trip is saved (see /api/revalidate)

  const res = await fetch(`${API}/api/trips/${encodeURIComponent(slug)}`, { headers: { Accept: "application/json" } });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Trip API failed with ${res.status}`);
  return (await res.json()).data as Trip;
}

/** Slugs of every published trip, so their pages are built ahead of time instead of when the first visitor arrives. */
export async function getTripSlugs(): Promise<string[]> {
  try {
    const res = await fetch(`${API}/api/trips`, { headers: { Accept: "application/json" } });
    if (!res.ok) return [];
    return ((await res.json()).data as { slug: string }[]).map((t) => t.slug);
  } catch {
    return [];
  }
}

export const usd = (n: number) => `USD ${n.toLocaleString("en-US")}`;

export function monthKey(date: string) {
  return date.slice(0, 7);
}

export function fmtDate(date: string, opts: Intl.DateTimeFormatOptions = { month: "short", day: "numeric", year: "numeric" }) {
  return new Date(date + "T00:00:00Z").toLocaleDateString("en-US", { ...opts, timeZone: "UTC" });
}
