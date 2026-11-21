import type { NextConfig } from "next";

// Photos come from the Laravel backend (/storage/...). Both the server-side address and the public one are allowed.
const hosts = [process.env.API_URL, process.env.NEXT_PUBLIC_API_URL, "http://localhost:8000", "http://127.0.0.1:8000"]
  .filter((u): u is string => Boolean(u))
  .map((u) => new URL(u));
const remotePatterns = [...new Map(hosts.map((u) => [u.origin, u])).values()].map((u) => ({
  protocol: u.protocol.replace(":", "") as "http" | "https",
  hostname: u.hostname,
  port: u.port,
  pathname: "/storage/**",
}));

const nextConfig: NextConfig = {
  /* config options here */
  // lets a production build live next to the dev server's .next folder (used for speed tests)
  distDir: process.env.NEXT_DIST_DIR || ".next",
  images: {
    remotePatterns,
    // 75 is the normal picture quality; 90 is for small portraits that must stay crisp (the contact page representatives)
    qualities: [75, 90],
    // the optimizer refuses addresses on this computer unless told otherwise; only relevant while developing
    dangerouslyAllowLocalIP: process.env.NODE_ENV !== "production",
    formats: ["image/avif", "image/webp"],
  },
  // pictures kept on the backend are also reachable through this site (/storage/...), so a visitor who can only reach the site (a shared or forwarded link) still sees them
  async rewrites() {
    const api = (process.env.API_URL ?? "http://127.0.0.1:8000").replace(/\/$/, "");
    // /api/... also goes to the backend (the site's own /api/revalidate route is found first), so forms and bookings work for visitors who can only reach this site
    return {
      // the smaller sitemaps: /trip-sitemap.xml, /images-trips-sitemap.xml ... are served by src/app/sitemaps/[name]/route.ts (checked before the pages, so no page can take the address)
      beforeFiles: [{ source: "/:name([a-z-]+)-sitemap.xml", destination: "/sitemaps/:name" }],
      afterFiles: [
        { source: "/storage/:path*", destination: `${api}/storage/:path*` },
        { source: "/api/:path*", destination: `${api}/api/:path*` },
      ],
      fallback: [],
    };
  },
  // the index address WordPress (Yoast) sites use: the old site's was /sitemap_index.xml
  async redirects() {
    return [{ source: "/sitemap_index.xml", destination: "/sitemap.xml", permanent: true }];
  },
  trailingSlash: true,
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
