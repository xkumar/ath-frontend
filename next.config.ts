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
    // and the pictures of YouTube videos, which are resized like our own photos (the home page's video)
    remotePatterns: [...remotePatterns, { protocol: "https", hostname: "i.ytimg.com", pathname: "/vi/**" }],
    // backend photos are optimized from this site's /storage/ path, which adds the backend's login (src/lib/imageLoader.ts)
    loaderFile: "./src/lib/imageLoader.ts",
    // 75 is the normal picture quality; 90 is for small portraits that must stay crisp (the contact page representatives)
    qualities: [75, 90],
    // the optimizer refuses addresses on this computer unless told otherwise; only relevant while developing
    dangerouslyAllowLocalIP: process.env.NODE_ENV !== "production",
    formats: ["image/avif", "image/webp"],
  },
  // /storage/... and /api/... are passed on to the backend by src/app/storage/[...path]/route.ts and src/app/api/[...path]/route.ts,
  // which add the backend's Basic Auth login (a rewrite cannot)
  async rewrites() {
    return {
      // the smaller sitemaps: /trip-sitemap.xml, /images-trips-sitemap.xml ... are served by src/app/sitemaps/[name]/route.ts (checked before the pages, so no page can take the address)
      beforeFiles: [{ source: "/:name([a-z-]+)-sitemap.xml", destination: "/sitemaps/:name" }],
      afterFiles: [],
      fallback: [],
    };
  },
  // the index address WordPress (Yoast) sites use: the old site's was /sitemap_index.xml
  async redirects() {
    return [
      { source: "/sitemap_index.xml", destination: "/sitemap.xml", permanent: true },
      // the old site's pictures and files: /wp-content/uploads/2022/10/Makalu.jpg is now /storage/2022/10/Makalu.jpg (same year, month and
      // name). Done here, not in the Redirects of the admin: that one lowercases the address and never sees addresses with a file ending.
      { source: "/wp-content/uploads/:path*", destination: "/storage/:path*", permanent: true },
    ];
  },
  // basic protection on every answer: no guessing of file types, no framing by other sites, and no more of the address than needed is passed on
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
  poweredByHeader: false,
  trailingSlash: true,
  cacheComponents: true,
  // How long the data behind a page is kept (every "use cache" in src/lib uses this): after a minute the next visitor still gets the stored
  // copy at once and a fresh one is made behind it; only after 7 days without a visit does anyone wait. Saving in the admin clears it at once.
  cacheLife: { content: { stale: 300, revalidate: 60, expire: 60 * 60 * 24 * 7 } },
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
