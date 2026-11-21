import Link from "next/link";
import { Breadcrumb } from "@/components/pages/Breadcrumb";
import { TripCardView } from "@/components/home/TripCard";
import type { TripCard } from "@/lib/home";
import type { CmsPage } from "@/lib/pages";

type C = { heading: string; intro: string; empty_text: string };
type Data = { offers: { title: string; description: string | null; discount: string | null; ends_at: string; trips: TripCard[] }[] };

const endsOn = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

/** Template "Offers": each running offer with its trips, shown as the same trip cards as the rest of the site. */
export function OffersTemplate({ page }: { page: CmsPage<C, Data> }) {
  const c = page.content;
  const offers = page.data.offers;
  return (
    <main className="tp pg" id="top">
      <div className="tp-wrap">
        <Breadcrumb title={page.title} />
        <header className="pg-head">
          <h1>{c.heading}</h1>
          <p className="ds-lead">{c.intro}</p>
        </header>
        {offers.length ? (
          offers.map((o) => (
            <section className="of-sec" key={o.title}>
              <div className="of-head">
                <div>
                  <h2>{o.title}</h2>
                  {o.description ? <p>{o.description}</p> : null}
                </div>
                <div className="of-meta">
                  {o.discount ? <span className="of-badge">{o.discount}</span> : null}
                  <small>Ends {endsOn(o.ends_at)}</small>
                </div>
              </div>
              <div className="of-grid">
                {o.trips.map((t, i) => (
                  <TripCardView t={t} i={i} key={t.slug} />
                ))}
              </div>
            </section>
          ))
        ) : (
          <section className="of-empty">
            <p>{c.empty_text}</p>
            <Link className="tp-btn gold" href="/" prefetch={false}>
              Browse trips
            </Link>
          </section>
        )}
      </div>
    </main>
  );
}
