import { readFile } from "node:fs/promises";
import path from "node:path";
import { SITE_URL } from "@/lib/siteUrl";

/**
 * /llms.txt: a plain-text summary of the site for AI tools (who we are, the main trips and guides, with links).
 * The text lives in src/content/llms.txt; {{SITE}} stands for the address of the site. It is sent as UTF-8 and says so
 * in the Content-Type, so the dashes and apostrophes are read correctly (without the charset, readers have to guess).
 */
export async function GET() {
  const file = await readFile(path.join(process.cwd(), "src/content/llms.txt"), "utf8");
  const body = file.replace(/^﻿/, "").replaceAll("{{SITE}}", SITE_URL.replace(/\/$/, ""));
  return new Response(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=3600",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
