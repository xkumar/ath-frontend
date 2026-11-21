/* eslint-disable @next/next/no-img-element */
import Image from "next/image";
import type { CSSProperties } from "react";
import { Breadcrumb } from "@/components/pages/Breadcrumb";
import { InlineInquiry } from "@/components/forms/InquiryModal";
import { OfficeStatus } from "@/components/pages/OfficeHours";
import { Icon } from "@/icons/Icon";
import { getForm } from "@/lib/forms";
import { flagFor } from "@/lib/flags";
import type { CmsPage } from "@/lib/pages";
import { ORG_ID } from "@/lib/schema";
import { SITE_NAME, SITE_URL } from "@/lib/siteUrl";
import { getContacts } from "@/lib/site";

type C = {
  heading: string; lead: string; map_show?: boolean; map_query?: string;
  quick_heading: string; whatsapp_title: string; whatsapp_text: string; call_title: string; call_text: string; email_title: string; email_text: string;
  book_title: string; book_text: string; book_url?: string;
  form_slug: string; form_heading: string; form_lead: string;
  office_heading: string; sos_heading: string; sos_text: string;
  reps_show?: boolean; reps_heading: string; reps_lead: string;
  faq_show?: boolean; faq_heading: string; faqs?: { question: string; answer: string }[];
};

const digits = (n: string) => n.replace(/\D+/g, "");

