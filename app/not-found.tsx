import Link from "next/link";
import { House, Wrench } from "lucide-react";
import { DocumentTitle } from "@/components/site/document-title";
import { SiteHeader } from "@/components/site/site-header";
import styles from "@/components/site/site.module.css";
import { company } from "@/lib/site-content";

// Shown for any address that does not exist, such as an old or mistyped link.
// It keeps the 404 status and gives customers a way back to the site or the phone.
// vinext ignores a metadata export here and already adds <meta name="robots" content="noindex">,
// so the tab title is set in the browser instead.
export default function NotFound() {
  return (
    <div className={styles.site}>
      <DocumentTitle title={`Page not found | ${company.name}`} />
      <a className={styles.skipLink} href="#main">Skip to content</a>
      <SiteHeader />

      <main id="main" className={styles.notFound} aria-labelledby="not-found-title">
        <p className={styles.notFoundCode}>Error 404</p>
        <h1 id="not-found-title">Page not found</h1>
        <p>
          The link may be old or mistyped. Use the buttons below to get back to the site, or call us
          at <a href={company.phoneHref}>{company.phone}</a>.
        </p>
        <div className={styles.notFoundActions}>
          <Link className={styles.buttonPrimary} href="/">
            <House aria-hidden="true" /> Go to the homepage
          </Link>
          <Link className={styles.buttonGhost} href="/#request">
            <Wrench aria-hidden="true" /> Request service
          </Link>
          <Link className={styles.buttonGhost} href="/tools">Field tools</Link>
        </div>
      </main>
    </div>
  );
}
