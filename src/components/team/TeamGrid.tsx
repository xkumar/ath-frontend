"use client";
/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { useState } from "react";
import { Icon } from "@/icons/Icon";
import type { TeamCard } from "@/lib/team";
import { siteImage } from "@/lib/media";

/** The people of the team: 4 to a row on desktop, 4:5 photos, name and designation; on tablets and phones a search box sticks under the header. */
export function TeamGrid({ members }: { members: TeamCard[] }) {
  const [q, setQ] = useState("");
  const term = q.trim().toLowerCase();
  const list = term ? members.filter((m) => m.name.toLowerCase().includes(term)) : members;
  return (
    <>
      <div className="tm-bar">
        <label className="tm-search">
          <Icon name="ui-search" />
          <span className="sr">Search by name</span>
          <input type="search" placeholder="Search by name" value={q} onChange={(e) => setQ(e.target.value)} />
        </label>
      </div>
      <ul className="tm-grid">
        {list.map((m) => (
          <li className="tm-c" key={m.slug}>
            <Link href={`/team/${m.slug}/`} prefetch={false}>
              <span className="tm-ph">
                {m.photo ? (
                  <img src={siteImage(m.photo.url, 640)} alt={m.photo.alt || m.name} loading="lazy" width={400} height={500} />
                ) : (
                  <span className="tm-ini" aria-hidden="true">
                    {m.name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase()}
                  </span>
                )}
              </span>
              <span className="tm-tx">
                <b>{m.name}</b>
                {m.designation ? <small>{m.designation}</small> : null}
              </span>
            </Link>
          </li>
        ))}
      </ul>
      {list.length === 0 ? <p className="ac-empty">No one matches that name.</p> : null}
    </>
  );
}
