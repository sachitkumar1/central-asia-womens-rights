import Link from "next/link";
import { COUNTRIES } from "@/lib/countries";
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
          </ul>
        </nav>
      </div>
      <div className="wrap footer-base meta">
        <span>Patterns on this site are drawn by code, after ikat and suzani textiles. Photographs are credited where they appear and on the Sources page.</span>
      </div>
    </footer>
  );
}
