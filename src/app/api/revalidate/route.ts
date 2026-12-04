import { revalidateTag } from "next/cache";

/**
 * The admin calls this right after something is saved, so the website shows the change at once
 * instead of waiting for its cache to expire. Protected by a shared secret.
 * Body: { "tags": ["trip-everest-base-camp-trek"], "stale": ["content"] }   (use "trips" for every trip)
 * "tags" are dropped: the next visitor waits for the new page. "stale" ones are only marked old: the next visitor still gets the
 * stored copy at once while the new one is made ("content" is on everything, so whatever else lists the saved item follows).
 */
export async function POST(req: Request) {
  const secret = process.env.REVALIDATE_SECRET;
  if (!secret || req.headers.get("x-revalidate-secret") !== secret) {
    return new Response("Forbidden", { status: 403 });
  }
  const body = (await req.json().catch(() => ({}))) as { tags?: unknown; stale?: unknown };
  const names = (v: unknown) => (Array.isArray(v) ? v.filter((t): t is string => typeof t === "string" && /^[\w-]{1,120}$/.test(t)) : []);
  const [tags, stale] = [names(body.tags), names(body.stale)];
  for (const tag of stale) revalidateTag(tag, "max");
  for (const tag of tags) revalidateTag(tag, { expire: 0 });
  return Response.json({ ok: true, tags, stale });
}
