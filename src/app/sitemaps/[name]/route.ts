import { sitemapFile, xmlResponse } from "@/lib/sitemapXml";

/** One of the smaller sitemaps. Its public address is /{name}-sitemap.xml (next.config.ts rewrites it to here). */
export async function GET(_req: Request, ctx: { params: Promise<{ name: string }> }) {
  const { name } = await ctx.params;
  const xml = /^[a-z-]{2,30}$/.test(name) ? await sitemapFile(name) : null;

  return xml ? xmlResponse(xml) : new Response("Not found", { status: 404, headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
