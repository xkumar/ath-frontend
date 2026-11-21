import { cacheLife, cacheTag } from "next/cache";
import { SITE_URL } from "@/lib/siteUrl";

const API = process.env.API_URL ?? "http://127.0.0.1:8000";
const XML_HEAD = '<?xml version="1.0" encoding="UTF-8"?>\n';

export type SitemapKind = { name: string; lastmod: string | null; count: number };
type Entry = { path: string; lastmod?: string | null; images?: { path: string; title: string | null; caption: string | null }[] };

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");
const site = () => SITE_URL.replace(/\/$/, "");

async function get<T>(path: string): Promise<T | null> {
  "use cache";
  cacheLife("hours");
  cacheTag("sitemap");   // the admin clears this whenever something is saved (FrontendCache), so a new trip or post is listed at once
  try {
    const res = await fetch(`${API}/api/sitemap${path}`, { headers: { Accept: "application/json" } });
    return res.ok ? ((await res.json()).data as T) : null;
  } catch {
    return null;
  }
}

/** /sitemap.xml: the list of the sitemaps (one for each kind of page, one for the pictures of each kind). */
export async function sitemapIndex(): Promise<string> {
  const kinds = (await get<SitemapKind[]>("/types")) ?? [];
  const items = kinds
    .map((k) => `  <sitemap>\n    <loc>${esc(`${site()}/${k.name}-sitemap.xml`)}</loc>${k.lastmod ? `\n    <lastmod>${esc(k.lastmod)}</lastmod>` : ""}\n  </sitemap>`)
    .join("\n");

  return `${XML_HEAD}<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${items}\n</sitemapindex>\n`;
}

/** /{name}-sitemap.xml: the addresses of one kind of page, or (images-...) the pages of that kind with their pictures. Null for a name that is not a sitemap. */
export async function sitemapFile(name: string): Promise<string | null> {
  const entries = await get<Entry[]>(`/${encodeURIComponent(name)}`);
  if (!entries) return null;
  const withImages = name.startsWith("images-");
  const urls = entries
    .map((e) => {
      const pics = (e.images ?? [])
        .map(
          (i) =>
            `    <image:image>\n      <image:loc>${esc(site() + i.path)}</image:loc>${i.title ? `\n      <image:title>${esc(i.title)}</image:title>` : ""}${i.caption ? `\n      <image:caption>${esc(i.caption)}</image:caption>` : ""}\n    </image:image>`,
        )
        .join("\n");

      return `  <url>\n    <loc>${esc(site() + e.path)}</loc>${e.lastmod ? `\n    <lastmod>${esc(e.lastmod)}</lastmod>` : ""}${pics ? `\n${pics}` : ""}\n  </url>`;
    })
    .join("\n");
  const ns = withImages ? ' xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"' : "";

  return `${XML_HEAD}<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"${ns}>\n${urls}\n</urlset>\n`;
}

export const xmlResponse = (body: string, status = 200) =>
  new Response(body, { status, headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, max-age=3600, s-maxage=3600" } });
