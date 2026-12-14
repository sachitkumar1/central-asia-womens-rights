import type { Metadata } from "next";
import Link from "next/link";
import { getClaim, getPage } from "@/lib/content";
import { BY_CODE, type CountryCode } from "@/lib/countries";
import { CiteButton } from "@/components/Cite";
import { ChartBlock } from "@/components/charts/ChartBlock";
import { IssueTabs } from "@/components/compare/IssueTabs";

const page = getPage("compare");

export const metadata: Metadata = {
  title: "Compare the five countries",
  description: page.description,
  alternates: { canonical: "/compare" },
};

export default function ComparePage() {
  const issues = page.sections;
  return (
    <article className="compare">
      <header className="compare__head night" data-theme="night">
        <div className="wrap">
          <p className="dateline">Side by side</p>
          <h1 className="h1">Compare the five</h1>
          <p className="lede compare__lede">Choose an issue to see where each country stands, and what the sources say.</p>
        </div>
      </header>
      <div className="felt felt-grain compare__body" data-theme="felt">
        <IssueTabs ids={issues.map((s) => s.id)} labels={issues.map((s) => s.title)}>
          {issues.map((s) => (
            <section key={s.id} className="wrap issue" aria-labelledby={`h-${s.id}`}>
              <h2 className="h2 issue__title" id={`h-${s.id}`}>
                {s.title}
              </h2>
              <ol className="issue__grid">
                {s.blocks.map((b) => {
                  if (b.type !== "country") return null;
                  const meta = BY_CODE.get(b.country as CountryCode)!;
                  const c = getClaim(b.claim);
                  return (
                    <li key={b.country} className="issue__cell" data-country={b.country}>
                      <h3 className="issue__country">
                        <Link href={`/${meta.slug}`}>{meta.name}</Link>
                      </h3>
                      {b.verdict ? <p className="issue__verdict">{b.verdict}</p> : <p className="issue__verdict issue__verdict--none">No single answer</p>}
                      <p className="issue__text">
                        {c.text}
                        {c.cites.length ? <CiteButton id={c.id} items={c.cites} compact /> : null}
                      </p>
                    </li>
                  );
                })}
              </ol>
              {s.blocks.map((b, i) =>
                b.type === "chart" ? (
                  <div key={i} className="issue__chart">
                    <ChartBlock chart={b.chart} focus={null} note={b.note} />
                  </div>
                ) : null,
              )}
            </section>
          ))}
        </IssueTabs>
      </div>
    </article>
  );
}
