import { revalidateTag } from "next/cache";

/**
 * The admin calls this right after something is saved, so the website shows the change at once
 * instead of waiting for its cache to expire. Protected by a shared secret.
 * Body: { "tags": ["trip-everest-base-camp-trek"] }   (use "trips" for every trip)
 */
export async function POST(req: Request) {
  const secret = process.env.REVALIDATE_SECRET;
  if (!secret || req.headers.get("x-revalidate-secret") !== secret) {
    return new Response("Forbidden", { status: 403 });
  }
  const body = (await req.json().catch(() => ({}))) as { tags?: unknown };
  const tags = Array.isArray(body.tags) ? body.tags.filter((t): t is string => typeof t === "string" && /^[\w-]{1,120}$/.test(t)) : [];
  for (const tag of tags) revalidateTag(tag, { expire: 0 });
  return Response.json({ ok: true, tags });
}
