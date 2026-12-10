import Image from "next/image";
import { Breadcrumb } from "@/components/pages/Breadcrumb";
import { CoverHead } from "@/components/pages/CoverHead";
import type { CmsPage } from "@/lib/pages";

type Data = { banner?: { url: string; alt: string; width: number | null; height: number | null } | null } | null;

/**
 * Template "Standard text page": a heading, an intro and formatted text. With a banner picture, the picture sits to the right of the heading
 * (as on Book with confidence). With a picture but no intro, the page text starts right under the heading and runs beside the picture.
 */
export function DefaultTemplate({ page }: { page: CmsPage<{ intro?: string; body?: string }, Data> }) {
  const { intro, body } = page.content;
  const banner = page.data?.banner ?? null;
  const text = body ? <div className="pg-body" dangerouslySetInnerHTML={{ __html: body }} /> : null;
  return (
    <main className="tp pg" id="top">
      <div className="tp-wrap">
        <Breadcrumb title={page.title} />
        {banner && !intro && body ? (
          <div className="pg-flow">
            <div className="ds-img">
              <Image src={banner.url} alt={banner.alt} width={banner.width ?? 960} height={banner.height ?? 640} sizes="(max-width: 900px) 95vw, 600px" priority fetchPriority="high" />
            </div>
            <h1>{page.title}</h1>
            {text}
          </div>
        ) : (
          <>
            <CoverHead className="pg-head" heading={page.title} lead={intro} cover={banner} />
            {text}
          </>
        )}
      </div>
    </main>
  );
}
