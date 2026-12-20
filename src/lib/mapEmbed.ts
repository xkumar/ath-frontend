import { cacheLife, cacheTag } from "next/cache";

/**
 * The Google Maps embed for the exact business listing behind the Map Link of Site settings (SEO > Search engines), so the map
 * shows the listing (name, rating, address) and not the best match of a text search. Short links (maps.app.goo.gl) are followed
 * to the place page, whose address holds the listing's id. Null when the link is empty or is not a place link: the caller then
 * searches by text instead.
 */
export async function getMapEmbed(link: string | null | undefined): Promise<string | null> {
  "use cache";
  cacheLife("content");
  cacheTag("content", "site");
  if (!link) return null;
  try {
    let url = link;
    for (let hop = 0; hop < 4; hop++) {
      const id = /!1s(0x[0-9a-f]+:0x[0-9a-f]+)/i.exec(url);
      if (id) {
        const name = /\/maps\/place\/([^/@?]+)/.exec(url)?.[1] ?? "";
        return `https://www.google.com/maps?${name ? `q=${name}&` : ""}ftid=${id[1]}&output=embed`;
      }
      const res = await fetch(url, { redirect: "manual", headers: { "user-agent": "Mozilla/5.0" }, signal: AbortSignal.timeout(8000) });
      const next = res.headers.get("location");
      if (!next) return null;
      url = new URL(next, url).toString();
    }
  } catch {
    // the link could not be followed: fall back to the text search
  }
  return null;
}
