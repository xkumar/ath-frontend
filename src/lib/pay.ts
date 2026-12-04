import { cacheLife, cacheTag } from "next/cache";
import { API, apiHeaders } from "@/lib/backend";


export type PayConfig = { trips: { id: number; title: string }[]; fee_percent: number; min: number; max: number; turnstile_site_key: string | null };

/** What the /pay/ form needs: the trips to choose from, the bank fee and the smallest and largest amount. */
export async function getPayConfig(): Promise<PayConfig | null> {
  "use cache";
  cacheLife("content");
  cacheTag("content", "pay", "trips");
  try {
    const res = await fetch(`${API}/api/pay`, { headers: apiHeaders() });
    return res.ok ? (await res.json()).data : null;
  } catch {
    return null;
  }
}
