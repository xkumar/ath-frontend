import { sitemapIndex, xmlResponse } from "@/lib/sitemapXml";

/** /sitemap.xml: an index of the smaller sitemaps (page, trip, destination, activity, region, post, category, team and the picture sitemaps). */
export async function GET() {
  return xmlResponse(await sitemapIndex());
}
