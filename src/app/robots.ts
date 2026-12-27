import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/siteUrl";

/**
 * What no crawler should read: the payment result pages, the data addresses behind the site, the backend (admin) address and
 * Next.js's internal data requests (?_rsc=), which are duplicates of the pages and never shown to a visitor.
 */
const BLOCKED = ["/backend", "/booking/", "/api/", "/*?_rsc=", "/*&_rsc="];

/** Uploaded images and files (the logo in the structured data, trip photos) are served from /backend/storage/, so they must stay open. The longer path beats "Disallow: /backend". */
const OPEN = ["/", "/backend/storage/"];

/** Search and AI crawlers that are named and welcomed. One group, so they all share the same rules (and "*" is in it too). */
const WELCOME = [
  "*",
  "Googlebot",
  "Bingbot",
  "Applebot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "GPTBot",
  "Claude-SearchBot",
  "Claude-User",
  "ClaudeBot",
  "PerplexityBot",
  "Perplexity-User",
  "Google-Extended",
  "Gemini-Deep-Research",
  "Meta-ExternalAgent",
  "Meta-ExternalFetcher",
  "Meta-WebIndexer",
  "MistralAI-User",
  "Amazonbot",
  "YouBot",
  "CCBot",
];

/** SEO tools that are let in, but slowly: one request every 10 seconds. */
const SLOW = ["AhrefsBot", "SemrushBot", "MJ12bot"];

/** /robots.txt */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: WELCOME, allow: OPEN, disallow: BLOCKED },
      { userAgent: SLOW, allow: OPEN, disallow: BLOCKED, crawlDelay: 10 },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
