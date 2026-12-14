/* eslint-disable @next/next/no-img-element, @next/next/no-html-link-for-pages */
import { AdChat } from "@/components/ad/AdChat";
import { AdInquire } from "@/components/ad/AdInquire";
import "@/components/ad/adLanding.css";
import { InquiryProvider } from "@/components/forms/InquiryModal";
import { Icon } from "@/icons/Icon";
import { getTrip } from "@/lib/api";
import { getForm } from "@/lib/forms";
import { localHtml } from "@/lib/media";
import type { CmsPage } from "@/lib/pages";

type Link = { label: string; url: string };
type C = {
  nav?: Link[]; phone: string;
  heading?: string; facts?: { icon?: string | null; text: string }[]; price_label: string; price?: string; button_label: string;
  chat_show?: boolean; chat_id: string; chat_name: string; chat_status: string; chat_greeting: string; chat_questions?: string[];
  chat_placeholder: string; chat_disclaimer: string; chat_new: string; chat_end: string;
  reviews_show?: boolean; rank_text: string; reviews_link_label: string; reviews_link_url: string;
  footer_links?: Link[]; footer_phone: string; footer_email: string;
  bar_show?: boolean; call_label: string; call_number: string; whatsapp_label: string; whatsapp_number: string;
};
type D = {
  trip: string | null; legal: string | null;
  reviews: { id: number; name: string; rating: number; title: string | null; body: string; source: string | null }[];
};

const tel = (n: string) => `tel:${n.replace(/[^\d+]/g, "")}`;
const html = (s: string) => ({ __html: localHtml(s) });

/** Template "Ad landing page" (designed in docs/mockups/ebc-trek-ad.html). It has its own header and footer; see adLanding.css. */
export async function AdLandingTemplate({ page }: { page: CmsPage<C, D> }) {
  const c = page.content;
  const d = page.data;
  const [trip, inquiry] = await Promise.all([d.trip ? getTrip(d.trip) : null, getForm("trip-inquiry")]);
  const title = c.heading || trip?.display_title || page.title;
  const price = c.price || (trip?.price.from ? `USD ${trip.price.from.toLocaleString("en-US")}` : null);
  const bar = c.bar_show !== false;
  const chat = c.chat_show !== false;

  return (
    <InquiryProvider form={inquiry} tripTitle={trip?.display_title ?? title} tripSlug={trip?.slug ?? ""}>
      <div className={bar ? "adl ad-hasbar" : "adl"}>
        <header className="ad-hd">
          <div className="ad-wrap">
            {/* plain links on purpose: leaving this page loads the site with its own header and chat */}
            <a href="/">
              <img src="/ace-logo-white.svg" alt="Ace the Himalaya" width={91} height={56} />
            </a>
            <nav aria-label="Main">
              {(c.nav ?? []).map((l, i) => (
                <a key={i} href={l.url}>{l.label}</a>
              ))}
            </nav>
            <a className="ad-call" href={tel(c.phone)} aria-label={`Call ${c.phone}`}>
              <i>
                <Icon name="ui-phone" className="ad-ico" />
              </i>
              <span>{c.phone}</span>
            </a>
          </div>
        </header>

        <main>
          <div className={chat ? "ad-band" : "ad-band ad-nochat"}>
            <div className="ad-wrap">
              <div>
                <h1>{title}</h1>
                <ul className="ad-facts">
                  {(c.facts ?? []).map((f, i) => (
                    <li key={i}>
                      {f.icon ? <Icon name={f.icon} className="ad-ico" /> : null}
                      {f.text}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="ad-price">
                {price ? (
                  <p>
                    {c.price_label}
                    <b>{price}</b>
                  </p>
                ) : null}
                <AdInquire label={c.button_label} />
              </div>
            </div>
          </div>

          {chat ? (
            <AdChat
              botId={c.chat_id}
              name={c.chat_name}
              status={c.chat_status}
              greeting={c.chat_greeting}
              questions={c.chat_questions ?? []}
              placeholder={c.chat_placeholder}
              disclaimer={c.chat_disclaimer}
              newLabel={c.chat_new}
              endLabel={c.chat_end}
            />
          ) : null}
          {d.legal ? <div className="ad-legal" dangerouslySetInnerHTML={html(d.legal)} /> : null}

          {c.reviews_show !== false && d.reviews.length ? (
            <section className="ad-sec ad-rv">
              <div className="ad-wrap">
                <div className="ad-rank">
                  <img src="/m/logos/tripadvisor.svg" alt="Tripadvisor" />
                  <p>{c.rank_text}</p>
                </div>
                <div className="ad-cards">
                  {d.reviews.map((r) => (
                    <article className="ad-card" key={r.id}>
                      <div className="ad-who">
                        <i aria-hidden="true">{r.name.charAt(0).toUpperCase()}</i>
                        <div>
                          <b>{r.name}</b>
                          <div className="ad-stars" role="img" aria-label={`${r.rating} out of 5`}>{"★".repeat(r.rating)}</div>
                        </div>
                      </div>
                      {r.title ? <h3>{r.title}</h3> : null}
                      <p>{r.body}</p>
                      {r.source ? <small>Posted on {r.source}</small> : null}
                    </article>
                  ))}
                </div>
                {c.reviews_link_url ? (
                  <p className="ad-more">
                    <a href={c.reviews_link_url} target="_blank" rel="noopener">{c.reviews_link_label}</a>
                  </p>
                ) : null}
              </div>
            </section>
          ) : null}
        </main>

        <footer className="ad-ft">
          <nav aria-label="Footer">
            {(c.footer_links ?? []).map((l, i) => (
              <a key={i} href={l.url}>{l.label}</a>
            ))}
          </nav>
          <p>
            <span>
              Phone: <a href={tel(c.footer_phone.split(",")[0])}>{c.footer_phone}</a>
            </span>
            <span>
              Email: <a href={`mailto:${c.footer_email}`}>{c.footer_email}</a>
            </span>
          </p>
        </footer>

        {bar ? (
          <div className="ad-dock">
            <a className="ad-btn ad-line" href={tel(c.call_number)}>
              <Icon name="ui-phone" className="ad-ico" />
              {c.call_label}
            </a>
            <a className="ad-btn" href={`https://wa.me/${c.whatsapp_number.replace(/\D+/g, "")}`} target="_blank" rel="noopener">
              <Icon name="brand-whatsapp" className="ad-wa" />
              {c.whatsapp_label}
            </a>
          </div>
        ) : null}
      </div>
    </InquiryProvider>
  );
}
