import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/JsonLd";
import { TeamMemberPage } from "@/components/team/TeamMemberPage";
import { getMember, getMemberSlugs } from "@/lib/team";
import { SITE_NAME, SITE_URL } from "@/lib/siteUrl";
import "../../mockup-pages.css";

export const instant = false;

export async function generateStaticParams() {
  const slugs = await getMemberSlugs();
  return (slugs.length ? slugs : ["prem-k-khatry"]).map((slug) => ({ slug }));
}

export async function generateMetadata(props: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await props.params;
  const m = await getMember(slug);
  if (!m) return { title: "Page not found", robots: { index: false } };
  return pageMeta({ title: m.seo?.title || `${m.name}${m.designation ? `, ${m.designation}` : ""}`, description: m.seo?.description, path: `/team/${m.slug}/`, type: "profile", image: m.photo });
}

export default function TeamMemberRoute(props: { params: Promise<{ slug: string }> }) {
  return <MemberView params={props.params} />;
}

async function MemberView({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const m = await getMember(slug);
  if (!m) notFound();
  const url = `${SITE_URL}/team/${m.slug}/`;
  const ld = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    url,
    mainEntity: {
      "@type": "Person",
      "@id": `${url}#person`,
      name: m.name,
      jobTitle: m.designation ?? undefined,
      image: m.photo?.url,
      description: m.seo?.description || undefined,
      worksFor: { "@type": "Organization", name: SITE_NAME, url: SITE_URL },
    },
  };
  return (
    <>
      <JsonLd data={ld} />
      <TeamMemberPage m={m} />
    </>
  );
}
