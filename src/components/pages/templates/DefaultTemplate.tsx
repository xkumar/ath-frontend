import { Breadcrumb } from "@/components/pages/Breadcrumb";
import { CoverHead } from "@/components/pages/CoverHead";
import type { CmsPage } from "@/lib/pages";

type Data = { banner?: { url: string; alt: string; width: number | null; height: number | null } | null } | null;

/** Template "Standard text page": a heading, an intro and formatted text. With a banner picture, the picture sits to the right of the heading (as on Book with confidence). */
export function DefaultTemplate({ page }: { page: CmsPage<{ intro?: string; body?: string }, Data> }) {
  const { intro, body } = page.content;
  return (
    <main className="tp pg" id="top">
      <div className="tp-wrap">
        <Breadcrumb title={page.title} />
        <CoverHead className="pg-head" heading={page.title} lead={intro} cover={page.data?.banner ?? null} />
        {body ? <div className="pg-body" dangerouslySetInnerHTML={{ __html: body }} /> : null}
      </div>
    </main>
  );
}
