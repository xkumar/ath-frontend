/**
 * Structured data (JSON-LD) for search engines. One builder per kind of node; a page puts the nodes it needs in one graph and
 * the nodes point at each other by @id (the website and the products belong to the agency, a page is part of the website).
 * Everything comes from data the site already has (Site settings, trips, posts), nothing is typed twice.
 * What is switched on is decided in Site settings > Search engines.
 */
import type { Trip } from "@/lib/types";
import type { BlogPost } from "@/lib/posts";
import type { SiteSeo } from "@/lib/site";
import { SITE_NAME, SITE_URL } from "@/lib/siteUrl";

export const ORG_ID = `${SITE_URL}/#organization`;
export const SITE_ID = `${SITE_URL}/#website`;

type Node = Record<string, unknown>;

/** The most reviews put in the markup of one trip (the newest ones: the list comes newest first). The rating and count are those of all its reviews. */
const MAX_REVIEWS = 10;
type Site = {
  seo: SiteSeo | null;
  logo: { url: string } | null;
  email: string | null;
  footer: {
    head_office: { address: string | null; landlines: string[]; email: string | null; hours: { day: string; open: boolean; from: string; to: string }[] };
    social: Record<string, string>;
  } | null;
  reviewLinks: Record<string, string>;
};

const text = (html: string | null | undefined) => (html ?? "").replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;|&rsquo;/g, "'").replace(/\s+/g, " ").trim();
const digits = (n: string) => `+${n.replace(/\D+/g, "")}`;
const abs = (u: string) => (u.startsWith("http") ? u : `${SITE_URL}${u.startsWith("/") ? "" : "/"}${u}`);

/** The agency: every page. Address, phone, e-mail, hours, social links and logo are the ones of Site settings. No ratings (they would be self-serving). */
export function agencyNode(site: Site): Node | null {
  const seo = site.seo;
  if (!seo || !seo.on.agency) return null;
  const o = site.footer?.head_office;
  const email = o?.email || site.email;
  const phone = o?.landlines?.[0];
  const phones = (o?.landlines ?? []).map(digits).filter(Boolean);
  // days with the same hours are one entry
  const groups = new Map<string, string[]>();
  for (const h of o?.hours ?? []) if (h.open) groups.set(`${h.from}-${h.to}`, [...(groups.get(`${h.from}-${h.to}`) ?? []), h.day]);
  // the Facebook group is a community, not the company's own profile, so it stays out of sameAs (it still shows in the footer)
  const sameAs = [...Object.entries(site.footer?.social ?? {}).filter(([k]) => k !== "facebook_group").map(([, v]) => v), ...Object.values(site.reviewLinks)].filter(Boolean);
  return {
    "@type": "TravelAgency",
    "@id": ORG_ID,
    name: seo.legal_name,
    legalName: seo.registered_name || undefined,
    url: SITE_URL,
    description: seo.description,
    logo: site.logo ? { "@type": "ImageObject", url: abs(site.logo.url) } : undefined,
    image: site.logo ? abs(site.logo.url) : undefined,
    email: email || undefined,
    telephone: phones.length > 1 ? phones : phones[0] || undefined, // every landline of the head office
    address: o?.address
      ? { "@type": "PostalAddress", streetAddress: o.address, addressLocality: seo.address.locality, addressRegion: seo.address.region, postalCode: seo.address.postal_code, addressCountry: seo.address.country }
      : undefined,
    hasMap: seo.map_link || undefined,
    geo: seo.geo ? { "@type": "GeoCoordinates", latitude: seo.geo.lat, longitude: seo.geo.lng } : undefined,
    openingHoursSpecification: groups.size ? [...groups].map(([k, days]) => ({ "@type": "OpeningHoursSpecification", dayOfWeek: days, opens: k.split("-")[0], closes: k.split("-")[1] })) : undefined,
    contactPoint: phone || email ? [{ "@type": "ContactPoint", contactType: "customer service", telephone: phone ? digits(phone) : undefined, email: email || undefined, availableLanguage: "English" }] : undefined,
    sameAs: sameAs.length ? sameAs : undefined,
    foundingDate: seo.founding_year || undefined,
    founder: seo.founder ? { "@type": "Person", name: seo.founder } : undefined,
    priceRange: seo.price_range || undefined,
    areaServed: seo.area_served.length ? seo.area_served.map((name) => ({ "@type": "Country", name })) : undefined,
    award: seo.awards.length ? seo.awards : undefined,
  };
}

