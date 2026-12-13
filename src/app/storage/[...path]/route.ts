import { forward } from "@/lib/backend";

/**
 * Pictures and files kept on the backend (/storage/...) are also reachable through this site, so a visitor who can only reach the site
 * (a shared or forwarded link) still sees them. The image optimizer (/_next/image) loads backend photos through here too (src/lib/imageLoader.ts).
 * The backend is password protected; forward() adds the login.
 */
async function handle(req: Request) {
  const path = new URL(req.url).pathname;
  const res = await forward(req, path);
  // an SVG can carry script: opened on its own it gets no right to run any (as a picture on a page it shows as before)
  if (/\.svg$/i.test(path)) res.headers.set("Content-Security-Policy", "default-src 'none'; style-src 'unsafe-inline'; img-src data:; sandbox");
  return res;
}

export { handle as GET, handle as HEAD };
