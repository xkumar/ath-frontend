
/**
 * Shared helpers for the trip page components (src/components/trip/*) and the data handed to the mockup scripts.
 * Class names, ids and structure of the components are the mockup's (docs/mockups/trip.html), so its CSS and scripts apply unchanged.
 */


export const esc = (s: unknown) =>
  String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
export const num = (n: number) => n.toLocaleString("en-US");
export const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
export const SHORT = MONTHS.map((m) => m.slice(0, 3));

export function fmt(date: string) {
  const [y, m, d] = date.split("-");
  return `${SHORT[Number(m) - 1]} ${d}, ${y}`;
}
export const pad = (n: number) => String(n).padStart(2, "0");
/** Links in the text written in the admin open in a new tab (in-page #links, mail and phone links keep their own behaviour). */
export const newTabLinks = (h: string) =>
  h.replace(/<a\s([^>]*?)>/gi, (tag, attrs: string) => {
    const href = /href\s*=\s*["']([^"']*)["']/i.exec(attrs)?.[1] ?? "";
    if (!href || /^(#|mailto:|tel:|javascript:)/i.test(href) || /\btarget\s*=/i.test(attrs)) return tag;
    // a link marked "No follow" in the editor keeps that next to "noopener"
    const rel = /\brel\s*=\s*["']([^"']*)["']/i.exec(attrs)?.[1] ?? "";
    const rest = attrs.replace(/\brel\s*=\s*["'][^"']*["']/i, "").trim();
    return `<a ${rest} target="_blank" rel="${/\bnofollow\b/i.test(rel) ? "noopener nofollow" : "noopener"}">`;
  });

/** The WeTravel checkout link of a departure (HBL trips read the dates from the same link shape). Built here, not sent for every departure. */
export const bookUrl = (wetravelRef: string | null, start: string, end: string) =>
  `https://www.wetravel.com/checkout_embed?uuid=${wetravelRef || "0"}&date=${encodeURIComponent(JSON.stringify({ startDate: `${start}T06:15:00.000Z`, endDate: `${end}T06:15:00.000Z` }))}&source=widget_calendar`;

export const rich = (h: string | null | undefined) => newTabLinks(h ?? "");

export const DASH = ["#22C55E", "#84CC16", "#EAB308", "#F97316", "#EF4444"];

export const NOTE_CHARS = 200;
export const NOTE_ICON: Record<string, string> = { info: "ui-info", plane: "ui-plane", heli: "ui-helicopter" };

export const plainText = (html: string) =>
  html
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#0?39;|&rsquo;|&lsquo;/g, "'")
    .replace(/\s+/g, " ")
    .trim();

export const nf = (n: number) => n.toLocaleString("en-US");


// The booking calendar script (app.js) knows the older status names: open, limited, full.
export const LEGACY_STATUS: Record<string, string> = { available: "open", guaranteed: "open", selling_fast: "open", limited: "limited", sold_out: "full" };
export const ST_LABEL: Record<string, [string, string]> = {
  available: ["check", "Available"],
  guaranteed: ["guaranteed", "Guaranteed"],
  selling_fast: ["flame", "Selling fast"],
  limited: ["warn", "Limited"],
  sold_out: ["out", "Sold out"],
};

export const INC_ICON_ORDER = ["accommodation", "meals", "transport", "guide", "permits", "benefits", "admin"];

/** The <li> contents of a rich-text list, with paragraph tags removed. */
export function listItems(html: string | null | undefined): string[] {
  return ((html ?? "").match(/<li[^>]*>[\s\S]*?<\/li>/gi) ?? []).map((li) => li.replace(/^<li[^>]*>|<\/li>$/gi, "").replace(/<\/?p[^>]*>/gi, ""));
}



/** The site a review came from: its mark goes in the top right corner of the card. */
export const SITES: Record<string, { name: string; icon: string; color: string }> = {
  tripadvisor: { name: "Tripadvisor", icon: "brand-tripadvisor", color: "#00AA6C" },
  google: { name: "Google", icon: "brand-google", color: "#FBBC04" },
  trustpilot: { name: "Trustpilot", icon: "brand-trustpilot", color: "#00B67A" },
};

export const AV = ["#7E22CE", "#0F766E", "#A16207", "#0369A1", "#9A3412", "#BE185D", "#4D7C0F", "#1D4ED8"];

/** Data the mockup scripts read (elevation chart, booking form, provider routing, video). */

/** The map part of the map section: a map picture, a map file or an elevation profile. */
export const hasMapPart = (t: import("@/lib/types").Trip) => !!(t.map.image || t.map.file || t.map.elevation.length > 1);
/** The trek video (a YouTube link). */
export const hasVideo = (t: import("@/lib/types").Trip) => !!t.video?.url.match(/v=([\w-]+)/);
/** The map section shows only when there is a map or a trek video. */
export const hasMap = (t: import("@/lib/types").Trip) => hasMapPart(t) || hasVideo(t);
