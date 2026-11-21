import Image from "next/image";
import { Breadcrumb } from "@/components/pages/Breadcrumb";
import { TeamGrid } from "@/components/team/TeamGrid";
import type { CmsPage } from "@/lib/pages";
import type { Img, TeamCard } from "@/lib/team";

type C = { heading: string; intro: string };
type Data = { banner: Img | null; members: TeamCard[] };

/** Template "Team": a full-width banner (3:1), the title and intro, then everyone's photo with name and designation. */
export function TeamTemplate({ page }: { page: CmsPage<C, Data> }) {
  const { banner, members } = page.data;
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
          {page.content.intro ? <p className="ds-lead">{page.content.intro}</p> : null}
        </div>
        <TeamGrid members={members} />
      </div>
    </main>
  );
}
