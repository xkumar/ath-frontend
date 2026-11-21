import Link from "next/link";
import { Breadcrumb } from "@/components/pages/Breadcrumb";
import { VideoReviewsGrid } from "@/components/VideoReviewsGrid";
import { ViewerProvider } from "@/components/ui/Viewer";
import type { VideoReviewsPageData } from "@/lib/home";
import type { CmsPage } from "@/lib/pages";

type C = { heading: string; intro: string; cta_show?: boolean; cta_title: string; cta_text: string; cta_primary_label: string; cta_primary_url: string; cta_secondary_label: string; cta_secondary_url: string };

/** Template "Video reviews": heading, intro, the filterable grid of videos, and a box at the bottom. */
export function VideoReviewsTemplate({ page }: { page: CmsPage<C, VideoReviewsPageData> }) {
  const c = page.content;
  return (
    <ViewerProvider>
      <main className="tp pg" id="top">
        <div className="tp-wrap">
          <Breadcrumb title={page.title} />
          <header className="pg-head">
            <h1>{c.heading}</h1>
            <p className="ds-lead">{c.intro}</p>
          </header>
          <VideoReviewsGrid data={page.data} />
          {c.cta_show !== false ? (
            <section className="ab-cta">
              <div>
                <h2>{c.cta_title}</h2>
                <p>{c.cta_text}</p>
              </div>
              <div>
                <Link className="tp-btn gold" href={c.cta_primary_url} prefetch={false}>
                  {c.cta_primary_label}
                </Link>
                <Link className="tp-btn line" href={c.cta_secondary_url} prefetch={false}>
                  {c.cta_secondary_label}
                </Link>
              </div>
            </section>
          ) : null}
        </div>
      </main>
    </ViewerProvider>
  );
}
