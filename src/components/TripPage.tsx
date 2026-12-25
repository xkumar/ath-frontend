import { LazyImages } from "@/components/LazyImages";
import { BookingProvider } from "@/components/booking/BookingModal";
import { ViewerProvider } from "@/components/ui/Viewer";
import { WeTravelProvider } from "@/components/ui/WeTravelPopup";
import { Gallery } from "@/components/trip/Gallery";
import { InquiryProvider } from "@/components/forms/InquiryModal";
import type { FormDefinition } from "@/lib/forms";
import { Crumbs, Head } from "@/components/trip/Header";
import { Bar, Subnav } from "@/components/trip/Nav";
import { Departures } from "@/components/trip/Departures";
import { Itinerary } from "@/components/trip/Itinerary";
import { TripMap } from "@/components/trip/Map";
import { Overview, ShortItinerary } from "@/components/trip/Overview";
import { Faqs, Good, Packing, Related, VideoReviews } from "@/components/trip/Interactive";
import { Different, Inclusions, Reviews, Side } from "@/components/trip/Sections";
import type { Trip } from "@/lib/types";

/** The trip page: every section and pop-up is a component. */
export function TripPage({ t, inquiry, privateForm }: { t: Trip; inquiry?: FormDefinition | null; privateForm?: FormDefinition | null }) {
  return (
    <ViewerProvider>
      <WeTravelProvider>
      <BookingProvider t={t}>
      <InquiryProvider form={inquiry} tripTitle={t.display_title} tripSlug={t.slug}>
      <main className="tp" id="top" data-provider={t.booking.provider}>
        <div className="tp-wrap">
          <Crumbs t={t} />
          <Head t={t} />
          <Gallery t={t} />
          <div className="tp-body">
          <Subnav t={t} />
          <div className="tp-cols">
            {/* the booking card comes first in the page: on a phone it is shown above the text, and when it came after it the text jumped down when it arrived */}
            <Side t={t} />
            <div className="tp-main">
              <Overview t={t} />
              <ShortItinerary t={t} />
              <Itinerary t={t} />
              <Departures t={t} privateForm={privateForm} />
              <Inclusions t={t} />
              <Packing t={t} />
              <TripMap t={t} />
              <Faqs t={t} />
              <Different t={t} />
              <Good t={t} />
              <Reviews t={t} />
              <VideoReviews t={t} />
            </div>
          </div>
          </div>
          <Related t={t} />
        </div>
      </main>
      <Bar t={t} />
      {/* last on purpose: it looks for the images that are still waiting to load */}
      <LazyImages />
      </InquiryProvider>
      </BookingProvider>
      </WeTravelProvider>
    </ViewerProvider>
  );
}
