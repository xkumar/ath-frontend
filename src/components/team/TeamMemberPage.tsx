/* eslint-disable @next/next/no-img-element */
import { Breadcrumb } from "@/components/pages/Breadcrumb";
import { IntroVideo } from "@/components/team/IntroVideo";
import { Certificates } from "@/components/team/Certificates";
import { MoreInfo } from "@/components/team/MoreInfo";
import { TeamReviews, TeamTrips, TeamVideoReviews } from "@/components/team/TeamRail";
import { TeamGallery } from "@/components/team/TeamGallery";
import { ViewerProvider } from "@/components/ui/Viewer";
import { Icon } from "@/icons/Icon";
import { clipHtml, type TeamMember } from "@/lib/team";
import { siteImage } from "@/lib/media";

/** One team member: photo, name, designation, chips and intro; more info (clipped) with an optional quote; photo gallery; certificates. Sections without content are left out. */
export function TeamMemberPage({ m }: { m: TeamMember }) {
  const first = m.name.split(/[\s(]/)[0];
  // a representative's contact card takes the place of the quote
  const aside = m.contact ? <ContactCard c={m.contact} /> : m.quote ? <Quote text={m.quote} name={m.name} role={m.designation} /> : null;
  const more = m.more_info ? clipHtml(m.more_info, 600) : null;
  return (
    <ViewerProvider>
      <main className="tp pg" id="top">
        <div className="tp-wrap">
          <Breadcrumb title={m.name} trail={[{ label: "Meet our team", href: "/team/" }]} />
          <header className="tmp">
            {m.photo ? (
              <figure className="tmp-ph">
                <img src={siteImage(m.photo.url, 750)} alt={m.photo.alt || m.name} width={640} height={800} fetchPriority="high" />
                {m.video_code ? <IntroVideo code={m.video_code} first={first} /> : null}
              </figure>
            ) : null}
            <div className="tmp-tx">
              <h1>{m.name}</h1>
              {m.designation ? <p className="tmp-role">{m.designation}</p> : null}
              {m.chips.length ? (
                <ul className="tmp-chips" aria-label="Credentials">
                  {m.chips.map((c, i) => (
                    <li key={i}>
                      {c.icon ? <Icon name={c.icon} /> : null}
                      {c.text}
                    </li>
                  ))}
                </ul>
              ) : null}
              {m.intro ? <div className="tmp-intro tm-rich" dangerouslySetInnerHTML={{ __html: m.intro }} /> : null}
            </div>
          </header>

          {more ? (
            <section className={`tmp-about${aside ? " two" : ""}`} aria-labelledby="tma-h">
              <div className="tmp-abt">
                <h2 id="tma-h">More about {first}</h2>
                <MoreInfo clip={more.html} full={m.more_info!} clipped={more.clipped} />
              </div>
              {aside}
            </section>
          ) : aside ? (
            <section className="tmp-about" aria-label="Quote">
              {aside}
            </section>
          ) : null}

          {m.galleries.map((g, i) => (
            <section className="tp-sec tms" aria-labelledby={`tmg-h${i}`} key={i}>
              <h2 id={`tmg-h${i}`}>{g.title}</h2>
              <TeamGallery photos={g.photos} />
            </section>
          ))}

          {(m.reviews ?? []).length ? <TeamReviews reviews={m.reviews} first={first} /> : null}
          {(m.video_reviews ?? []).length ? <TeamVideoReviews videos={m.video_reviews} name={m.name} /> : null}

          {m.certificates.length ? (
            <section className="tp-sec tms" aria-labelledby="tmcert-h">
              <h2 id="tmcert-h">Certificates and training</h2>
              <Certificates items={m.certificates} />
            </section>
          ) : null}

          {(m.trips ?? []).length ? <TeamTrips trips={m.trips} first={first} /> : null}
        </div>
      </main>
    </ViewerProvider>
  );
}

function Quote({ text, name, role }: { text: string; name: string; role: string | null }) {
  return (
    <figure className="tmq">
      <Icon name="ui-quote" />
      <blockquote>{text}</blockquote>
      <figcaption>
        <b>{name}</b>
        {role ? <span>{role}</span> : null}
      </figcaption>
    </figure>
  );
}

function ContactCard({ c }: { c: NonNullable<TeamMember["contact"]> }) {
  return (
    <aside className="tmq tmcontact" aria-labelledby="tmct-h">
      <h3 id="tmct-h">{c.title}</h3>
      {c.text ? <p>{c.text}</p> : null}
      <ul>
        {c.rows.map((r, i) => (
          <li key={i}>
            <a href={r.url} {...(r.url.startsWith("http") ? { target: "_blank", rel: "noopener" } : {})}>
              <Icon name={r.icon} />
              <span>
                <small>{r.label}</small>
                {r.value}
              </span>
            </a>
          </li>
        ))}
      </ul>
    </aside>
  );
}
