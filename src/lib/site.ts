import { cacheLife, cacheTag } from "next/cache";
import { API, apiHeaders } from "@/lib/backend";


type Img = { url: string; alt: string; width: number | null; height: number | null };
export type SiteFooter = {
  experts: Expert[];
  head_office: { address: string | null; landlines: string[]; time: string | null; note: string | null; hours: { day: string; open: boolean; from: string; to: string }[]; email: string | null };
  sos: { whatsapp: string | null; whatsapp_url: string | null; mobile: string | null };
  recommended: { logo: Img; url: string | null }[];
  social: Record<string, string>;
  award: { show: boolean; logo: Img | null };
  co2: { show: boolean; logo: Img | null; url: string | null };
};
/** Site settings > Search engines: the facts for the agency schema and which schema blocks are on. */
export type SiteSeo = {
  legal_name: string; registered_name: string; map_link: string; description: string; founding_year: string; founder: string; price_range: string;
  geo: { lat: number; lng: number } | null;
  address: { locality: string; region: string; postal_code: string; country: string };
  area_served: string[]; awards: string[];
  on: { agency: boolean; website: boolean; breadcrumbs: boolean; trip: boolean; blog: boolean; faq: boolean };
};
/** The seasonal offer running now (Offers & Pricing > Seasonal offers): the top bar text, its end time for the countdown, and where "See offers" goes. */
export type Offer = { id: number; text: string; ends_at: string; url: string };
export type Expert = { name: string; country: string | null; country_code: string; phone: string; tel: string; whatsapp_url: string | null; photo?: { url: string } | null; show_in_header?: boolean };
export type FooterData = SiteFooter & {
  newsletter: { heading: string; text: string | null; note: string | null };
  legal?: { tourism_license_no: string | null; company_reg_no: string | null };
  ask_ai?: { show: boolean; prompt: string; bots: string[] };
  associated: { heading: string; items: { title: string; image: { url: string; alt: string; width: number | null; height: number | null } }[] };
};

/** The contacts and footer texts of Site settings: the Ace Experts in the order they are saved, the sales email, the newsletter text and the associated logos. Empty if the API is down. */
export async function getContacts(): Promise<{ experts: Expert[]; email: string | null; footer: FooterData | null; offer: Offer | null; seo: SiteSeo | null; logo: { url: string } | null; reviewLinks: Record<string, string>; gtmId?: string | null }> {
  "use cache";
  cacheLife("content");
  cacheTag("content", "site");
  try {
    const res = await fetch(`${API}/api/site`, { headers: apiHeaders() });
    if (!res.ok) return { experts: [], email: null, footer: null, offer: null, seo: null, logo: null, reviewLinks: {} };
    const d = (await res.json()).data;
    const reviewLinks = Object.fromEntries(Object.entries((d.reviews ?? {}) as Record<string, { url?: string | null }>).filter(([, v]) => v?.url).map(([k, v]) => [k, v.url as string]));
    return { gtmId: (d.gtm_id as string | null) ?? null, seo: (d.seo as SiteSeo | null) ?? null, logo: d.logo ? { url: d.logo.url as string } : null, reviewLinks, offer: (d.offer as Offer | null) ?? null, experts: (d.experts as Expert[]).filter((e) => e.phone), email: d.head_office?.email || null, footer: d.footer ? ({ ...d.footer, experts: d.experts, head_office: d.head_office, sos: d.sos, recommended: d.recommended, social: d.social, award: d.award, co2: d.co2 } as FooterData) : null };
  } catch {
    return { experts: [], email: null, footer: null, offer: null, seo: null, logo: null, reviewLinks: {} };
  }
}
