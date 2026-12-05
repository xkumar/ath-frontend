/**
 * A picture kept on the Laravel backend (…/storage/…) as an address the browser can always load.
 * The backend's own address (localhost:8000) only works on this computer, so a plain <img> with it shows nothing for someone who opens the site
 * through a shared or forwarded link. Sent through the site's own image service (/_next/image) the picture comes from the same address as the page.
 * Anything else (other sites, files of the frontend) is returned unchanged. svg files use the site's /storage/ address, which is forwarded to the backend. `w` is one of Next's image widths (64, 128, 256, 384, 640, 750, 828, 1080, 1200, 1920).
 */
export function siteImage(url: string | null | undefined, w = 1080): string {
  if (!url) return "";
  const m = url.match(/^https?:\/\/[^/]+(?:\/[^?#]*?)?(\/storage\/.+)$/);
  if (!m) return url;
  // svg files cannot be resized: they come straight through the site's /storage/ address (next.config.ts)
  if (/\.svg(\?|$)/i.test(url)) return m[1];
  // optimized from the site's own /storage/ path, which adds the backend's login (src/app/storage/[...path]/route.ts)
  return `/_next/image/?url=${encodeURIComponent(m[1])}&w=${w}&q=75`;
}

/** An address of the backend's own files or API (…/storage/…, …/api/…) as a path on this site, so it opens for every visitor. Other addresses are returned unchanged. */
export function sitePath(url: string | null | undefined): string {
  if (!url) return "";
  const m = url.match(/^https?:\/\/[^/]+(?:\/[^?#]*?)?(\/(?:storage|api)\/.+)$/);
  return m ? m[1] : url;
}

/**
 * Pictures inside article text (blog body, FAQs) carry the backend's full address. On a forwarded or shared link that address (localhost:8000) opens nothing,
 * so the backend's own origin is cut off and the picture loads from this site's /storage/ path, which is forwarded to the backend.
 */
export function localHtml(html: string | null | undefined): string {
  if (!html) return html ?? "";
  const api = (process.env.API_URL ?? "http://127.0.0.1:8000").replace(/\/$/, "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return html.replace(new RegExp(`https?://(?:localhost|127\\.0\\.0\\.1)(?::\\d+)?(?=/storage/)|${api}(?=/storage/)`, "g"), "");
}
