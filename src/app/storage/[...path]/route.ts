import { forward } from "@/lib/backend";

/**
 * Pictures and files kept on the backend (/storage/...) are also reachable through this site, so a visitor who can only reach the site
 * (a shared or forwarded link) still sees them. The image optimizer (/_next/image) loads backend photos through here too (src/lib/imageLoader.ts).
 * The backend is password protected; forward() adds the login.
 */
function handle(req: Request) {
  return forward(req, new URL(req.url).pathname);
}

export { handle as GET, handle as HEAD };
