import Image from "next/image";
import { cacheLife } from "next/cache";
import Link from "@/components/site/Link";
import { Associated } from "@/components/site/Associated";
import { Newsletter } from "@/components/home/Newsletter";
import type { FormDefinition } from "@/lib/forms";
import type { FooterData } from "@/lib/site";
import type { MenuNode, Menus } from "@/lib/menus";
import { flagFor } from "@/lib/flags";
import { Icon } from "@/icons/Icon";
import { siteImage } from "@/lib/media";

/** Footer link columns: the admin menu when there is one, otherwise these. */
const COLUMNS: { label: string; menu: string; fallback: string[] }[] = [
  { label: "Destinations", menu: "footer-destinations", fallback: ["Nepal", "Bhutan", "Tibet", "Multi Country"] },
  { label: "Main Activities", menu: "footer-activities", fallback: ["Trekking in Nepal", "Luxury Treks", "Climbing and Expedition", "Mountain Biking in Nepal"] },
  { label: "Company", menu: "footer-company", fallback: ["About Us", "Meet Our Team", "17 Reasons to Choose Ace", "Awards and Achievements", "Contact Us", "Mission Statement"] },
  { label: "Useful Links", menu: "footer-useful", fallback: ["Blog", "Terms and Conditions", "Sustainability Policy", "Privacy Policy", "Cookie Policy", "Site Map"] },
];

function FooterLink({ node }: { node: Pick<MenuNode, "title" | "url" | "new_tab"> }) {
  const url = node.url || "#";
  if (/^https?:/i.test(url) || node.new_tab) {
    return (
      <a href={url} target={node.new_tab ? "_blank" : undefined} rel={node.new_tab ? "noopener" : undefined}>
        {node.title}
      </a>
    );
  }
  return (
    <Link href={url}>
      {node.title}
    </Link>
  );
}

const SOCIAL: { key: string; label: string; icon: string }[] = [
  {
    key: "facebook",
    label: "Facebook",
    icon: "brand-facebook"
  },
  {
    key: "facebook_group",
    label: "Facebook group",
    icon: "brand-facebook-group"
  },
  {
    key: "instagram",
    label: "Instagram",
    icon: "brand-instagram"
  },
  {
    key: "youtube",
    label: "YouTube",
    icon: "brand-youtube"
  },
  {
    key: "tiktok",
    label: "TikTok",
    icon: "brand-tiktok"
  },
  {
    key: "x_twitter",
    label: "X (Twitter)",
    icon: "brand-x-twitter"
  }
];

/** The current year for the copyright line, computed once and cached (the page may not read the clock while it is prerendered). */
async function currentYear() {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}

/** The part of the footer below the link columns: review sites, social links, head office, SOS, representatives, copyright. All from Site settings. */
async function FooterLower({ f }: { f: FooterData }) {
  const o = f.head_office;
  const year = await currentYear();
  const legal = [
    f.legal?.tourism_license_no ? `Tourism License No. ${f.legal.tourism_license_no}` : null,
    f.legal?.company_reg_no ? `Company Regd. ${f.legal.company_reg_no}` : null,
  ].filter(Boolean).join(" · ");
  return (
    <>
      {f.recommended.length || Object.keys(f.social).length ? (
        <div className="ft-band">
          {f.recommended.length ? (
            <div className="ft-rec">
              <p>Recommended on:</p>
              <div>
                {f.recommended.map((r, i) => (
                  <a key={i} href={r.url ?? "#"} target="_blank" rel="nofollow noopener" aria-label={r.logo.alt}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={siteImage(r.logo.url, 384)} alt={r.logo.alt} loading="lazy" decoding="async" />
                  </a>
                ))}
              </div>
            </div>
          ) : null}
          <div className="ft-soc">
            <p>Follow us:</p>
            <div>
              {SOCIAL.filter((x) => f.social[x.key]).map((x) => (
                <a key={x.key} href={f.social[x.key]} target="_blank" rel="nofollow noopener" aria-label={x.label}>
                  <Icon name={x.icon} />
                </a>
              ))}
            </div>
          </div>
        </div>
      ) : null}
      <div className="ft-mid">
        <div className="ft-office">
          <span className="ft-chip">Head office</span>
          {o.address ? <h3>{o.address}</h3> : null}
          <ul>
            {o.landlines.length ? (
              <li>
                <Icon name="ui-phone" />
                <span>
                  {o.landlines.map((n, i) => (
                    <span key={i}>
                      {i ? ", " : ""}
                      <a href={`tel:+${n.replace(/\D+/g, "")}`}>{n.replace(/\s+/g, "")}</a>
                    </span>
                  ))}
                </span>
              </li>
            ) : null}
            {o.time ? (
              <li>
                <Icon name="ui-clock" />
                <span>Time: {o.time}</span>
              </li>
            ) : null}
            {o.email ? (
              <li>
                <Icon name="ui-mail-box" />
                <a href={`mailto:${o.email}`}>{o.email}</a>
              </li>
            ) : null}
          </ul>
          {f.sos.whatsapp || f.sos.mobile ? (
            <div className="ft-sos">
              <Icon name="ui-warning" />
              <div>
                <b>Emergency SOS (24/7)</b>
                {f.sos.whatsapp ? (
                  <span>
                    WhatsApp: <a href={f.sos.whatsapp_url ?? "#"}>{f.sos.whatsapp.replace(/\s+/g, "")}</a>
                  </span>
                ) : null}
                {f.sos.mobile ? (
                  <span>
                    Mobile: <a href={`tel:+${f.sos.mobile.replace(/\D+/g, "")}`}>{f.sos.mobile.replace(/\s+/g, "")}</a>
                  </span>
                ) : null}
              </div>
            </div>
          ) : null}
        </div>
        {f.experts.length ? (
          <div className="ft-reps">
            <h2>Speak with our worldwide representative</h2>
            <div className="ft-repbody">
              <ul>
                {f.experts.map((e, i) => (
                  <li key={i}>
                    {e.photo ? <Image src={e.photo.url} alt={e.name} width={96} height={96} loading="lazy" /> : null}
                    <div>
                      <p className="rn">
                        <b>{e.name}</b>
                        <i aria-hidden="true">&middot;</i>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={flagFor(e.country_code)} alt={e.country ? `Flag of ${e.country}` : "Flag"} width={20} height={14} />
                        <span>{e.country}</span>
                      </p>
                      <a href={e.whatsapp_url ?? `tel:${e.tel}`} target="_blank" rel="noopener">
                        <Icon name={e.whatsapp_url ? "custom-brand-whatsapp-green" : "ui-phone"} className={e.whatsapp_url ? "wa" : undefined} />
                        {e.tel}
                      </a>
                    </div>
                  </li>
                ))}
              </ul>
              {f.award.show && f.award.logo ? (
                <div className="ft-award">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={siteImage(f.award.logo.url, 640)} alt={f.award.logo.alt} loading="lazy" width={f.award.logo.width ?? 475} height={f.award.logo.height ?? 525} />
                </div>
              ) : null}
            </div>
          </div>
        ) : null}
      </div>
      <div className="ft-bot">
        <p>&copy; 2006 - {year} Ace the Himalaya{legal ? ` · ${legal}` : ""}</p>
        {f.co2.show && f.co2.logo ? (
          <a href={f.co2.url ?? "#"} target="_blank" rel="noopener">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={siteImage(f.co2.logo.url, 384)} alt={f.co2.logo.alt} width={148} height={48} />
          </a>
        ) : null}
      </div>
    </>
  );
}

