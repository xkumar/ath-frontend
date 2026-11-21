"use client";
/* eslint-disable @next/next/no-img-element */
import { Icon } from "@/icons/Icon";
import { useViewer } from "@/components/ui/Viewer";
import type { TeamMember } from "@/lib/team";
import { siteImage } from "@/lib/media";

/** Certificates: a small photo, the title and the awarding body; the whole item opens the picture in the viewer. */
export function Certificates({ items }: { items: TeamMember["certificates"] }) {
  const { open } = useViewer();
  const withImage = items.filter((c) => c.image);
  const caption = (c: TeamMember["certificates"][number]) => [c.title, c.awarding_body].filter(Boolean).join(", ");
  return (
    <ul className="tmcert">
      {items.map((c, i) => {
        const body = (
          <>
            {c.image ? (
              <span className="cth">
                <img src={siteImage(c.image.url, 384)} alt={caption(c)} loading="lazy" width={168} height={120} />
              </span>
            ) : null}
            <span className="ctx">
              <b>{c.title}</b>
              {c.awarding_body ? <small>{c.awarding_body}</small> : null}
            </span>
          </>
        );
        return (
          <li key={i}>
            {c.image ? (
              <button
                type="button"
                className="tmcert-b"
                onClick={() => open(withImage.map((x) => ({ kind: "photo" as const, url: x.image!.url, cap: caption(x) })), withImage.indexOf(c))}
              >
                {body}
                <Icon name="ui-search" className="cz" />
              </button>
            ) : (
              <div className="tmcert-b" style={{ cursor: "default" }}>
                {body}
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
