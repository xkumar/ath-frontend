/**
 * next/image loader (images.loaderFile in next.config.ts). Same as Next's own, except that a photo on the backend
 * (http(s)://<backend>[/prefix]/storage/...) is optimized from this site's /storage/... path. The backend is password protected and
 * Next's optimizer cannot send a login to another server, while /storage/... on this site adds it (src/app/storage/[...path]/route.ts).
 * svg files are not resized: they are served as they are (a backend one from /storage/...).
 */
export default function imageLoader({ src, width, quality }: { src: string; width: number; quality?: number }): string {
  const m = src.match(/^https?:\/\/[^/]+(?:\/[^?#]*?)?(\/storage\/.+)$/);
  const s = m ? m[1] : src;
  if (/\.svg(\?|$)/i.test(s)) return `${s}${s.includes("?") ? "&" : "?"}w=${width}`;   // the width is ignored; Next wants every loader address to carry one
  return `/_next/image/?url=${encodeURIComponent(s)}&w=${width}&q=${quality || 75}`;
}