/** Template "Contact us" (designed in docs/mockups/contact.html). Numbers, e-mail, address, hours, SOS and the experts come from Site settings. */
export async function ContactTemplate({ page }: { page: CmsPage<C> }) {
  const c = page.content;
  const [{ experts, footer }, form] = await Promise.all([getContacts(), getForm(c.form_slug || "contact")]);
  const office = footer?.head_office ? { ...footer.head_office, hours: footer.head_office.hours ?? [] } : undefined;
  const sos = footer?.sos;
  const wa = experts.find((e) => e.whatsapp_url);
  const phone = office?.landlines[0];
  const email = office?.email;
  const address = office?.address ?? "";
  const mapQuery = (c.map_query || address || "Ace the Himalaya, Thamel, Kathmandu, Nepal").trim();
  const mapSrc = `https://www.google.com/maps?q=${encodeURIComponent(mapQuery)}&z=16&output=embed`;
  const mapLink = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapQuery)}`;
  const quick = [
    wa?.whatsapp_url ? { k: "wa", icon: "brand-whatsapp", title: c.whatsapp_title, text: c.whatsapp_text, action: "Start a chat", href: wa.whatsapp_url, ext: true } : null,
    phone ? { k: "call", icon: "ui-phone", title: c.call_title, text: `${phone.replace(/\s+/g, " ")}. ${c.call_text}`, action: "Call now", href: `tel:+${digits(phone)}`, ext: false } : null,
    email ? { k: "mail", icon: "ui-mail-box", title: c.email_title, text: `${email}. ${c.email_text}`, action: "Send an email", href: `mailto:${email}`, ext: false } : null,
    c.book_url ? { k: "cal", icon: "ui-calendar", title: c.book_title, text: c.book_text, action: "Choose a time", href: c.book_url, ext: true } : null,
  ].filter((q): q is NonNullable<typeof q> => !!q);
  const faqs = c.faqs ?? [];
  const ld = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ContactPage", "@id": `${SITE_URL}/contact-us/#page`, url: `${SITE_URL}/contact-us/`, name: c.heading,
        mainEntity: { "@id": ORG_ID },
      },
      faqs.length ? { "@type": "FAQPage", mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.question, acceptedAnswer: { "@type": "Answer", text: f.answer } })) } : null,
    ].filter(Boolean),
  };

  return (
    <main className="tp pg ct-page" id="top">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
      {c.map_show !== false ? (
        <section className="ct2-map" aria-label="Map of our Kathmandu office">
          <iframe title={`${SITE_NAME} head office on Google Maps`} src={mapSrc} loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen />
          {address ? (
            <div className="tp-wrap">
              <div className="ct2-mapcard">
                <b>{SITE_NAME}, head office</b>
                <span>{address}</span>
                <a href={mapLink} target="_blank" rel="noopener">
                  Open in Google Maps
                </a>
              </div>
            </div>
          ) : null}
        </section>
      ) : null}
      <div className="tp-wrap">
        <Breadcrumb title="Contact us" />
        <header className="pg-head">
          <h1>{c.heading}</h1>
          <p className="ds-lead">{c.lead}</p>
        </header>
        {office ? <OfficeStatus hours={office.hours} summary={office.time} /> : null}

        {quick.length ? (
          <section className="pg-sec ct2-quick" aria-label="Quick ways to reach us">
            <h2>{c.quick_heading}</h2>
            <ul style={{ "--n": quick.length } as CSSProperties}>
              {quick.map((q) => (
                <li key={q.k}>
                  <a className={`ct2-q ${q.k}`} href={q.href} {...(q.ext ? { target: "_blank", rel: "noopener" } : {})}>
                    <span className="ic">
                      <Icon name={q.icon} />
                    </span>
                    <h3>{q.title}</h3>
                    <p>{q.text}</p>
                    <b>
                      {q.action}
                      <Icon name="ui-arrow-right" className="go" />
                    </b>
                  </a>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        <section className="pg-sec" id="message">
          <div className="fm-wrap">
            <div>
              <h2>{c.form_heading}</h2>
              <p className="ct2-lead">{c.form_lead}</p>
              {form ? <InlineInquiry form={form} visible className="inq-card" idPrefix="ct" tripTitle="Contact us" tripSlug="" /> : <p>The message form is not available right now. Please use WhatsApp, phone or email above.</p>}
            </div>
            <aside className="fm-side">
              {office && (address || office.time || email) ? (
                <div className="fm-card">
                  <h3>{c.office_heading}</h3>
                  <ul>
                    {address ? (
                      <li>
                        <Icon name="ui-map-pin" />
                        {address}
                      </li>
                    ) : null}
                    {office.time ? (
                      <li>
                        <Icon name="ui-clock" />
                        Time: {office.time}
                      </li>
                    ) : null}
                    {email ? (
                      <li>
                        <Icon name="ui-mail-box" />
                        <a href={`mailto:${email}`}>{email}</a>
                      </li>
                    ) : null}
                  </ul>
                  <a className="tp-btn line ct-dir" href={mapLink} target="_blank" rel="noopener">
                    Get directions
                  </a>
                </div>
              ) : null}
              {sos && (sos.whatsapp || sos.mobile) ? (
                <div className="fm-card ct-sos">
                  <h3>
                    <Icon name="ui-warning" />
                    {c.sos_heading}
                  </h3>
                  <p>{c.sos_text}</p>
                  <ul>
                    {sos.whatsapp ? (
                      <li>
                        WhatsApp <a href={sos.whatsapp_url ?? "#"}>{sos.whatsapp.replace(/\s+/g, " ")}</a>
                      </li>
                    ) : null}
                    {sos.mobile ? (
                      <li>
                        Mobile <a href={`tel:+${digits(sos.mobile)}`}>{sos.mobile.replace(/\s+/g, " ")}</a>
                      </li>
                    ) : null}
                  </ul>
                </div>
              ) : null}
            </aside>
          </div>
        </section>

        {c.reps_show !== false && experts.length ? (
          <section className="pg-sec ct2-rsec">
            <h2>{c.reps_heading}</h2>
            <p className="ct2-lead">{c.reps_lead}</p>
            <ul className="ct2-reps">
              {experts.map((e) => (
                <li className="ct2-rep" key={e.tel + e.name}>
                  {e.photo ? <Image className="av" src={e.photo.url} alt={`${e.name}, ${e.country}`} width={128} height={128} quality={90} loading="lazy" /> : <span className="av ini" aria-hidden="true">{e.name.slice(0, 1)}</span>}
                  <div className="ct2-rn">
                    <h3>{e.name}</h3>
                    <p>
                      <img src={flagFor(e.country_code)} alt={`Flag of ${e.country}`} width={18} height={12} />
                      {e.country}
                    </p>
                    <a className={e.whatsapp_url ? "wa" : "tel"} href={e.whatsapp_url ?? `tel:${e.tel}`} {...(e.whatsapp_url ? { target: "_blank", rel: "noopener" } : {})}>
                      <Icon name={e.whatsapp_url ? "brand-whatsapp" : "ui-phone"} />
                      <span>{e.tel}</span>
                    </a>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        {c.faq_show !== false && faqs.length ? (
          <section className="pg-sec" style={{ maxWidth: 860 }}>
            <h2>{c.faq_heading}</h2>
            <div className="fq-grid">
              {faqs.map((f) => (
                <details className="fq" key={f.question}>
                  <summary>
                    <span>{f.question}</span>
                    <Icon name="ui-plus" />
                  </summary>
                  <div>
                    <p>{f.answer}</p>
                  </div>
                </details>
              ))}
            </div>
          </section>
        ) : null}
      </div>
    </main>
  );
}
