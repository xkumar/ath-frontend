"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Icon } from "@/icons/Icon";

type Item = { label: string; url: string; hidden?: boolean };
type Bar = { edit: Item | null; more: Item[]; create: Item[]; dashboard: string };

const CLOSED = "ath-bar-closed";

/**
 * The "edit this page" bar for admins and editors who are logged in to the admin in this browser. The admin sets the
 * ath_staff cookie; without it nothing is requested, so visitors are unaffected. The backend checks the login itself.
 */
export function AdminBar() {
  const path = usePathname();
  const [found, setFound] = useState<{ path: string; bar: Bar } | null>(null);
  const [closed, setClosed] = useState(false);

  useEffect(() => {
    if (!/(?:^|; )ath_staff=/.test(document.cookie)) return;
    const stop = new AbortController();
    fetch(`/api/admin-bar/?path=${encodeURIComponent(path)}`, { signal: stop.signal, cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((json: { data: Bar | null } | null) => {
        try {
          setClosed(localStorage.getItem(CLOSED) === "1");
        } catch {}
        setFound(json?.data ? { path, bar: json.data } : null);
      })
      .catch(() => {}); // the bar is a shortcut: the page works without it
    return () => stop.abort();
  }, [path]);

  if (!found || found.path !== path) return null;
  const { edit, more, create, dashboard } = found.bar;

  const toggle = (next: boolean) => {
    setClosed(next);
    try {
      localStorage.setItem(CLOSED, next ? "1" : "0");
    } catch {}
  };

  if (closed) {
    return (
      <aside className="admin-bar" aria-label="Admin shortcuts">
        <button type="button" className="ab-main" onClick={() => toggle(false)}>
          Edit
        </button>
      </aside>
    );
  }

  const open = (i: Item, className?: string) => (
    <a key={i.url} className={className} href={i.url} target="_blank" rel="noopener">
      {i.label}
    </a>
  );

  return (
    <aside className="admin-bar" aria-label="Admin shortcuts">
      {edit ? open(edit, "ab-main") : null}
      {edit?.hidden ? <span className="ab-tag">Hidden</span> : null}
      {more.map((i) => open(i))}
      <details key={path}>
        <summary>+ New</summary>
        <div>{create.map((i) => open(i))}</div>
      </details>
      <a href={dashboard} target="_blank" rel="noopener">
        Dashboard
      </a>
      <button type="button" className="ab-x" aria-label="Minimise the admin bar" onClick={() => toggle(true)}>
        <Icon name="ui-close" />
      </button>
    </aside>
  );
}
