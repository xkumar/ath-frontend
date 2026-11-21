"use client";

import { useEffect } from "react";

/** Tells the backend which address was not found (and where the visitor came from), so it shows up in the admin under Broken links. */
export function NotFoundLogger() {
  useEffect(() => {
    fetch("/api/not-found/", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ path: window.location.pathname, referrer: document.referrer.slice(0, 300) || null }),
      keepalive: true,
    }).catch(() => {});
  }, []);
  return null;
}
