import Link from "next/link";
import { COUNTRIES } from "@/lib/countries";
import { SITE } from "@/lib/site";
import { IkatField } from "./patterns";

export function SiteFooter() {
  return (
    <footer className="night site-footer" data-theme="night">
      <div className="footer-band" aria-hidden="true">
        <IkatField id="footer-ikat" tileW={96} tileH={180} seed={23} />
      </div>
      <div className="wrap footer-grid">
        <div>
          <p className="h3" style={{ maxWidth: "18ch" }}>
            Women&rsquo;s Rights in Central Asia
          </p>
          <p className="meta" style={{ marginTop: 14, maxWidth: "46ch" }}>
            Every fact on this site links to the source it came from, down to the page and paragraph. Start with any chapter, or check our
            method on the About page.
          </p>
        </div>
        <nav aria-label="Chapters">
          <p className="meta">Chapters</p>
          <ul>
            {COUNTRIES.map((c) => (
              <li key={c.code}>
                <Link href={`/${c.slug}`}>{c.name}</Link>
              </li>
            ))}
          </ul>
        </nav>
        <nav aria-label="More">
          <p className="meta">More</p>
          <ul>
            <li>
              <Link href="/compare">Compare the five</Link>
            </li>
            <li>
              <Link href="/sources">All sources</Link>
            </li>
            <li>
              <Link href="/about">How we did the research</Link>
            </li>
            <li>
              <a href={SITE.repo}>Code and data on GitHub</a>
            </li>
          </ul>
        </nav>
      </div>
      <div className="wrap footer-base meta">
        <span>Patterns on this site are drawn by code, after ikat and suzani textiles. Photographs are credited where they appear and on the Sources page.</span>
      </div>
    </footer>
  );
}
