import { About } from "@/components/home/About";
import { Activities } from "@/components/home/Activities";
import { Comparison } from "@/components/home/Comparison";
import { CountryRails } from "@/components/home/CountryRails";
import { Destinations } from "@/components/home/Destinations";
import { Expert } from "@/components/home/Expert";
import { Faq } from "@/components/home/Faq";
import { Hero } from "@/components/home/Hero";
import { Reviews } from "@/components/home/Reviews";
import { TripTabs } from "@/components/home/TripTabs";
import { VideoReviews } from "@/components/home/VideoReviews";
import { WhyAce } from "@/components/home/WhyAce";
import { LazyImages } from "@/components/LazyImages";
import { Blog } from "@/components/home/Blog";
import { Community } from "@/components/home/Community";
import { ViewerProvider } from "@/components/ui/Viewer";
import { bestSellerSlugs, getHome, getTripLinks } from "@/lib/home";
import { pageMeta } from "@/lib/seo";
import type { Metadata } from "next";
import "./mockup-home.css";

/** The title and description of the home page: what is written in Site settings > Homepage: search engines, else the standard ones. */
export async function generateMetadata(): Promise<Metadata> {
  const { seo } = await getHome();
  return pageMeta({
    title: seo?.title || "Ace the Himalaya | Trekking in Nepal, Bhutan and Tibet",
    description: seo?.description || "Premier trekking company in Nepal. Local Himalayan experts since 2006. Guided treks, climbs, tours and mountain biking across Nepal, Bhutan and Tibet.",
    path: "/",
    image: seo?.image ?? null,
    noindex: seo?.noindex,
  });
}

/** The home page: the sections switched on in the admin (Website > Homepage Sections), in the order set there. */
export default async function Home() {
  const [home, trips] = await Promise.all([getHome(), getTripLinks()]);
  return (
    <ViewerProvider>
      <main id="top">
        {home.order.map((type) => {
          switch (type) {
            case "hero":
              return <Hero key={type} hero={home.hero} trips={trips} popular={bestSellerSlugs(home)} />;
            case "trip_tabs":
              return home.trip_tabs?.tabs.length ? <TripTabs key={type} data={home.trip_tabs} /> : null;
            case "testimonials":
              return home.testimonials?.sources.length ? <Reviews key={type} data={home.testimonials} /> : null;
            case "founder":
              return home.about?.body ? <About key={type} data={home.about} /> : null;
            case "why_ace":
              return home.why_ace?.points.length ? <WhyAce key={type} data={home.why_ace} /> : null;
            case "destinations":
              return home.destinations?.tiles.length ? <Destinations key={type} data={home.destinations} /> : null;
            case "activities":
              return home.activities?.tiles.length ? <Activities key={type} data={home.activities} /> : null;
            case "comparison":
              return home.comparison?.options.length ? <Comparison key={type} data={home.comparison} /> : null;
            case "faq":
              return home.faq?.items.length ? <Faq key={type} data={home.faq} /> : null;
            case "expert":
              return home.expert?.experts.length ? <Expert key={type} data={home.expert} /> : null;
            case "country_rails":
              return home.country_rails?.length ? <CountryRails key={type} rails={home.country_rails} /> : null;
            case "community":
              return home.community?.items.length ? <Community key={type} data={home.community} /> : null;
            case "blog":
              return home.blog?.posts.length ? <Blog key={type} data={home.blog} /> : null;
            case "video_reviews":
              return home.video_reviews?.items.length ? <VideoReviews key={type} data={home.video_reviews} /> : null;
            default:
              return null; // the other sections are built later
          }
        })}
        <LazyImages />
      </main>
    </ViewerProvider>
  );
}
