import Link from "next/link";

/** `href` makes the last item a link too (the blog page: Home, Blog) instead of plain text for the current page. */
export function Breadcrumb({ title, trail = [], href }: { title: string; trail?: { label: string; href: string }[]; href?: string }) {
  return (
    <nav className="tp-crumbs" aria-label="Breadcrumb">
      <ol>
        <li>
          <Link href="/" prefetch={false}>
            Home
          </Link>
        </li>
        {trail.map((c) => (
          <li key={c.href}>
            <Link href={c.href} prefetch={false}>
              {c.label}
            </Link>
          </li>
        ))}
        <li>
          {href ? (
            <Link href={href} prefetch={false}>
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
