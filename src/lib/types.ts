export type Departure = {
  id: number;
  start: string; // YYYY-MM-DD
  end: string;
  status: "available" | "guaranteed" | "limited" | "selling_fast" | "sold_out";
  status_text: string | null;
  seats_left: number | null;   // null = no seat limit
  price: number | null;
  old_price: number | null;
  custom: boolean;
};

export type Img = { url: string; alt: string | null; title: string | null; caption: string | null; width: number | null; height: number | null };

export type Trip = {
  slug: string;
  title: string;
  display_title: string;
  lead: string | null;
  travelers_choice: boolean;
  destination: { name: string; slug: string };
  activity: { name: string; slug: string } | null;
  regions: string[];
  facts: {
    country: string;
    duration_days: number;
    difficulty: { name: string; level: number; note: string | null } | null;
    activity: string | null;
    max_altitude_m: number | null;
    max_altitude_ft: number | null;
    best_season: string | null;
    accommodation: string | null;
    accommodation_tip: string | null;
    meals: string | null;
    meals_tip: string | null;
    start_place: string | null;
    end_place: string | null;
  };
  highlights: { title: string | null; html: string | null };
  overview_title: string | null;
  related_title: string | null;
  overview: string | null;
  gallery: Img[];
  card_image: string | null;
  rating: { show: boolean; count: number | null; url: string | null; google_count?: number | null; google_url?: string | null };
  price: { currency: string; from: number | null; old_from: number | null; group_pricing: boolean; offer_tiers: { min_pax: number; max_pax: number | null; label?: string | null; price: number }[]; tiers: { min_pax: number; max_pax: number | null; label?: string | null; price: number }[] };
  booking: {
    provider: "wetravel" | "hbl" | null;
    wetravel_ref: string | null;
    deposit_percent: number;
    fee_percent: number;
    min_participants?: number;
    private_min_participants?: number;
    promo?: boolean;   // a promo code can be used on this trip right now
    sources: string[];
    addons: { id: number; name: string; description: string | null; price: number; unit: "per_person" | "per_booking" | "per_day"; max_qty: number | null }[];
  };
  group: { enabled: boolean; note: string | null };
  departures: Departure[];
  private_departures?: Departure[];   // private trip start dates that can be booked online ("Show dates")
  private_price?: { group: boolean; from: number; tiers: { min_pax: number; max_pax: number | null; label: string | null; price: number }[] } | null;   // null: the normal price
  itinerary: { day: number; title: string; summary: string | null; body: string | null; videos?: { code: string; title: string | null }[]; stats: { altitudes: { place: string; m: number; ft: number }[]; activities: { type: string; label: string; icon: string; value: string }[]; distance: string | null; driving_distance: string | null; overnight: string | null; meals: string | null }; photos: Img[] }[];
  itinerary_notes: { key: string; title: string; style: "warn" | "info"; icon: "info" | "plane" | "heli"; full: boolean; html: string }[];
  inclusions: { title: string | null; groups: { name: string; icon: string; html: string }[]; excludes: { title: string | null; html: string | null } };
  packing: { intro: string | null; note: string | null; groups: { name: string; icon: string; icon_picture: boolean; note: string | null; items: { text: string; quantity: string | null; description: string | null }[] }[] };
  map: { image: string | null; file: string | null; elevation: { day?: string; label: string; altitude_m: number }[]; distance: { rows: { day: string; start: string; end: string; distance: { km: string; mi: string } | null; duration: string | null; altitude: { m: number; ft: number } | null }[]; total: { km: string; mi: string } | null } | null };
  video: { url: string; title: string | null } | null;
  faqs: { name: string; items: { question: string; answer: string }[] }[];
  good_to_know: { title?: string; intro: string | null; items: { title: string; body: string }[] };
  reviews: { name: string; country: string | null; rating: number; title: string | null; body: string; source: string; date: string | null; this_trip: boolean }[];
  video_reviews: { title: string; code: string; thumbnail: string | null }[];
  different: { title: string; items: { icon: { url: string; alt: string } | null; title: string; html: string }[] };
  private_note: string | null;
  departures_title: string | null; faqs_title?: string | null;
  price_note: string | null;
  offer: { title: string; discount: string | null; code: string | null; description: string | null; ends_at: string } | null;
  contact: { name: string; phone: string; tel: string; whatsapp_url: string | null } | null;
  trust_signals: string[];
  help_video: { title: string; description: string; url: string; code: string | null } | null;
  why_book: { title: string; points: string[]; note: string | null } | null;
  related: import("@/lib/home").TripCard[];
  show_pdf?: boolean;
  seo: { title?: string; description?: string; noindex?: boolean; review_count?: number | string | null; rating_value?: number | string | null } | null;
};
