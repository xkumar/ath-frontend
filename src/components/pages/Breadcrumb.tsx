import Link from "@/components/site/Link";

/** `href` makes the last item a link too (the blog page: Home, Blog) instead of plain text for the current page. */
export function Breadcrumb({ title, trail = [], href }: { title: string; trail?: { label: string; href: string }[]; href?: string }) {
  return (
    <nav className="tp-crumbs" aria-label="Breadcrumb">
      <ol>
        <li>
          <Link href="/">
            Home
          </Link>
        </li>
        {trail.map((c) => (
          <li key={c.href}>
            <Link href={c.href}>
              {c.label}
            </Link>
          </li>
        ))}
        <li>
          {href ? (
            <Link href={href}>
              {title}
            </Link>
          ) : (
            <span aria-current="page">{title}</span>
          )}
        </li>
      </ol>
    </nav>
  );
}
