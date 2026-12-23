import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { API, apiHeaders } from "@/lib/backend";

/**
 * Redirects (Website > Redirects in the admin): runs before any page is rendered. The rules are fetched from the backend and kept
 * for a short while, so a change in the admin is live within about half a minute. A rule is an old address, a new address and a
 * type (301, 302 or 410 "gone"). An old address ending in * covers a whole group and carries the matching part over to a * in the new one.
 */

type Rule = { from: string; to: string; status: number };
type Rules = { at: number; exact: Map<string, Rule>; wild: { prefix: string; rule: Rule }[] };

const KEEP_MS = 20_000;
let cache: Rules | null = null;
let pending: Promise<Rules> | null = null;

async function load(): Promise<Rules> {
  try {
    const res = await fetch(`${API}/api/redirects`, { headers: apiHeaders(), cache: "no-store", signal: AbortSignal.timeout(1500) });
    if (!res.ok) throw new Error(String(res.status));
    const rows: Rule[] = (await res.json()).data ?? [];
    const exact = new Map<string, Rule>();
    const wild: Rules["wild"] = [];
    for (const r of rows) {
      if (r.from.endsWith("*")) wild.push({ prefix: r.from.slice(0, -1), rule: r });
      else exact.set(r.from, r);
    }
    wild.sort((a, b) => b.prefix.length - a.prefix.length);   // the most specific group first
    return { at: Date.now(), exact, wild };
  } catch {
    // the backend is not reachable: keep the last list, or none, and try again soon (the site must never stop because of this)
    return { at: Date.now() - KEEP_MS + 5_000, exact: cache?.exact ?? new Map(), wild: cache?.wild ?? [] };
  }
}

async function rules(): Promise<Rules> {
  if (cache && Date.now() - cache.at < KEEP_MS) return cache;
  pending ??= load().finally(() => {
    pending = null;
  });
  cache = await pending;
  return cache;
}

// how often each rule was used, reported to the backend now and then (an approximate count is enough)
const used = new Map<string, number>();
let reported = 0;
function countUse(from: string) {
  used.set(from, (used.get(from) ?? 0) + 1);
  const secret = process.env.REVALIDATE_SECRET;
  if (!secret || Date.now() - reported < 30_000) return;
  reported = Date.now();
  const hits = Object.fromEntries(used);
  used.clear();
  fetch(`${API}/api/redirects/hits`, { method: "POST", headers: apiHeaders({ "Content-Type": "application/json", "x-revalidate-secret": secret }), body: JSON.stringify({ hits }) }).catch(() => {});
}

const GONE = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="robots" content="noindex"><meta name="viewport" content="width=device-width,initial-scale=1"><title>This page is gone</title></head><body style="font-family:Inter,Arial,sans-serif;max-width:32rem;margin:15vh auto;padding:0 1rem;line-height:1.6"><h1>This page is gone</h1><p>It has been removed and will not come back.</p><p><a href="/">Go to the home page</a></p></body></html>`;

export async function proxy(req: NextRequest) {
  let path = req.nextUrl.pathname.toLowerCase();
  if (!path.endsWith("/") && !path.split("/").pop()?.includes(".")) path += "/";   // the site uses a closing slash
  const { exact, wild } = await rules();

  let rule = exact.get(path);
  let rest = "";
  if (!rule) {
    const w = wild.find((x) => path.startsWith(x.prefix));
    if (w) {
      rule = w.rule;
      rest = path.slice(w.prefix.length);
    }
  }
  if (!rule) return NextResponse.next();
  countUse(rule.from);

  if (rule.status === 410) return new NextResponse(GONE, { status: 410, headers: { "content-type": "text/html; charset=utf-8", "x-robots-tag": "noindex" } });

  const target = new URL(rule.to.replace("*", rest), req.url);
  if (!/^https?:/i.test(rule.to) && target.pathname.toLowerCase() === path) return NextResponse.next();   // sends to itself: never loop
  if (!target.search) target.search = req.nextUrl.search;   // the visitor's ?query goes along
  return NextResponse.redirect(target, rule.status === 302 ? 302 : 301);
}

export const config = {
  // not for the site's own technical and file addresses; old ".html" addresses do come through, so they can be redirected
  matcher: ["/((?!api|_next|storage|m/|.*\\.(?!html$)[^/]*$).*)"],
};
