import Link from "next/link";
import { CoverHead } from "@/components/pages/CoverHead";
import { Breadcrumb } from "@/components/pages/Breadcrumb";
import { BwcFaq } from "@/components/pages/BwcFaq";
import { Icon } from "@/icons/Icon";
import type { CmsPage } from "@/lib/pages";
import { SITE_URL } from "@/lib/siteUrl";

type Img = { url: string; alt: string; width: number | null; height: number | null };
type C = { heading: string; lead?: string; faq_show?: boolean; faq_heading: string; why_show?: boolean; why_heading: string };
type D = {
  banner: Img | null;
  promises: { icon: string | null; title: string; text: string }[];
  faqs: { question: string; answer: string }[];
  reasons: { icon: string | null; title: string; text: string; link_label: string | null; link_url: string | null }[];
};

const Ico = ({ name }: { name: string | null }) =>
  name ? (
    <span className="wi">
      <Icon name={name} />
    </span>
  ) : null;

/** Template "Book with confidence" (designed in docs/mockups/book-with-confidence.html): the introduction, the promises as cards, the questions and "Why travel with us?". */
export function BookWithConfidenceTemplate({ page }: { page: CmsPage<C, D> }) {
  const c = page.content;
  const { banner, promises, faqs, reasons } = page.data;
  const ld = [
    { "@context": "https://schema.org", "@type": "WebPage", "@id": `${SITE_URL}/${page.slug}/#page`, url: `${SITE_URL}/${page.slug}/`, name: page.title, description: c.lead, about: { "@id": `${SITE_URL}/#organization` } },
    ...(faqs.length && c.faq_show !== false
      ? [{ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.question, acceptedAnswer: { "@type": "Answer", text: f.answer } })) }]
      : []),
  ];
  return (
    <main className="tp pg" id="top">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
      <div className="tp-wrap">
        <Breadcrumb title={page.title} />
        <CoverHead className="pg-head fl-head" heading={c.heading} lead={c.lead} cover={banner} />

        {promises.length ? (
          <ul className="bw-grid">
            {promises.map((p) => (
              <li className="bw-c" key={p.title}>
                <Ico name={p.icon} />
                <div>
                  <h3>{p.title}</h3>
                  <p>{p.text}</p>
                </div>
              </li>
            ))}
          </ul>
        ) : null}

        {c.faq_show !== false && faqs.length ? <BwcFaq heading={c.faq_heading} faqs={faqs} /> : null}

        {c.why_show !== false && reasons.length ? (
          <section className="bw-sec" aria-labelledby="bw-wt-h">
            <div className="bw-sh">
              <h2 id="bw-wt-h">{c.why_heading}</h2>
            </div>
            <ul className="bw-why">
              {reasons.map((r) => (
                <li className="bw-w" key={r.title}>
                  <Ico name={r.icon} />
                  <div>
                    <h3>{r.title}</h3>
                    <p>{r.text}</p>
                    {r.link_label && r.link_url ? (
                      <Link className="bw-l" href={r.link_url} prefetch={false}>
                        {r.link_label}
                        <Icon name="ui-arrow-right" />
                      </Link>
                    ) : null}
                  </div>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </div>
    </main>
  );
}
