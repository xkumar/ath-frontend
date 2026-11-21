/**
 * Images further down the page get no `src` in the HTML (`data-src` instead) and a small component (LazyImages.tsx)
 * gives them one when they come within about 800px of the screen. The browser's own lazy loading was still
 * fetching footer and card images straight away, so this makes it dependable.
 */
const BLANK = "data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==";

export function lazify(html: string): string {
  if (!html) return html;
  return html.replace(/<img\b[^>]*>/gi, (tag) => {
    if (!/\sloading="lazy"/i.test(tag) || /\sdata-src=/i.test(tag)) return tag;
    const src = /\ssrc="([^"]+)"/i.exec(tag);
    if (!src || src[1].startsWith("data:")) return tag;
    let out = tag.replace(/\ssrc="[^"]+"/i, ` src="${BLANK}" data-src="${src[1]}"`);
    out = out.replace(/\ssrcset="([^"]+)"/i, ' data-srcset="$1"');
    return out;
  });
}

/** Marks every image without a loading hint as lazy (used for the footer and the pop-ups, which are never on the first screen). */
export function lazyAll(html: string): string {
  return html.replace(/<img\b(?![^>]*\sloading=)/gi, '<img loading="lazy" decoding="async"');
}

/** Widths the Next.js image optimizer accepts (its default list). */
const WIDTHS = [16, 32, 48, 64, 96, 128, 256, 384, 640, 750, 828, 1080, 1200, 1920];
const pick = (n: number) => WIDTHS.find((w) => w >= n) ?? WIDTHS[WIDTHS.length - 1];
const viaNext = (url: string, w: number) => `/_next/image/?url=${encodeURIComponent(url)}&w=${w}&q=75`;

/**
 * Photos in the HTML-string sections get the same treatment next/image gives: they are fetched through
 * Next's optimizer, resized for the screen and sent as AVIF/WebP. Backend photos (/storage/...) and the
 * site's own pictures (/m/... png, jpg, webp) are handled; svg, gif and inline images are left alone.
 */
export function optimizeImages(html: string): string {
  if (!html) return html;
  return html.replace(/<img\b[^>]*>/gi, (tag) => {
    const m = /\ssrc="([^"]+)"/i.exec(tag);
    if (!m || /\ssrcset=/i.test(tag)) return tag;
    const src = m[1].replace(/&amp;/g, "&");
    const isBackend = /^https?:\/\/[^/]+\/storage\//i.test(src);
    const isLocal = /^\/m\/.+\.(png|jpe?g|webp)$/i.test(src);
    if ((!isBackend && !isLocal) || /\.(svg|gif)(\?|$)/i.test(src)) return tag;
    const wAttr = /\swidth="(\d+)"/i.exec(tag);
    const w = wAttr ? parseInt(wAttr[1], 10) : 0;
    let srcset: string;
    let sizes = "";
    if (w > 0 && w <= 384) {
      srcset = `${viaNext(src, pick(w))} 1x, ${viaNext(src, pick(w * 2))} 2x`;
    } else {
      srcset = [384, 640, 1080].map((x) => `${viaNext(src, x)} ${x}w`).join(", ");
      sizes = ' sizes="(max-width: 760px) 100vw, 400px"';
    }
    return tag.replace(/\ssrc="[^"]+"/i, ` src="${viaNext(src, pick(w || 640))}" srcset="${srcset}"${sizes}`);
  });
}
