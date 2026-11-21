import { Breadcrumb } from "@/components/pages/Breadcrumb";
import type { CmsPage } from "@/lib/pages";

/** Template "Standard text page": a heading, an intro and formatted text. */
export function DefaultTemplate({ page }: { page: CmsPage<{ intro?: string; body?: string }> }) {
  const { intro, body } = page.content;
  return (
    <main className="tp pg" id="top">
      <div className="tp-wrap">
        <Breadcrumb title={page.title} />
        <header className="pg-head">
          <h1>{page.title}</h1>
          {intro ? <p className="ds-lead">{intro}</p> : null}
        </header>
        {body ? <div className="pg-body" dangerouslySetInnerHTML={{ __html: body }} /> : null}
      </div>
    </main>
  );
}
