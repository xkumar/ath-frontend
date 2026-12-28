import Image from "next/image";
import Link from "@/components/site/Link";
import { PostProgress, PostToc, PostVideos, ShareMenu } from "@/components/blog/PostClient";
import { TripCardView } from "@/components/home/TripCard";
import { Breadcrumb } from "@/components/pages/Breadcrumb";
import type { BlogPost } from "@/lib/posts";
import { JsonLd } from "@/components/JsonLd";
import { postGraph } from "@/lib/schema";
import { getContacts } from "@/lib/site";
import { SITE_NAME, SITE_URL } from "@/lib/siteUrl";
import { Icon } from "@/icons/Icon";
import { siteImage } from "@/lib/media";

const fmtDate = (iso: string | null) => (iso ? new Date(iso).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" }) : "");
const CLOCK = (
  <Icon name="ui-clock" />
);

/* Only the banner image is a Next.js image; every other picture on the post (article, author, more posts) is a plain img. */
/* eslint-disable @next/next/no-img-element */

/** A single blog post: tags, title, excerpt, byline with share, contents, article, linked trips, author box and more posts. */
export async function BlogPostView({ post }: { post: BlogPost }) {
  const site = await getContacts();
  const a = post.author;
  const date = fmtDate(post.published_at);
  return (
    <main className="tp pg" id="top">
      <JsonLd data={postGraph(post, site)} />
      <PostProgress />
      <PostVideos />
      <div className="tp-wrap">
        <Breadcrumb title="Blog" href="/blog/" />
        <article aria-labelledby="post-title">
          <header className="bs-head">
            <h1 id="post-title">{post.title}</h1>
            {post.excerpt ? <p className="ds-lead">{post.excerpt}</p> : null}
            <div className="bs-by">
              {a ? (
                <p className="bs-who">
                  {a.photo ? <img src={siteImage(a.photo, 128)} alt={a.name} width={48} height={48} loading="eager" decoding="async" /> : null}
                  <b>{a.name}</b>
                </p>
              ) : null}
              <p className="bp-meta bs-meta">
                {date ? <time dateTime={post.published_at ?? undefined}>{date}</time> : null}
                {date ? <i aria-hidden="true">&middot;</i> : null}
                {CLOCK}
                <span>{post.read_minutes} min read</span>
              </p>
              <ShareMenu title={post.title} />
            </div>
          </header>
          {post.image ? (
            <figure className="bs-hero">
              <Image src={post.image.url} alt={post.image.alt || post.title} width={post.image.width || 1280} height={post.image.height || 720} sizes="(max-width: 1300px) 95vw, 1280px" priority fetchPriority="high" />
              {post.image.caption && post.image.caption !== post.title ? <figcaption>{post.image.caption}</figcaption> : null}
            </figure>
          ) : null}

          <div className="bs-grid">
            <aside className="bs-aside" aria-label="Table of contents">
              <PostToc toc={post.toc} />
            </aside>
            <div className="bs-body" id="bs-body">
              <div dangerouslySetInnerHTML={{ __html: post.body }} />
              {post.tags.length ? (
                <div className="bs-tags">
                  <span>Tags</span>
                  <ul className="bs-chips" aria-label="Tags">
                    {post.tags.map((t) => (
                      <li className="bs-chip" key={t}>
                        {t}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
              {post.faqs?.length ? (
                <section className="bs-faq" aria-labelledby="bs-faq-h">
                  <h2 id="bs-faq-h">{post.faqs_title || "Frequently asked questions"}</h2>
                  <div className="fq-grid">
                    {post.faqs.map((f) => (
                      <details className="fq" key={f.question}>
                        <summary>
                          <span>{f.question}</span>
                          <Icon name="ui-plus" />
                        </summary>
                        <div className="ds-rich" dangerouslySetInnerHTML={{ __html: f.answer }} />
                      </details>
                    ))}
                  </div>
                </section>
              ) : null}
              {post.trips.length ? (
                <aside className="bs-trip" aria-label="Featured trips">
                  <p className="bs-tl">{post.trips.length > 1 ? "Featured trips" : "Featured trip"}</p>
                  {post.trips.map((t, i) => (
                    <TripCardView t={t} i={i} key={t.slug} newTab />
                  ))}
                </aside>
              ) : null}
              {a ? (
                <footer className="bs-author">
                  {a.photo ? <img src={siteImage(a.photo, 256)} alt={a.name} width={72} height={72} loading="lazy" decoding="async" /> : null}
                  <address>
                    <b>
                      <span>Written by </span>
                      {a.name}
                    </b>
                    {a.bio ? <span>{a.bio}</span> : null}
                  </address>
                </footer>
              ) : null}
            </div>
          </div>
        </article>

        {post.more.length ? (
          <section className="tp-sec bs-rel" aria-labelledby="bs-rel-h">
            <div className="tp-sh">
              <h2 id="bs-rel-h">Keep reading</h2>
              <Link className="ds-all" href="/blog/">
                View all articles
                <Icon name="ui-arrow-right" />
              </Link>
            </div>
            <ul className="bl-grid2">
              {post.more.map((p) => (
                <li key={p.url}>
                  <Link className="bp" href={p.url}>
                    <span className="bp-m">{p.image ? <img src={siteImage(p.image, 750)} alt={p.title} width={720} height={480} loading="lazy" decoding="async" /> : null}</span>
                    <span className="bp-b">
                      <b>{p.title}</b>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </div>
    </main>
  );
}
