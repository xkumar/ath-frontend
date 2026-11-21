"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { Icon } from "@/icons/Icon";
import { siteImage } from "@/lib/media";

export type BlogCardData = {
  title: string;
  url: string;
  excerpt: string | null;
  category: { name: string; slug: string } | null;
  category_slugs?: string[];
  image: { url: string; alt: string } | null;
  published_at: string | null;
  read_minutes: number;
};

const PAGE = 12;
const fmtDate = (iso: string | null) => (iso ? new Date(iso).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" }) : "");
const CLOCK = (
  <Icon name="ui-clock" />
);

function PostCard({ p, big = false }: { p: BlogCardData; big?: boolean }) {
  return (
    <a className={`bp${big ? " big" : ""}`} href={p.url}>
      <span className="bp-m">{p.image ? <img src={siteImage(p.image.url, big ? 1080 : 750)} alt={p.image.alt} width={720} height={480} loading={big ? "eager" : "lazy"} decoding="async" /> : null}</span>
      <span className="bp-b">
        {p.category ? <span className="bp-cat">{p.category.name}</span> : null}
        <b>{p.title}</b>
        {big && p.excerpt ? <span className="bp-ex">{p.excerpt}</span> : null}
        <span className="bp-meta">
          <time dateTime={p.published_at ?? undefined}>{fmtDate(p.published_at)}</time>
          <i aria-hidden="true">&middot;</i>
          {CLOCK}
          <span>{p.read_minutes} min read</span>
        </span>
      </span>
    </a>
  );
}

/** Category chips and the cards of the posts. Every card is in the page's HTML (search engines see them all); the chips filter and "Show more" reveals the next ones. */
export function BlogList({ heading, intro, categories, posts, emptyText, current = "" }: { heading: string; intro: string; categories: { name: string; slug: string; count: number; url: string | null }[]; posts: BlogCardData[]; emptyText: string; current?: string }) {
  const [cat, setCat] = useState("");   // a category without a page only filters this list
  const [q, setQ] = useState("");
  const [shown, setShown] = useState(PAGE);
  // the category bar scrolls sideways: arrows at both ends, each shown only while there is more to see that way
  const bar = useRef<HTMLDivElement>(null);
  const [more, setMore] = useState({ left: false, right: false });
  const measure = useCallback(() => {
    const b = bar.current;
    if (!b) return;
    const max = b.scrollWidth - b.clientWidth;
    setMore({ left: b.scrollLeft > 2, right: b.scrollLeft < max - 2 });
  }, []);
  useEffect(() => {
    const b = bar.current;
    if (!b) return;
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(b);
    return () => ro.disconnect();
  }, [measure, categories.length]);
  const slide = (dir: number) => bar.current?.scrollBy({ left: dir * bar.current.clientWidth * 0.7, behavior: "smooth" });
  // a category without a page is reached from a category page as /blog/?category=slug
  useEffect(() => {
    const c = new URLSearchParams(window.location.search).get("category");
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the address is only known in the browser
    if (c && !current) setCat(c);
  }, [current]);
  const pick = (slug: string) => {
    setCat(slug);
    setShown(PAGE);
  };
  const needle = q.trim().toLowerCase();
  const matching = posts.filter((p) => (!cat || p.category_slugs?.includes(cat) || p.category?.slug === cat) && (!needle || `${p.title} ${p.excerpt ?? ""} ${p.category?.name ?? ""}`.toLowerCase().includes(needle)));
  // the first post is shown large with the next three beside it; the rest follow as a grid (fewer than four posts: only the grid)
  const feature = matching.length >= 4 ? matching.slice(0, 4) : [];
  const rest = matching.slice(feature.length);
  const visible = new Set(rest.slice(0, shown));
  return (
    <>
      <header className="bl-hero">
        <div>
          <h1>{heading}</h1>
          {intro ? <p className="ds-lead">{intro}</p> : null}
        </div>
        <label className="bl-search">
          <Icon name="ui-search" />
          <span className="sr">Search the blog</span>
          <input type="search" placeholder="Search articles, e.g. EBC in April" value={q} onChange={(e) => { setQ(e.target.value); setShown(PAGE); }} />
        </label>
      </header>
      {categories.length > 1 ? (
        <div className="bl-cats">
          <button type="button" className="bl-ar" aria-label="Scroll categories left" hidden={!more.left} onClick={() => slide(-1)}>
            <Icon name="ui-chevron-left" />
          </button>
          <div className="ac-chips" role="group" aria-label="Categories" ref={bar} onScroll={measure} style={{ "--fl": more.left ? "48px" : "0px", "--fr": more.right ? "48px" : "0px" } as React.CSSProperties}>
            {current ? (
              <Link className="ac-chip" href="/blog/" prefetch={false}>
                All posts
              </Link>
            ) : (
              <button type="button" className="ac-chip" aria-pressed={cat === ""} onClick={() => pick("")}>
                All posts
              </button>
            )}
            {categories.map((c) =>
              c.url ? (
                <Link className="ac-chip" href={c.url} prefetch={false} key={c.slug} aria-current={current === c.slug ? "page" : undefined}>
                  {c.name}
                </Link>
              ) : current ? (
                <Link className="ac-chip" href={`/blog/?category=${c.slug}`} prefetch={false} key={c.slug}>
                  {c.name}
                </Link>
              ) : (
                <button type="button" className="ac-chip" aria-pressed={cat === c.slug} key={c.slug} onClick={() => pick(c.slug)}>
                  {c.name}
                </button>
              ),
            )}
          </div>
          <button type="button" className="bl-ar" aria-label="Scroll categories right" hidden={!more.right} onClick={() => slide(1)}>
            <Icon name="ui-chevron-right" />
          </button>
        </div>
      ) : null}
      {!posts.length ? (
        <p className="of-empty">{emptyText}</p>
      ) : !matching.length ? (
        <p className="bl-empty" role="status">
          No articles match{needle ? ` “${q.trim()}”` : ""}. Try another word or category.
        </p>
      ) : (
        <>
          {feature.length ? (
            <div className="bl-top">
              <PostCard p={feature[0]} big />
              <div className="bl-side">
                {feature.slice(1).map((p) => (
                  <PostCard p={p} key={p.url} />
                ))}
              </div>
            </div>
          ) : null}
          {rest.length ? (
            <ul className={`bl-grid2 bl-cards${feature.length ? " bl-after" : ""}`}>
              {rest.map((p) => (
                <li key={p.url} hidden={!visible.has(p)}>
                  <PostCard p={p} />
                </li>
              ))}
            </ul>
          ) : null}
          {rest.length > shown ? (
            <div className="bl-more">
              <button type="button" className="tp-btn line" onClick={() => setShown((n) => n + PAGE)}>
                Show more articles
              </button>
            </div>
          ) : null}
        </>
      )}
    </>
  );
}
