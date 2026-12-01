/**
 * The Laravel backend sits behind nginx Basic Auth. Every request this site makes to it carries the login from
 * API_BASIC_AUTH ("user:password"). It is only read on the server, so it never reaches the browser.
 * Visitors' browsers never talk to the backend directly: /api/... and /storage/... on this site are passed on by
 * src/app/api/[...path]/route.ts and src/app/storage/[...path]/route.ts, which add the login.
 */

export const API = (process.env.API_URL ?? "http://127.0.0.1:8000").replace(/\/$/, "");

const login = process.env.API_BASIC_AUTH;
const authorization = login ? `Basic ${Buffer.from(login).toString("base64")}` : null;

/** Headers for a request to the backend: JSON by default, the Basic Auth login, and anything passed in. */
export function apiHeaders(extra: HeadersInit = {}): Headers {
  const h = new Headers({ Accept: "application/json" });
  new Headers(extra).forEach((v, k) => h.set(k, v));
  if (authorization) h.set("Authorization", authorization);
  return h;
}

// connection-level headers that must not be copied from one hop to the next
const HOP = ["connection", "keep-alive", "transfer-encoding", "upgrade", "proxy-authorization", "proxy-connection", "te", "trailer"];

/** Passes a visitor's request on to the same path on the backend, with the login added, and returns the backend's answer. */
export async function forward(req: Request, path: string): Promise<Response> {
  const url = new URL(req.url);
  const headers = new Headers(req.headers);
  for (const k of [...HOP, "host", "content-length", "accept-encoding"]) headers.delete(k);
  if (authorization) headers.set("Authorization", authorization);
  headers.set("X-Forwarded-Host", url.host);
  headers.set("X-Forwarded-Proto", url.protocol.replace(":", ""));
  const ip = req.headers.get("x-forwarded-for") ?? req.headers.get("x-real-ip");
  if (ip) headers.set("X-Forwarded-For", ip);

  const hasBody = req.method !== "GET" && req.method !== "HEAD";
  const res = await fetch(`${API}${path}${url.search}`, {
    method: req.method,
    headers,
    body: hasBody ? req.body : undefined,
    redirect: "manual",
    cache: "no-store",
    ...(hasBody ? { duplex: "half" } : {}),
  } as RequestInit);

  // fetch has already unpacked a compressed body, so the size and encoding headers no longer match it
  const out = new Headers(res.headers);
  for (const k of [...HOP, "content-encoding", "content-length", "www-authenticate"]) out.delete(k);
  return new Response(res.body, { status: res.status, statusText: res.statusText, headers: out });
}
