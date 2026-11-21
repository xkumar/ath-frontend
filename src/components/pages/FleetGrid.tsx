"use client";

import Image from "next/image";
import { useViewer } from "@/components/ui/Viewer";

type Vehicle = { caption: string; image: { url: string; alt: string; width: number | null; height: number | null } };

/** The pictures of the fleet. A click opens them large in the photo viewer, with previous / next. */
export function FleetGrid({ vehicles }: { vehicles: Vehicle[] }) {
  const viewer = useViewer();
  const items = vehicles.map((v) => ({ kind: "photo" as const, url: v.image.url, cap: v.caption || v.image.alt }));
  return (
    <ul className="fl-grid">
      {vehicles.map((v, i) => (
        <li className="flc" key={v.image.url}>
          <button type="button" aria-label={`View photo: ${v.image.alt || v.caption}`} onClick={() => viewer.open(items, i)}>
            <Image src={v.image.url} alt={v.image.alt} width={v.image.width ?? 1200} height={v.image.height ?? 800} sizes="(max-width: 900px) 50vw, 380px" />
          </button>
        </li>
      ))}
    </ul>
  );
}
