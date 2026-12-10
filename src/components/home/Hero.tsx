import type { Hero as HeroData, TripLink } from "@/lib/home";
import { HeroMedia } from "./HeroMedia";
import { HeroSearch } from "./HeroSearch";
import { Icon } from "@/icons/Icon";

const ICONS: Record<string, string> = {"summit": "hero-summit", "review": "hero-review", "tag": "hero-tag", "leaf": "hero-leaf", "calendar": "hero-calendar", "star": "hero-star", "shield": "hero-shield", "users": "hero-users", "mountain": "hero-mountain", "map": "hero-map", "heart": "hero-heart", "check": "hero-check"};

/** "**bold**" in the admin text becomes the gold bold part of the subheading. */
function Subtitle({ text }: { text: string }) {
  return (
    <p className="hsub">
      {text.split(/\*\*(.+?)\*\*/g).map((part, i) => (i % 2 ? <b key={i}>{part}</b> : part))}
    </p>
  );
}

/** The top of the home page: background video, title, trip search and the trust bar. */
export function Hero({ hero, trips, popular }: { hero: HeroData; trips: TripLink[]; popular: string[] }) {
  return (
    <section className="hero" aria-label="Welcome">
      <HeroMedia video={hero.video ?? "/m/hero/hero-banner.mp4"} videoMobile={hero.video_mobile} poster={hero.poster ?? "/m/hero/hero-poster.jpg"} alt={hero.title} />
      <div className="hero-body">
        <h1>{hero.title}</h1>
        {hero.subtitle ? <Subtitle text={hero.subtitle} /> : null}
        <HeroSearch trips={trips} popular={popular} placeholder={hero.search_placeholder} />
      </div>
      {hero.trust.length ? (
        <ul className="trust" aria-label="Why travellers choose us">
          {hero.trust.map((t, i) => (
            <li key={i}>
              {t.icon ? (
                <i className="ti">
                  <Icon name={t.icon.includes("-") ? t.icon : (ICONS[t.icon] ?? ICONS.check)} />
                </i>
              ) : null}
              <div>
                <b>{t.value}</b>
                <span>{t.label}</span>
              </div>
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}
