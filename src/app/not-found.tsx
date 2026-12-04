import Link from "@/components/site/Link";
import { NotFoundLogger } from "@/components/NotFoundLogger";

export const metadata = { title: "Page not found", robots: { index: false } };

/** Any address the site does not have. The visitor's browser reports it, so a redirect can be made for it in the admin. */
export default function NotFound() {
  return (
    <main className="tp pg" id="top">
      <NotFoundLogger />
      <div className="tp-wrap">
        <section className="tp-sec" style={{ maxWidth: 640 }}>
          <h1>Page not found</h1>
          <p className="ds-lead">The page you are looking for has moved or does not exist.</p>
          <p style={{ display: "flex", gap: 12, flexWrap: "wrap", marginTop: 24 }}>
            <Link className="tp-btn gold" href="/" style={{ width: "auto", padding: "0 24px" }}>
              Go to the home page
            </Link>
            <Link className="tp-btn line" href="/contact-us/" style={{ width: "auto", padding: "0 24px" }}>
              Contact us
            </Link>
          </p>
        </section>
      </div>
    </main>
  );
}
