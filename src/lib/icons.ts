import { cacheLife } from "next/cache";
import { ICONS, type IconDef } from "@/icons/registry.generated";

const API = process.env.API_URL ?? "http://127.0.0.1:8000";

/** The icons as managed in the admin (Website > Icons). They replace the built-in drawings of the same name; a few minutes after an edit. */
export async function getIcons(): Promise<Record<string, IconDef>> {
  "use cache";
  cacheLife("minutes");
  try {
    const res = await fetch(`${API}/api/icons`, { headers: { Accept: "application/json" } });
    if (!res.ok) return {};
    // only what differs from the built-in drawings goes to the browser; the rest is already in the bundle
    const all = (await res.json()).data as Record<string, IconDef>;
    return Object.fromEntries(Object.entries(all).filter(([k, v]) => ICONS[k]?.body !== v.body || ICONS[k]?.viewBox !== v.viewBox));
  } catch {
    return {};
  }
}
