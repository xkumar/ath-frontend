import { cacheLife, cacheTag } from "next/cache";
import { API, apiHeaders } from "@/lib/backend";


export type Hero = {
  title: string;
  subtitle: string | null;
  search_placeholder: string;
  video: string | null;
  video_mobile: string | null;
  poster: string | null;
  trust: { value: string; label: string; icon: string | null }[];
};

/** What the hero shows when the admin has not set it up (or the API is down). */
export const DEFAULT_HERO: Hero = {
  title: "Premier Trekking Company in Nepal",
  subtitle: "**Experience the Difference** with local Himalayan experts since 2006.",
  search_placeholder: "Search trips",
  video: null,
  video_mobile: null,
  poster: null,
  trust: [],
};

export type TripCard = { slug: string; title: string; days: number; image: string | null; from_price: number | null; old_price?: number | null; award: boolean; offer?: { title: string; discount: string | null; code?: string | null } | null; type: "group" | "private" | "both" };
export type TripTabs = { heading: string; subheading: string | null; tabs: { label: string; icon: string; trips: TripCard[] }[] };
export type ReviewSource = {
  source: string;
  count: number | null;
  url: string | null;
  reviews: { name: string; country: string | null; rating: number; title: string | null; body: string; date: string | null }[];
};
export type Testimonials = { heading: string; subheading: string | null; sources: ReviewSource[] };
export type VideoReviewsData = { heading: string; subheading: string | null; items: { title: string; trip: string | null; code: string; thumbnail: string | null }[] };
export type WhyAceData = { eyebrow: string | null; heading: string; intro: string | null; link_label: string | null; link_url: string | null; points: { title: string; icon: string; text: string }[] };
type Img = { url: string; alt: string; width: number | null; height: number | null };
export type AboutData = {
  heading: string;
  body: string | null;
  video: { url: string; label: string; code: string | null } | null;
  photos: Img[];
  link_label: string | null;
  link_url: string | null;
  badges: { name: string; description: string | null; image: Img | null; link: string | null }[];
};
export type DestinationsData = { heading: string; intro: string | null; tiles: { name: string; url: string; image: { url: string; alt: string } | null; trips: number; activities: string[] }[] };
export type ActivitiesData = { heading: string; intro: string | null; filters: string[]; tiles: { label: string; destination: string; url: string; image: { url: string; alt: string } | null; trips: number }[] };
export type ComparisonData = { eyebrow: string | null; heading: string; intro: string | null; options: { label: string; badge: string | null; best_for: string | null; trip: { title: string; url: string; days: number; from_price: number | null; image: string | null }; items: { text: string; included: boolean }[] }[] };
export type FaqData = { eyebrow: string | null; heading: string; intro: string | null; items: { question: string; answer: string }[] };
export type ExpertData = { heading: string; text: string | null; button_label: string; button_url: string | null; experts: { name: string; country: string | null; country_code: string; photo: { url: string } | null; phone: string; tel: string; whatsapp_url: string | null }[] };
export type CountryRail = { heading: string; text: string | null; trips: TripCard[] };
export type BlogData = { heading: string; link_label: string; posts: { title: string; url: string; category: string | null; image: string | null }[] };
export type CommunityData = { eyebrow: string | null; heading: string; intro: string | null; button: { label: string; url: string } | null; button2: { label: string; url: string } | null; photos: Img[]; items: { icon: string; html: string }[] };
export type NewsletterData = { heading: string; text: string | null; note: string | null };
export type HomeSeo = { title: string | null; description: string | null; image: { url: string; alt: string; width: number | null; height: number | null } | null; noindex: boolean };
export type Home = { seo?: HomeSeo; order: string[]; hero: Hero; trip_tabs: TripTabs | null; testimonials: Testimonials | null; video_reviews: VideoReviewsData | null; why_ace: WhyAceData | null; about: AboutData | null; destinations: DestinationsData | null; activities: ActivitiesData | null; comparison: ComparisonData | null; faq: FaqData | null; expert: ExpertData | null; country_rails: CountryRail[] | null; community?: CommunityData | null; blog: BlogData | null };

/** The home page sections as set in the admin (Website > Homepage Sections). */
export async function getHome(): Promise<Home> {
  "use cache";
  cacheLife("content");
  cacheTag("content", "home");   // the admin clears this when a home page section is saved (see /api/revalidate)
  const empty: Home = { order: ["hero"], hero: DEFAULT_HERO, trip_tabs: null, testimonials: null, video_reviews: null, why_ace: null, about: null, destinations: null, activities: null, comparison: null, faq: null, expert: null, country_rails: null, blog: null };
  try {
    const res = await fetch(`${API}/api/home`, { headers: apiHeaders() });
    if (!res.ok) return empty;
    const d = (await res.json()).data as Omit<Home, "hero"> & { hero: Hero | null };
    return { ...d, hero: d.hero ?? DEFAULT_HERO };
  } catch {
    return empty;
  }
}

export type TripLink = { slug: string; title: string; days: number; destination: string };

/** Every published trip, for the search suggestions. */
export async function getTripLinks(): Promise<TripLink[]> {
  "use cache";
  cacheLife("content");
  cacheTag("content", "trips", "home");
  try {
    const res = await fetch(`${API}/api/trips`, { headers: apiHeaders() });
    if (!res.ok) return [];
    return (await res.json()).data as TripLink[];
  } catch {
    return [];
  }
}

export type VideoReviewsPageData = { items: { title: string; trips: string[]; code: string; thumbnail: string | null }[]; trips: string[] };

/** The slugs of the trips of the "Best Sellers" tab (the tab with the "best" icon, else one named like it, else the first tab), in the tab's order: the "popular trips" of both search boxes. */
export function bestSellerSlugs(home: Home): string[] {
  const tabs = home.trip_tabs?.tabs ?? [];
  const tab = tabs.find((t) => t.icon === "best") ?? tabs.find((t) => /best.?sell/i.test(t.label)) ?? tabs[0];
  return tab ? tab.trips.map((t) => t.slug) : [];
}
