/* eslint-disable @next/next/no-img-element */
import Image from "next/image";
import Link from "@/components/site/Link";
import { AboutVideo } from "@/components/pages/AboutVideo";
import { AwardSwiper } from "@/components/pages/AwardSwiper";
import { Breadcrumb } from "@/components/pages/Breadcrumb";
import { ViewerProvider } from "@/components/ui/Viewer";
import type { CmsPage } from "@/lib/pages";
import { ORG_ID, SITE_ID } from "@/lib/schema";
import { SITE_URL } from "@/lib/siteUrl";
import { getContacts } from "@/lib/site";
import { Icon } from "@/icons/Icon";

type Img = { url: string; alt: string; width: number | null; height: number | null } | null;
type Item = { title: string; text: string };
type C = {
  heading: string; intro: string; tagline: string;
  hero_primary_label: string; hero_primary_url: string; hero_secondary_label: string; hero_secondary_url: string;
  stats?: { value: string; label: string }[];
  story_kicker: string; story_heading: string; story_body?: string; story_quote?: string; story_quote_by?: string; story_link_label?: string; story_link_url?: string;
  vision_heading: string; vision_text?: string; mission_heading: string; mission_text?: string;
  values_kicker: string; values_heading: string; values?: Item[];
  voices_show?: boolean; voices_kicker: string; voices_heading: string; voices_text?: string; voices_link_label?: string; voices_link_url?: string;
  give_kicker: string; give_heading: string; give_body?: string; give_link_label?: string; give_link_url?: string;
  award_show?: boolean; award_kicker: string; award_heading: string; award_text?: string; award_link_label?: string; award_link_url?: string;
  people_kicker: string; people_heading: string; people_text?: string; people_button_label: string; people_button_url?: string; founder?: string;
  cta_show?: boolean; cta_title: string; cta_text: string; cta_primary_label: string; cta_primary_url: string; cta_secondary_label: string; cta_secondary_url: string;
};
type Data = { reviews: { name: string; country: string | null; rating: number; title: string | null; body: string; source: string }[]; video: { code: string; thumb: Img } | null; story_image: Img; give_image: Img; people_image: Img ; award_images?: { image: Img }[] ; why: { eyebrow: string; heading: string; intro: string | null; points: (Item & { icon?: string | null })[]; video: { code: string; thumb: Img } | null; link_label: string | null; link_url: string | null } | null };

/** Colourful illustrated icons, in the order of the items (more items than icons start over). */
const VALUE_ICONS = ["smile", "leaf", "bulb", "people", "glass"];
const WHY_KEYS = ["mountain", "shield", "tag", "users", "mountain", "heart", "users", "check", "check", "check", "heart", "mountain", "tag", "check", "heart", "shield", "shield", "users", "mountain"];   // the home page's "Why choose Ace" pictures
const Colour = ({ name }: { name: string }) => (
  <span className="ab-ci">
    <Icon name={`about-${name}`} />
  </span>
);
// Each photo fills a box of another shape and is cropped to it, so "sizes" is the width the whole photo is drawn at, not the width of the box:
// asking for the box width would fetch a copy that is too small and gets stretched.
const pic = (m: Img, sizes: string, alt = "") => (m ? <Image src={m.url} alt={alt || m.alt} width={m.width || 1200} height={m.height || 800} sizes={sizes} quality={90} /> : null);

function Reason({ w, i }: { w: Item & { icon?: string | null }; i: number }) {
  // the illustration chosen on the home page, else one in turn
  const key = w.icon && WHY_KEYS.includes(w.icon) ? w.icon : WHY_KEYS[i % WHY_KEYS.length];
  return (
    <li className="wy-c">
      <span className="wi"><Icon name={`why-${key}`} /></span>
      <div>
        <h3>{w.title}</h3>
        <p>{w.text}</p>
      </div>
    </li>
  );
}

