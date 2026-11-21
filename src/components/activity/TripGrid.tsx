"use client";

import { useRef, useState } from "react";
import { TripCardView } from "@/components/home/TripCard";
import type { TripCard } from "@/lib/home";

const PAGE = 6;

/** The trips of an activity: six cards first, then six more each time "Show more trips" is pressed. */
export function TripGrid({ trips, label }: { trips: TripCard[]; label: string }) {
  const [shown, setShown] = useState(PAGE);
  const grid = useRef<HTMLDivElement>(null);
  const more = () => {
    const first = shown;
    setShown(shown + PAGE);
    // keyboard users land on the first new card instead of staying on a button that moves
    requestAnimationFrame(() => grid.current?.children[first]?.querySelector<HTMLElement>("a, .card")?.focus({ preventScroll: true }));
  };
  const n = Math.min(shown, trips.length);
  return (
    <>
      <div className="ds-grid" role="list" aria-label={label} ref={grid}>
        {trips.slice(0, shown).map((t, i) => (
          <TripCardView key={t.slug} t={t} i={i} />
        ))}
      </div>
      {trips.length > PAGE ? (
        <div className="ac-more" hidden={shown >= trips.length}>
          <p aria-live="polite">{`Showing ${n} of ${trips.length} trips`}</p>
          <button type="button" className="tp-btn line" onClick={more}>
            Show more trips
          </button>
        </div>
      ) : null}
    </>
  );
}