// Gemini has no link that fills in a question, so it uses Google's AI Mode (which runs on Gemini)
const ASK_AI = [
  { key: "chatgpt", name: "ChatGPT", icon: "brand-ai-chatgpt", url: "https://chatgpt.com/?q=" },
  { key: "gemini", name: "Gemini", icon: "brand-ai-gemini", url: "https://www.google.com/search?udm=50&q=" },
  { key: "claude", name: "Claude", icon: "brand-ai-claude", url: "https://claude.ai/new?q=" },
  { key: "perplexity", name: "Perplexity", icon: "brand-ai-perplexity", url: "https://www.perplexity.ai/search?q=" },
  // copilot.microsoft.com no longer fills in a question from a link, so this uses Bing's Copilot Search
  { key: "copilot", name: "Microsoft Copilot", icon: "brand-ai-copilot", url: "https://www.bing.com/copilotsearch?q=" },
  { key: "grok", name: "Grok", icon: "brand-ai-grok", url: "https://grok.com/?q=" },
];

function AskAi({ bots, prompt }: { bots: string[]; prompt: string }) {
  const shown = ASK_AI.filter((ai) => bots.includes(ai.key));
  if (!shown.length) return null;
  return (
    <div className="ft-ai">
      <p>Ask AI about us</p>
      <ul>
        {shown.map((ai) => (
          <li key={ai.key}>
            <a href={ai.url + encodeURIComponent(prompt)} target="_blank" rel="noopener noreferrer nofollow" aria-label={`Ask ${ai.name} about Ace the Himalaya`} title={ai.name}>
              <Icon name={ai.icon} />
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Footer({ menus, footer, newsletterForm }: { menus: Menus; footer: FooterData | null; newsletterForm: FormDefinition | null }) {
  return (
    <footer className="ft" id="footer">
      {footer && newsletterForm ? <Newsletter data={footer.newsletter} form={newsletterForm} /> : null}
      {footer?.associated.items.length ? <Associated data={footer.associated} /> : null}
      <div className="ft-wrap ft-main">
        <div className="ft-top">
          <div className="ft-brand">
            <Link href="/" aria-label="Ace the Himalaya, home">
              <Image src="/ace-logo-white.svg" alt="Ace the Himalaya" width={130} height={80} unoptimized />
            </Link>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="ft-tag" src="/m/footer/ace-the-himalaya-slogan.svg" alt="Experience the Difference" width={251} height={28} loading="lazy" />
            {footer?.ask_ai?.show ? <AskAi bots={footer.ask_ai.bots} prompt={footer.ask_ai.prompt} /> : null}
          </div>
          <div className="ft-cols">
            {COLUMNS.map((c) => {
              const nodes = menus[c.menu];
              return (
                <nav className="ft-col" aria-label={c.label} key={c.label}>
                  <h3>{c.label}</h3>
                  <ul>
                    {nodes?.length
                      ? nodes.map((n, i) => (
                          <li key={i}>
                            <FooterLink node={n} />
                          </li>
                        ))
                      : c.fallback.map((t) => (
                          <li key={t}>
                            <a href="#">{t}</a>
                          </li>
                        ))}
                  </ul>
                </nav>
              );
            })}
          </div>
        </div>
        {footer ? <FooterLower f={footer} /> : null}
      </div>
    </footer>
  );
}
