import type { Metadata } from "next";
import { sitePath } from "@/lib/media";
import { SITE_NAME } from "@/lib/siteUrl";

/** Used for link previews (WhatsApp, Facebook, X) when a page has no picture of its own. */
export const DEFAULT_SHARE_IMAGE = "/m/hero/hero-poster.jpg";

type Img = { url: string; alt?: string | null; width?: number | null; height?: number | null };

/** "Everest Base Camp Trek" becomes "Everest Base Camp Trek | Ace the Himalaya"; a title that already names the site stays as it is. */
export const fullTitle = (t: string) => (t.toLowerCase().includes(SITE_NAME.toLowerCase()) ? t : `${t} | ${SITE_NAME}`);

/**
 * The tags every public page needs, in one place: title, description, canonical address,
 * robots, and the Open Graph and Twitter cards used for link previews.
 * `path` is the page's own address with leading and trailing slash (`/trip/abc/`).
 */
export function pageMeta(o: { title: string; description?: string | null; path: string; image?: Img | null; type?: "website" | "article" | "profile"; noindex?: boolean; follow?: boolean }): Metadata {
  const title = fullTitle(o.title);
  const description = o.description?.trim() || undefined;
  const img = o.image?.url ? o.image : { url: DEFAULT_SHARE_IMAGE, alt: SITE_NAME, width: 1920, height: 1080 };
  const images = [{ url: sitePath(img.url), alt: img.alt || o.title, width: img.width ?? undefined, height: img.height ?? undefined }];
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: o.path },
    robots: o.noindex ? { index: false, follow: o.follow ?? true } : { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
    openGraph: { type: o.type ?? "website", siteName: SITE_NAME, locale: "en_US", title, description, url: o.path, images },
    twitter: { card: "summary_large_image", title, description, images: images.map((i) => i.url) },
  };
}
