import type { Metadata } from "next";
import { getPage, quotes, sources, claims } from "@/lib/content";
import { IkatMotif } from "@/components/patterns";

const page = getPage("about");

export const metadata: Metadata = {
  title: "About this project",
  description: page.description,
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  const passages = claims.reduce((n, c) => n + c.cites.length, 0);
  return (
    <article className="about">
      <header className="night about__head" data-theme="night">
        <div className="wrap">
          <p className="dateline">About</p>
          <h1 className="h1">How this history was made</h1>
          <dl className="about__stats">
            <div>
              <dt>Sources</dt>
              <dd>{sources.length}</dd>
            </div>
            <div>
              <dt>Direct quotes</dt>
              <dd>{quotes.length}</dd>
            </div>
            <div>
              <dt>Passages checked word for word</dt>
              <dd>{passages}</dd>
            </div>
          </dl>
        </div>
      </header>
      {page.sections.map((s, i) => (
        <section key={s.id} id={s.id} className={`about__sec ${i % 2 ? "felt-2" : "felt"} felt-grain`} data-theme="felt" aria-labelledby={`${s.id}-h`}>
          <div className="wrap era__grid">
            <div className="era__side">
              <h2 className="h2" id={`${s.id}-h`}>
                {s.title}
              </h2>
              <IkatMotif className="era__motif" width={42} height={110} colors={["#a8322a", "#cf9b2c", "#121a33"]} seed={i * 7 + 3} />
            </div>
            <div className="prose about__body">
              {s.blocks.map((b, j) => (b.type === "plain" ? <p key={j}>{b.text}</p> : null))}
            </div>
          </div>
        </section>
      ))}
    </article>
  );
}
