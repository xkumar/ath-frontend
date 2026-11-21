"use client";

import { useRef } from "react";
import type { CountryRail } from "@/lib/home";
import { TripCardView } from "./TripCard";
import { useRail } from "./useRail";
import { Icon } from "@/icons/Icon";

function Rail({ rail }: { rail: CountryRail }) {
  const track = useRef<HTMLDivElement>(null);
  const { bar, jump } = useRail(track, ".card");
  return (
    <div className="bo-row">
      <div className="bo-head">
        <div>
          <h2>{rail.heading}</h2>
          {rail.text ? <p>{rail.text}</p> : null}
        </div>
        <div className="bo-ctl">
          <button className="rb" type="button" aria-label="Previous trips" disabled={bar.prev} onClick={() => jump(-1)}>
            <Icon name="ui-chevron-left" />
          </button>
          <button className="rb" type="button" aria-label="Next trips" disabled={bar.next} onClick={() => jump(1)}>
            <Icon name="ui-chevron-right" />
          </button>
        </div>
      </div>
      <div className="track" tabIndex={0} aria-label={rail.heading} ref={track}>
        {rail.trips.map((t, i) => (
          <TripCardView t={t} i={i} key={t.slug} compact />
        ))}
      </div>
      <div className="prog" aria-hidden="true">
        <i style={{ width: `${bar.width}%`, left: `${bar.left}%` }} />
      </div>
    </div>
  );
}

/** "Best of Bhutan", "Best of Tibet"...: a rail of trip cards for each country, one below the other. */
export function CountryRails({ rails }: { rails: CountryRail[] }) {
  return (
    <section className="bo" aria-label={rails.map((r) => r.heading).join(" and ")}>
      <div className="bo-wrap">
        {rails.map((r) => (
          <Rail rail={r} key={r.heading} />
        ))}
      </div>
    </section>
  );
}