/** Template "About us" (designed in docs/mockups/about-us.html). */
export async function AboutTemplate({ page }: { page: CmsPage<C, Data> }) {
  const c = page.content;
  const d = page.data;
  const why = d.why?.points ?? [];
  const { seo } = await getContacts();
  // the page's own address, so a changed slug is followed
  const url = `${SITE_URL}/${page.slug}/`;
  const ld = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "AboutPage", "@id": `${url}#page`, url, name: page.seo.title || page.title, description: page.seo.description || c.intro || undefined,
        inLanguage: "en", isPartOf: { "@id": SITE_ID },
        breadcrumb: seo?.on.breadcrumbs ? { "@id": `${url}#breadcrumb` } : undefined,   // the trail itself is added by the page route
        about: { "@id": ORG_ID },
      },
    ],
  };
  return (
    <ViewerProvider>
      <main className="tp pg" id="top">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
        <div className="tp-wrap">
          <Breadcrumb title={page.title} />
          <header className="ab-hero">
            <div>
              <h1>{c.heading}</h1>
              <p className="ds-lead">{c.intro}</p>
              {c.tagline ? <div className="ab-for pg-text" dangerouslySetInnerHTML={{ __html: c.tagline }} /> : null}
              <div className="ab-hero-cta">
                <Link className="tp-btn gold" href={c.hero_primary_url}>{c.hero_primary_label}</Link>
                <Link className="tp-btn line" href={c.hero_secondary_url}>{c.hero_secondary_label}</Link>
              </div>
            </div>
            {d.video ? <AboutVideo code={d.video.code} title="Ace the Himalaya: experience the difference" thumb={d.video.thumb} /> : null}
          </header>

          {c.stats?.length ? (
            <ul className="ab-stats" aria-label="Ace the Himalaya in numbers">
              {c.stats.map((st) => {
                const m = /^(.*?)([+%])$/.exec(st.value.trim());
                return (
                  <li key={st.label}>
                    <b>
                      {m ? m[1] : st.value}
                      {m ? <em>{m[2]}</em> : null}
                    </b>
                    <span>{st.label}</span>
                  </li>
                );
              })}
            </ul>
          ) : null}

          {c.story_heading || c.story_body || c.story_quote || d.story_image ? (
          <section className="ab-sec ab-story" aria-labelledby="ab-st-h">
            {d.story_image ? <figure>{pic(d.story_image, "(max-width: 900px) 160vw, 760px")}</figure> : null}
            <div>
              {c.story_kicker ? <p className="bp-cat">{c.story_kicker}</p> : null}
              {c.story_heading ? <h2 id="ab-st-h">{c.story_heading}</h2> : null}
              {c.story_body ? <div className="ab-story-body" dangerouslySetInnerHTML={{ __html: c.story_body }} /> : null}
              {c.story_quote ? (
                <blockquote>
                  &ldquo;{c.story_quote}&rdquo;
                  {c.story_quote_by ? <cite>{c.story_quote_by}</cite> : null}
                </blockquote>
              ) : null}
              {c.story_link_label && c.story_link_url ? (
                <Link className="ds-all" href={c.story_link_url}>
                  {c.story_link_label}
                  <Icon name="ui-arrow-right" />
                </Link>
              ) : null}
            </div>
          </section>
          ) : null}

          {c.vision_text || c.mission_text ? (
            <section className="ab-sec ab-vm" aria-label="Vision and mission">
              {c.vision_text ? (
                <div className="ab-vmc">
                  <Colour name="eye" />
                  <h2>{c.vision_heading}</h2>
                  <div dangerouslySetInnerHTML={{ __html: c.vision_text }} />
                </div>
              ) : null}
              {c.mission_text ? (
                <div className="ab-vmc">
                  <Colour name="flag" />
                  <h2>{c.mission_heading}</h2>
                  <div dangerouslySetInnerHTML={{ __html: c.mission_text }} />
                </div>
              ) : null}
            </section>
          ) : null}

          {c.values?.length ? (
            <section className="ab-sec" aria-labelledby="ab-va-h">
              <div className="ab-sh">
                <p className="bp-cat">{c.values_kicker}</p>
                <h2 id="ab-va-h">{c.values_heading}</h2>
              </div>
              <ul className="ab-vals">
                {c.values.map((v, i) => (
                  <li key={v.title}>
                    <Colour name={VALUE_ICONS[i % VALUE_ICONS.length]} />
                    <h3>{v.title}</h3>
                    <p>{v.text}</p>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {d.why && why.length ? (
            <section className="ab-sec" aria-labelledby="ab-wy-h">
              <div className={d.why.video ? "ab-wy-split" : undefined}>
                <div>
                  <div className="ab-sh">
                    <p className="bp-cat">{d.why.eyebrow}</p>
                    <h2 id="ab-wy-h">{d.why.heading}</h2>
                    {d.why.intro ? <p>{d.why.intro}</p> : null}
                    {d.why.link_label && d.why.link_url ? (
                      <a className="ds-all" href={d.why.link_url} target="_blank" rel="noopener">
                        {d.why.link_label}
                        <Icon name="ui-arrow-right" />
                      </a>
                    ) : null}
                  </div>
                  <ul className="wy-grid">
                    {why.map((w, i) => (
                      <Reason w={w} i={i} key={w.title} />
                    ))}
                  </ul>
                </div>
                {d.why.video ? (
                  <div className="ab-wy-vid">
                    <AboutVideo code={d.why.video.code} title={d.why.heading} thumb={d.why.video.thumb} priority={false} />
                  </div>
                ) : null}
              </div>
            </section>
          ) : null}

          {c.give_body ? (
            <section className="ab-sec ab-give" aria-labelledby="ab-gv-h">
              <div>
                <p className="bp-cat">{c.give_kicker}</p>
                <h2 id="ab-gv-h">{c.give_heading}</h2>
                <div className="ab-rich" dangerouslySetInnerHTML={{ __html: c.give_body }} />
                {c.give_link_label ? (
                  <Link className="ds-all" href={c.give_link_url || "/responsible-travel/"}>
                    {c.give_link_label}
                    <Icon name="ui-arrow-right" />
                  </Link>
                ) : null}
              </div>
              {d.give_image ? <figure>{pic(d.give_image, "(max-width: 900px) 95vw, 520px")}</figure> : null}
            </section>
          ) : null}

          {c.voices_show !== false && d.reviews.length ? (
            <section className="ab-sec" aria-labelledby="ab-rv-h">
              <div className="ab-sh">
                <p className="bp-cat">{c.voices_kicker}</p>
                <h2 id="ab-rv-h">{c.voices_heading}</h2>
                {c.voices_text ? <p>{c.voices_text}</p> : null}
              </div>
              <ul className="ab-rv">
                {d.reviews.map((r, i) => (
                  <li key={i}>
                    <div className="ab-rv-s" role="img" aria-label={`${r.rating} out of 5 stars`}>
                      {Array.from({ length: r.rating }).map((_, k) => (
                        <Icon name="ui-star-small" key={k} />
                      ))}
                    </div>
                    {r.title ? <h3>{r.title}</h3> : null}
                    <p>{r.body}</p>
                    <div className="ab-rv-by">
                      <b>{r.name}</b>
                      <span>{[r.country, r.source].filter(Boolean).join(" · ")}</span>
                    </div>
                  </li>
                ))}
              </ul>
              {c.voices_link_label && c.voices_link_url ? (
                <Link className="ds-all ab-rv-all" href={c.voices_link_url}>
                  {c.voices_link_label}
                  <Icon name="ui-arrow-right" />
                </Link>
              ) : null}
            </section>
          ) : null}

          {c.award_show !== false && c.award_text ? (
            <section className={`ab-sec ab-award${d.award_images?.length ? "" : " solo"}`} aria-labelledby="ab-aw-h">
              <div>
                <p className="bp-cat">{c.award_kicker}</p>
                <h2 id="ab-aw-h">{c.award_heading}</h2>
                <p>{c.award_text}</p>
                {c.award_link_label && c.award_link_url ? (
                  <Link className="ds-all" href={c.award_link_url}>
                    {c.award_link_label}
                    <Icon name="ui-arrow-right" />
                  </Link>
                ) : null}
              </div>
              {d.award_images?.length ? <AwardSwiper items={d.award_images} /> : null}
            </section>
          ) : null}

          {c.people_text ? (
            <section className="ab-sec ab-team" aria-labelledby="ab-tm-h">
              {d.people_image ? pic(d.people_image, "(max-width: 900px) 190vw, 1170px") : null}
              <div>
                <p className="bp-cat">{c.people_kicker}</p>
                <h2 id="ab-tm-h">{c.people_heading}</h2>
                {c.people_text ? c.people_text.split(/\n\s*\n/).map((para, i) => <p key={i}>{para}</p>) : null}
                {c.people_button_url ? (
                  <Link className="tp-btn gold" href={c.people_button_url}>
                    {c.people_button_label}
                  </Link>
                ) : null}
              </div>
            </section>
          ) : null}

          {c.cta_show !== false ? (
            <section className="ab-cta ab-cta-light">
              <div>
                <h2>{c.cta_title}</h2>
                <p>{c.cta_text}</p>
              </div>
              <div>
                <Link className="tp-btn gold" href={c.cta_primary_url}>{c.cta_primary_label}</Link>
                <Link className="tp-btn line" href={c.cta_secondary_url}>{c.cta_secondary_label}</Link>
              </div>
            </section>
          ) : null}
        </div>
      </main>
    </ViewerProvider>
  );
}
