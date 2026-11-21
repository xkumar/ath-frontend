/** The public address of the site (canonical links, social cards, sitemap). Set NEXT_PUBLIC_SITE_URL in production. */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? (process.env.NODE_ENV === "production" ? "https://www.acethehimalaya.com" : "http://localhost:3000")).replace(/\/$/, "");
export const SITE_NAME = "Ace the Himalaya";
