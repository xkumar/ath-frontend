import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/siteUrl";

/** What no crawler should read: the payment result pages, the data addresses behind the site and the backend (admin) address. */
const BLOCKED = ["/booking/", "/api/", "/backend"];

/** Search and AI crawlers the current website names one by one and welcomes (a crawler with its own group ignores the "*" group, so it carries the blocked addresses too). */
const WELCOME = [
  "ChatGPT-User",
  "GPTBot",
  "OAI-SearchBot",
  "Claude-Web",
  "Gemini-Deep-Research",
  "Google-Extended",
  "PerplexityBot",
  "Meta-ExternalFetcher",
  "Meta-WebIndexer",
  "Meta-Externalagent",
  "Amazonbot",
  "YouBot",
  "Applebot",
  "Googlebot",
  "Bingbot",
  "ClaudeBot",
];

/** SEO tools that are let in, but slowly: one request every 10 seconds. */
const SLOW = ["AhrefsBot", "SemrushBot", "MJ12bot"];

/** /robots.txt: the same crawler rules as the current website (without its WordPress-only /wp-admin/ lines). */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: BLOCKED },
      ...WELCOME.map((userAgent) => ({ userAgent, allow: "/", disallow: BLOCKED })),
      ...SLOW.map((userAgent) => ({ userAgent, allow: "/", disallow: BLOCKED, crawlDelay: 10 })),
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
