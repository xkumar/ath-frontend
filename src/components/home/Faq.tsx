import type { FaqData } from "@/lib/home";
import { Icon } from "@/icons/Icon";

/** The home page FAQ: questions that open to show their answer. Native details elements, so it works without any script. */
export function Faq({ data }: { data: FaqData }) {
  return (
    <section className="fqs" aria-labelledby="fq-h">
      <div className="fq-wrap">
        <div className="fq-head">
          {data.eyebrow ? <p className="fq-eyebrow">{data.eyebrow}</p> : null}
          <h2 id="fq-h">{data.heading}</h2>
          {data.intro ? <div className="fq-intro" dangerouslySetInnerHTML={{ __html: data.intro }} /> : null}
        </div>
        <div className="fq-grid">
          {data.items.map((q) => (
            <details className="fq" key={q.question}>
              <summary>
                <span>{q.question}</span>
                <Icon name="ui-plus" />
              </summary>
              <div dangerouslySetInnerHTML={{ __html: q.answer }} />
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
