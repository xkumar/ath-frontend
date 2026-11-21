import { cacheLife, cacheTag } from "next/cache";
import type { TripCard } from "@/lib/home";

const API = process.env.API_URL ?? "http://127.0.0.1:8000";

export type Img = { url: string; alt: string; width: number | null; height: number | null };
export type TeamCard = { name: string; slug: string; designation: string | null; categories: string[]; photo: Img | null };
export type TeamMember = TeamCard & {
  chips: { text: string; icon: string | null }[];
  intro: string | null;
  more_info: string | null;
  quote: string | null;
  contact: { title: string; text: string | null; rows: { icon: string; label: string; value: string; url: string }[] } | null;
  trips: TripCard[];
  video_code: string | null;
  galleries: { title: string; photos: Img[] }[];
  reviews: { name: string; country: string | null; rating: number; title: string | null; body: string; source: string; date: string | null; trip: string | null }[];
  video_reviews: { title: string; code: string; thumbnail: string | null }[];
  certificates: { title: string; awarding_body: string | null; image: Img | null }[];
  seo: { title?: string; description?: string } | null;
};

export async function getMember(slug: string): Promise<TeamMember | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag("team");
  try {
    const res = await fetch(`${API}/api/team/${encodeURIComponent(slug)}`, { headers: { Accept: "application/json" } });
    return res.ok ? (await res.json()).data : null;
  } catch {
    return null;
  }
}

export async function getMemberSlugs(): Promise<string[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("team");
  try {
    const res = await fetch(`${API}/api/team`, { headers: { Accept: "application/json" } });
    return res.ok ? ((await res.json()).data as TeamCard[]).map((m) => m.slug) : [];
  } catch {
    return [];
  }
}

const VOID = new Set(["br", "hr", "img", "input", "wbr"]);
export const textLength = (html: string) => html.replace(/<[^>]*>/g, "").replace(/&nbsp;/g, " ").length;

/** The first `max` characters of some HTML, cut at a word, with the open tags closed and "…" at the end. Shorter text comes back whole (clipped = false). */
export function clipHtml(html: string, max = 600): { html: string; clipped: boolean } {
  if (textLength(html) <= max) return { html, clipped: false };
  const open: string[] = [];
  let out = "";
  let left = max;
  for (const tok of html.match(/<[^>]*>|[^<]+/g) ?? []) {
    if (tok[0] === "<") {
      const m = /^<\s*(\/?)\s*([a-zA-Z0-9]+)/.exec(tok);
      if (m) {
        const name = m[2].toLowerCase();
        if (m[1]) open.splice(open.lastIndexOf(name), 1);
        else if (!VOID.has(name) && !tok.endsWith("/>")) open.push(name);
      }
      out += tok;
      continue;
    }
    if (tok.length <= left) {
      out += tok;
      left -= tok.length;
      continue;
    }
    const cut = tok.slice(0, left);
    out += (/\s/.test(tok[left] ?? "") ? cut : cut.replace(/\s*\S*$/, "")).replace(/[\s,;:.–-]+$/, "") + "…";
    left = 0;
    break;
  }
  return { html: out + open.reverse().map((n) => `</${n}>`).join(""), clipped: true };
}
