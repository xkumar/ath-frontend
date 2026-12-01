import { forward } from "@/lib/backend";

/**
 * /api/... on this site goes to the backend's /api/... (the site's own /api/revalidate is matched first), so forms, bookings and
 * payments work for visitors who can only reach this site. The backend is password protected; forward() adds the login.
 */
function handle(req: Request) {
  const path = new URL(req.url).pathname.replace(/\/+$/, "");   // the site adds a closing slash, the backend does not use one
  return forward(req, path);
}

export { handle as GET, handle as POST, handle as PUT, handle as PATCH, handle as DELETE, handle as OPTIONS, handle as HEAD };
