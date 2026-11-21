import Image from "next/image";
import type { ReactNode } from "react";

type Img = { url: string; alt: string; width: number | null; height: number | null };

/**
 * The top of the information pages (Book with confidence, Awards, Affiliations, Legal documents): the title and introduction.
 * With a cover picture the page is laid out like a destination page: the text on the left and the picture on the right
 * (on a phone the picture comes first). Without one it is the plain heading.
 */
export function CoverHead({ className, heading, lead, cover, children }: { className: string; heading: string; lead?: string | null; cover: Img | null; children?: ReactNode }) {
  if (!cover) {
    return (
      <header className={className}>
        <h1>{heading}</h1>
        {lead ? <p className="ds-lead">{lead}</p> : null}
        {children}
      </header>
    );
  }
  return (
    <header className="ds-hero">
      <div className="ds-txt">
        <h1>{heading}</h1>
        {lead ? <p className="ds-lead">{lead}</p> : null}
        {children}
      </div>
      <div className="ds-img">
        <Image src={cover.url} alt={cover.alt} width={cover.width ?? 960} height={cover.height ?? 640} sizes="(max-width: 900px) 95vw, 600px" priority fetchPriority="high" />
      </div>
    </header>
  );
}
