import type { Metadata } from "next";
import { images, sources } from "@/lib/content";
import { SourceList, type SourceItem } from "@/components/sources/SourceList";

export const metadata: Metadata = {
  title: "Sources",
  description: "Every source behind this history of women's rights in Central Asia, in MLA style, with links to each place it is used.",
  alternates: { canonical: "/sources" },
};

export default function SourcesPage() {
  const items: SourceItem[] = sources.map((s) => ({
    id: s.id,
    n: s.n,
    mla: s.mla,
    type: s.type,
    country: s.country,
    url: s.url,
    archive: s.archive_url,
    used: s.used_in.map((u) => ({ href: `${u.path}#${u.section}`, label: `${u.pageTitle}, ${u.sectionTitle}` })),
  }));
  const types = [...new Set(sources.map((s) => s.type))].sort();
  return (
    <article className="srcpage">
      <header className="night srcpage__head" data-theme="night">
        <div className="wrap">
          <p className="dateline">Works Cited</p>
          <h1 className="h1">Sources</h1>
          <p className="lede">{sources.length} sources, in MLA style. Each one links to every part of the site that uses it.</p>
        </div>
      </header>
      <div className="felt felt-grain srcpage__body" data-theme="felt">
        <div className="wrap">
          <SourceList items={items} types={types} />
          {images.length ? (
            <section className="credits" aria-labelledby="credits-h">
              <h2 className="h2" id="credits-h">
                Image credits
              </h2>
              <ol className="credits__list">
                {images.map((img) => (
                  <li key={img.id} id={`img-${img.id}`}>
                    <p className="credits__title">{img.title}</p>
                    <p className="meta">
                      {img.creator}
                      {img.date ? `, ${img.date}` : ""}. {img.credit_line}.{" "}
                      <a href={img.license_url || img.source_page} target="_blank" rel="noopener noreferrer">
                        {img.license}
                      </a>
                      .{" "}
                      <a href={img.source_page} target="_blank" rel="noopener noreferrer">
                        Source page
                      </a>
                    </p>
                  </li>
                ))}
              </ol>
            </section>
          ) : null}
        </div>
      </div>
    </article>
  );
}
