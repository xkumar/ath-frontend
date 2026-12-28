import Image from "next/image";
import Link from "@/components/site/Link";
import type { CSSProperties, ReactNode } from "react";
import type { TripCard } from "@/lib/home";
import { Icon } from "@/icons/Icon";

const TYPE = { group: ["Group", "ui-group"], private: ["Private", "ui-person"], both: ["Group & Private", "ui-group"] } as const;
const usd = (n: number) => n.toLocaleString("en-US");

/** A trip card of the home page rails. `compact` leaves out the Group / Private pill; `newTab` opens the trip in a new tab. */
export function TripCardView({ t, i, compact = false, meta, newTab = false }: { t: TripCard; i: number; compact?: boolean; meta?: ReactNode; newTab?: boolean }) {
  const [label, icon] = TYPE[t.type] ?? TYPE.both;
  return (
    <Link className="card" style={{ "--i": i } as CSSProperties} href={`/trip/${t.slug}/`} {...(newTab ? { target: "_blank", rel: "noopener" } : {})}>
      <div className="media">
        {t.image ? <Image src={t.image} alt={t.title} width={720} height={480} sizes="(max-width: 700px) 85vw, 336px" /> : null}
        {t.offer ? (
          <span className="offer-tag">
            <Icon name="ui-tag" />
            {t.offer.title}
          </span>
        ) : null}
        {t.award ? (
          <span className="chip award">
            <Icon name="ui-award" />
            Travellers’ Choice
          </span>
        ) : null}
      </div>
      <div className="cbody">
        <div className="cpills">
          {t.days ? (
            <span className="cpill">
              <Icon name="ui-calendar" />
              {t.days} {t.days === 1 ? "Day" : "Days"}
            </span>
          ) : null}
          {compact ? null : (
            <span className={`cpill t-${t.type}`}>
              <Icon name={icon} />
              {label}
            </span>
          )}
        </div>
        <h3>{t.title}</h3>
        {meta}
        <div className="cfoot">
          {t.from_price !== null ? (
            <div className="price">
              <small>From</small>
              {t.old_price ? (
                <span className="was-row">
                  <s className="was">USD {usd(t.old_price)}</s>
                  {t.offer?.discount ? <em className="off">{t.offer.discount}</em> : null}
                </span>
              ) : null}
              <b>
                <i>USD</i>
                {usd(t.from_price)}
              </b>
              <span>per person</span>
            </div>
          ) : (
            <div className="price">
              <b className="por">Price on request</b>
            </div>
          )}
          <span className="go2">
            <Icon name="ui-arrow-right" />
          </span>
        </div>
      </div>
    </Link>
  );
}

