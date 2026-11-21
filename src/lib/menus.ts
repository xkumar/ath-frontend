import { cacheLife, cacheTag } from "next/cache";

const API = process.env.API_URL ?? "http://127.0.0.1:8000";

export type MenuNode = { type: string; title: string; url: string | null; days: string | null; new_tab: boolean; children: MenuNode[] };
export type Menus = Record<string, MenuNode[]>;

/** Menus managed in the admin (Website > Menus). Falls back to the mockup's static menus if the API is down. */
export async function getMenus(): Promise<Menus> {
  "use cache";
  cacheLife("minutes");
  cacheTag("menus");   // the admin clears this when a menu is saved (see /api/revalidate)
  try {
    const res = await fetch(`${API}/api/menus`, { headers: { Accept: "application/json" } });
    if (!res.ok) return {};
    return (await res.json()).data as Menus;
  } catch {
    return {};
  }
}

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

type Link = { t: string; u: string; n: boolean };
export type NavItem =
  | { key: string; label: string; url: string | null; kind: "link" }
  | { key: string; label: string; url: string | null; kind: "tabs"; tabs: { n: string; u: string | null; t: [string, string | null, string | null, boolean][] }[] }
  | { key: string; label: string; url: string | null; kind: "cols"; cols: [string, Link[]][] };

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/**
 * Header navigation from the admin "Header" menu.
 *  - top item without children        -> plain link
 *  - children are Headings (no link)  -> columns of links (the About Us layout)
 *  - otherwise                        -> mega menu: children are tabs, grandchildren are trips/links
 */
export function navFromMenu(nodes: MenuNode[] | undefined): NavItem[] | null {
  if (!nodes?.length) return null;
  return nodes.map((n, i) => {
    const key = `${slug(n.title) || "item"}-${i}`;
    if (!n.children.length) return { key, label: n.title, url: n.url, kind: "link" as const };
    if (n.children.some((c) => c.type === "text")) {
      const cols: [string, Link[]][] = [];
      const loose: Link[] = [];
      for (const c of n.children) {
        if (c.type === "text" || c.children.length) cols.push([c.title, c.children.map((g) => ({ t: g.title, u: g.url ?? "#", n: g.new_tab }))]);
        else if (c.url) loose.push({ t: c.title, u: c.url, n: c.new_tab });
      }
      if (loose.length) cols.push(["More", loose]);
      return { key, label: n.title, url: n.url, kind: "cols" as const, cols };
    }
    return {
      key,
      label: n.title,
      url: n.url,
      kind: "tabs" as const,
      tabs: n.children.map((c) => ({ n: c.title, u: c.url, t: c.children.map((g): [string, string | null, string | null, boolean] => [g.title, g.days, g.url, g.new_tab]) })),
    };
  });
}

const FOOTER: Record<string, string> = {
  Destinations: "footer-destinations",
  "Main Activities": "footer-activities",
  Company: "footer-company",
  "Useful Links": "footer-useful",
};

/** Replaces the footer link columns with the admin menus (columns without a menu keep the mockup's links). */
export function footerHtml(html: string, menus: Menus) {
  return html.replace(/<nav class="ft-col" aria-label="([^"]+)">[\s\S]*?<\/nav>/g, (whole, label: string) => {
    const nodes = menus[FOOTER[label]];
    if (!nodes?.length) return whole;
    const li = nodes
      .map((n) => `<li><a href="${esc(n.url ?? "#")}"${n.new_tab ? ' target="_blank" rel="noopener"' : ""}>${esc(n.title)}</a></li>`)
      .join("");
    return `<nav class="ft-col" aria-label="${esc(label)}"><h3>${esc(label)}</h3><ul>${li}</ul></nav>`;
  });
}