export function websiteNode(site: Site): Node | null {
  if (!site.seo || !site.seo.on.website) return null;
  return { "@type": "WebSite", "@id": SITE_ID, url: SITE_URL, name: SITE_NAME, publisher: { "@id": ORG_ID }, inLanguage: "en" };
}

export function breadcrumbNode(site: Site, id: string, trail: { name: string; url: string }[]): Node | null {
  if (!site.seo?.on.breadcrumbs) return null;
  return { "@type": "BreadcrumbList", "@id": id, itemListElement: trail.map((t, i) => ({ "@type": "ListItem", position: i + 1, name: t.name, item: t.url })) };
}

/** The breadcrumb (Home > the page, with the steps between when there are any) of a page, as its own script. Null when breadcrumbs are switched off in Site settings. */
export function pageBreadcrumbGraph(site: Site, url: string, title: string, trail: { name: string; url: string }[] = []): Node | null {
  const n = breadcrumbNode(site, `${url}#breadcrumb`, [{ name: "Home", url: `${SITE_URL}/` }, ...trail, { name: title, url }]);
  return n ? { "@context": "https://schema.org", "@graph": [n] } : null;
}

export function faqNode(site: Site, id: string, items: { question: string; answer: string }[]): Node | null {
  if (!site.seo?.on.faq || !items.length) return null;
  return {
    "@type": "FAQPage",
    "@id": id,
    mainEntity: items.map((f) => ({ "@type": "Question", name: text(f.question), acceptedAnswer: { "@type": "Answer", text: text(f.answer) } })),
  };
}

/** Every page: the agency and the website. */
export function siteGraph(site: Site): Node | null {
  const nodes = [agencyNode(site), websiteNode(site)].filter(Boolean);
  return nodes.length ? { "@context": "https://schema.org", "@graph": nodes } : null;
}

