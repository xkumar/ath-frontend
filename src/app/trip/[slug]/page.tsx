import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { notFound } from "next/navigation";
import { getTrip, getTripSlugs } from "@/lib/api";
import { getForm } from "@/lib/forms";
import { TripPage as TripContent } from "@/components/TripPage";
import { JsonLd } from "@/components/JsonLd";
import { tripGraph } from "@/lib/schema";
import { getContacts } from "@/lib/site";
import "../../mockup-trip.css";

// Trip pages are prebuilt for every published trip (below); a trip added later is built on its first visit.
export const instant = false;

export async function generateStaticParams() {
  const slugs = await getTripSlugs();
  // an empty list would make the build fail with this setting, so fall back to the flagship trip
  return (slugs.length ? slugs : ["everest-base-camp-trek"]).map((slug) => ({ slug }));
}

export async function generateMetadata(props: PageProps<"/trip/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const trip = await getTrip(slug);
  if (!trip) return { title: "Trip not found", robots: { index: false } };
  return pageMeta({ title: trip.seo?.title || trip.display_title, description: trip.seo?.description ?? trip.lead, path: `/trip/${trip.slug}/`, image: trip.gallery[0], noindex: trip.seo?.noindex });
}

export default function TripPage(props: PageProps<"/trip/[slug]">) {
  return <TripView params={props.params} />;
}

async function TripView({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [trip, inquiry, privateForm, site] = await Promise.all([getTrip(slug), getForm("trip-inquiry"), getForm("private-trip"), getContacts()]);
  if (!trip) notFound();
  return (
    <>
      <JsonLd data={tripGraph(trip, site)} />
      <TripContent t={trip} inquiry={inquiry} privateForm={privateForm} />
    </>
  );
}
