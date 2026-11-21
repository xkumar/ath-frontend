import { Breadcrumb } from "@/components/pages/Breadcrumb";
import { PostToc } from "@/components/blog/PostClient";
import { localHtml } from "@/lib/media";
import type { CmsPage } from "@/lib/pages";
import { SITE_URL } from "@/lib/siteUrl";

type D = {
  html: string;
  toc: { id: string; title: string }[];
  updated: string | null;
  notice: { title: string | null; html: string | null } | null;
};

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/**
 * Template "Policy page" (designed in docs/mockups/sustainability-policy.html and terms.html): a long text with an "On this page" list made from
 * its headings. Optional: a version line, and a highlighted notice above the text.
 */
export function PolicyTemplate({ page }: { page: CmsPage<Record<string, never>, D> }) {
  const { html, toc, updated, notice } = page.data;
  const text =
    (notice?.html ? `<aside class="lf-notice"${notice.title ? ' aria-labelledby="lf-nt"' : ""}>${notice.title ? `<b id="lf-nt">${esc(notice.title)}</b>` : ""}${notice.html}</aside>` : "") +
    html;
  const ld = { "@context": "https://schema.org", "@type": "WebPage", "@id": `${SITE_URL}/${page.slug}/#page`, url: `${SITE_URL}/${page.slug}/`, name: page.title, about: { "@id": `${SITE_URL}/#organization` } };
  return (
    <main className="tp pg" id="top">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
      <div className="tp-wrap">
        <Breadcrumb title={page.title} trail={[{ label: "About Us", href: "/about-us/" }]} />
        <header className="pg-head">
          <h1>{page.title}</h1>
          {updated ? <div className="lf-up" dangerouslySetInnerHTML={{ __html: localHtml(updated) }} /> : null}
        </header>
        <div className="bs-grid pl-grid">
          {toc.length ? (
            <aside className="bs-aside" aria-label="On this page">
              <PostToc toc={toc} />
            </aside>
          ) : null}
          <div className="bs-body pl-body" id="bs-body" dangerouslySetInnerHTML={{ __html: localHtml(text) }} />
        </div>
      </div>
    </main>
  );
}
