import Image from "next/image";
import { Breadcrumb } from "@/components/pages/Breadcrumb";
import { NewsletterSignup } from "@/components/pages/NewsletterSignup";
import { Icon } from "@/icons/Icon";
import { getForm } from "@/lib/forms";
import type { CmsPage } from "@/lib/pages";
import { SITE_URL } from "@/lib/siteUrl";

type C = {
  form_slug?: string;
  eyebrow: string;
  heading: string;
  lead?: string;
  card_title: string;
  card_sub: string;
  interests_label: string;
  note: string;
  note_link_label: string;
  note_link_url: string;
  gets_show?: boolean;
  gets_heading: string;
  gets_lead: string;
};
type D = { hero: { url: string; alt: string; width: number | null; height: number | null } | null; gets: { icon: string | null; title: string; text: string }[] };

/** Template "Newsletter" (designed in docs/mockups/newsletter.html): the headline with the sign-up card, then "What you will get". */
export async function NewsletterTemplate({ page }: { page: CmsPage<C, D> }) {
  const c = page.content;
  const { hero, gets } = page.data;
  const form = await getForm(c.form_slug || "newsletter");
  const ld = { "@context": "https://schema.org", "@type": "WebPage", "@id": `${SITE_URL}/${page.slug}/#page`, url: `${SITE_URL}/${page.slug}/`, name: page.title, description: c.lead, about: { "@id": `${SITE_URL}/#organization` } };
  return (
    <main className="tp pg" id="top">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
      <div className="tp-wrap">
        <Breadcrumb title={page.title} />
        <section className="nlp-hero" aria-labelledby="nlp-h">
          {hero ? <Image className="nlp-bg" src={hero.url} alt={hero.alt || page.title} width={hero.width ?? 1920} height={hero.height ?? 700} sizes="(max-width: 1300px) 95vw, 1200px" priority fetchPriority="high" /> : null}
          <div className="nlp-hl">
            {c.eyebrow ? <span className="nlp-eyebrow">{c.eyebrow}</span> : null}
            <h1 id="nlp-h">{c.heading}</h1>
            {c.lead ? <p>{c.lead}</p> : null}
          </div>
          {form ? <NewsletterSignup form={form} cardTitle={c.card_title} cardSub={c.card_sub} interestsLabel={c.interests_label} note={c.note} noteLinkLabel={c.note_link_label} noteLinkUrl={c.note_link_url} /> : null}
        </section>

        {c.gets_show !== false && gets.length ? (
          <section className="nlp-sec" aria-labelledby="nlp-g-h">
            <div className="nlp-sh">
              <h2 id="nlp-g-h">{c.gets_heading}</h2>
              {c.gets_lead ? <p>{c.gets_lead}</p> : null}
            </div>
            <ul className="nlp-gets">
              {gets.map((g) => (
                <li className="nlp-g" key={g.title}>
                  {g.icon ? (
                    <span className="nlp-gi">
                      <Icon name={g.icon} />
                    </span>
                  ) : null}
                  <h3>{g.title}</h3>
                  <p>{g.text}</p>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </div>
    </main>
  );
}
