import Image from "next/image";
import { Breadcrumb } from "@/components/pages/Breadcrumb";
import { MoreInfo } from "@/components/team/MoreInfo";
import { TeamGrid } from "@/components/team/TeamGrid";
import type { CmsPage } from "@/lib/pages";
import { clipHtml, type Img, type TeamCard } from "@/lib/team";

type C = { heading: string; intro: string };
type Data = { banner: Img | null; members: TeamCard[] };

/** Template "Team": a full-width banner (3:1), the title and intro, then everyone's photo with name and designation. */
export function TeamTemplate({ page }: { page: CmsPage<C, Data> }) {
  const { banner, members } = page.data;
  // the text is rich text; an older plain text is wrapped in a paragraph. Over 250 characters it is cut, with Read more
  const raw = page.content.intro?.trim() ?? "";
  const intro = raw && !/<[a-z][\s\S]*>/i.test(raw) ? `<p>${raw.replace(/&/g, "&amp;").replace(/</g, "&lt;")}</p>` : raw;
  const lead = intro ? clipHtml(intro, 250) : null;
  return (
    <main className="tp pg" id="top">
      {banner ? (
        <section className="tm-banner" aria-label={page.title}>
          <Image src={banner.url} alt={banner.alt} width={1900} height={650} priority fetchPriority="high" sizes="100vw" />
        </section>
      ) : null}
      <div className="tp-wrap">
        <Breadcrumb title={page.title} />
        <div className="tm-intro">
          <h1>{page.content.heading}</h1>
          {lead ? (
            <div className="tm-lead">
              <MoreInfo clip={lead.html} full={intro} clipped={lead.clipped} />
            </div>
          ) : null}
        </div>
        <TeamGrid members={members} />
      </div>
    </main>
  );
}