/** A trip page: web page, the trip as a product and a tourist trip, its FAQs and the breadcrumb trail. */
export function tripGraph(t: Trip, site: Site): Node | null {
  if (!site.seo?.on.trip) return null;
  const url = `${SITE_URL}/trip/${t.slug}/`;
  const photos = t.gallery.slice(0, 10).map((g) => abs(g.url));
  const trail = [{ name: "Home", url: `${SITE_URL}/` }, { name: t.destination.name, url: `${SITE_URL}/${t.destination.slug}/` }, ...(t.activity ? [{ name: t.activity.name, url: `${SITE_URL}/${t.activity.slug}/` }] : []), { name: t.display_title, url }];
  const f = t.facts;
  const props = [
    { name: "Duration", value: `${f.duration_days} ${f.duration_days === 1 ? "day" : "days"}` },
    f.difficulty ? { name: "Difficulty", value: f.difficulty.name } : null,
    f.max_altitude_m ? { name: "Maximum altitude", value: `${f.max_altitude_m} m` } : null,
    f.best_season ? { name: "Best season", value: f.best_season } : null,
  ].filter((p): p is { name: string; value: string } => !!p);
  // reviews of this trip that the page shows; stars only when there are enough of them to mean something
  const own = t.reviews.filter((r) => r.this_trip && r.rating >= 1);
  const avg = own.length ? own.reduce((s, r) => s + r.rating, 0) / own.length : 0;
  // the review count entered in the admin (Publishing & SEO) is what search engines get; the rating that goes with it is entered there too.
  // Left empty, the reviews the page shows are counted instead, so the reviews are never listed without an overall rating (Google rejects that)
  const count = Math.floor(Number(t.seo?.review_count) || 0) || own.length;
  const rating = Number(t.seo?.rating_value) || avg;
  const stars = count > 0 && rating > 0;
  const breadcrumb = breadcrumbNode(site, `${url}#breadcrumb`, trail);
  const faq = faqNode(site, `${url}#faq`, t.faqs.flatMap((g) => g.items));
  const nodes: (Node | null)[] = [
    {
      "@type": "WebPage",
      "@id": `${url}#webpage`,
      url,
      name: t.seo?.title ?? t.display_title,
      description: t.seo?.description ?? t.lead ?? undefined,
      isPartOf: site.seo.on.website ? { "@id": SITE_ID } : undefined,
      about: { "@id": `${url}#trip` },
      primaryImageOfPage: photos[0] ? { "@type": "ImageObject", url: photos[0] } : undefined,
      breadcrumb: breadcrumb ? { "@id": `${url}#breadcrumb` } : undefined,
      mainEntity: faq ? { "@id": `${url}#faq` } : undefined,
      inLanguage: "en",
    },
    {
      "@type": ["Product", "TouristTrip"],
      "@id": `${url}#trip`,
      name: t.display_title,
      description: text(t.lead) || undefined,
      url,
      image: photos.length ? photos : undefined,
      sku: t.slug,
      brand: { "@type": "Brand", name: SITE_NAME },
      provider: site.seo.on.agency ? { "@id": ORG_ID } : undefined,
      touristType: t.activity?.name,
      offers: t.price.from
        ? { "@type": "Offer", url, price: t.price.from, priceCurrency: t.price.currency || "USD", availability: "https://schema.org/InStock", seller: site.seo.on.agency ? { "@id": ORG_ID } : undefined }
        : undefined,
      additionalProperty: props.map((p) => ({ "@type": "PropertyValue", name: p.name, value: p.value })),
      itinerary: t.itinerary.length
        ? { "@type": "ItemList", itemListElement: t.itinerary.map((d) => ({ "@type": "ListItem", position: d.day, name: `Day ${d.day}: ${text(d.title)}` })) }
        : undefined,
      aggregateRating: stars ? { "@type": "AggregateRating", ratingValue: Number(rating.toFixed(1)), reviewCount: count, bestRating: 5, worstRating: 1 } : undefined,
      review:
        stars && own.length >= 3
          ? own.slice(0, MAX_REVIEWS).map((r) => ({ "@type": "Review", author: { "@type": "Person", name: r.name }, name: r.title || undefined, reviewBody: text(r.body), datePublished: r.date || undefined, reviewRating: { "@type": "Rating", ratingValue: r.rating, bestRating: 5, worstRating: 1 } }))
          : undefined,
    },
    faq,
    breadcrumb,
  ];
  return { "@context": "https://schema.org", "@graph": nodes.filter(Boolean) };
}

/** A blog post: the article, its FAQs and the breadcrumb trail. The author is the real author of the post. */
export function postGraph(post: BlogPost, site: Site): Node | null {
  if (!site.seo?.on.blog) return null;
  const url = `${SITE_URL}/${post.slug}/`;
  const breadcrumb = breadcrumbNode(site, `${url}#breadcrumb`, [{ name: "Home", url: `${SITE_URL}/` }, { name: "Blog", url: `${SITE_URL}/blog/` }]);
  const faq = faqNode(site, `${url}#faq`, post.faqs ?? []);
  const publisher = site.seo.on.agency ? { "@id": ORG_ID } : { "@type": "Organization", name: SITE_NAME, url: SITE_URL };
  const nodes: (Node | null)[] = [
    {
      "@type": "BlogPosting",
      "@id": `${url}#article`,
      mainEntityOfPage: { "@type": "WebPage", "@id": url },
      url,
      headline: post.seo.title || post.title,
      name: post.title,
      description: post.seo.description || post.excerpt || undefined,
      image: post.image ? [abs(post.image.url)] : undefined,
      datePublished: post.published_at ?? undefined,
      dateModified: post.updated_at ?? post.published_at ?? undefined,
      author: post.author ? { "@type": "Person", name: post.author.name, image: post.author.photo ?? undefined } : publisher,
      publisher,
      isPartOf: site.seo.on.website ? { "@id": SITE_ID } : undefined,
      articleSection: post.category?.name,
      keywords: post.tags.length ? post.tags.join(", ") : undefined,
      wordCount: post.word_count,
      timeRequired: `PT${post.read_minutes}M`,
      inLanguage: "en",
    },
    faq,
    breadcrumb,
  ];
  return { "@context": "https://schema.org", "@graph": nodes.filter(Boolean) };
}
