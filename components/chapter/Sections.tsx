import Image from "next/image";
import Link from "next/link";
import { ViewTransition } from "react";
import { getClaim, getImage, type Block, type Section } from "@/lib/content";
import { BY_CODE, COUNTRIES, type CountryCode } from "@/lib/countries";
import { ClaimText, CiteButton } from "@/components/Cite";
import { PullQuote } from "@/components/PullQuote";
import { ChartBlock } from "@/components/charts/ChartBlock";
import { IkatField, IkatMotif, Suzani, Warp } from "@/components/patterns";

const ACCENTS: Record<CountryCode, string[]> = {
  kz: ["#b88415", "#ede6d7", "#a8322a", "#121a33"],
  kg: ["#b23a2e", "#ede6d7", "#cf9b2c", "#121a33"],
  tj: ["#3a5ba6", "#ede6d7", "#cf9b2c", "#a8322a"],
  tm: ["#94305a", "#ede6d7", "#cf9b2c", "#121a33"],
  uz: ["#0b8f87", "#ede6d7", "#cf9b2c", "#a8322a"],
};
const LANG: Record<CountryCode, string> = { kz: "kk", kg: "ky", tj: "tg", tm: "tk", uz: "uz" };

export function ChapterHero({ country, dek, contentNote, sections }: { country: CountryCode; dek: string | null; contentNote?: string; sections: Section[] }) {
  const meta = BY_CODE.get(country)!;
  const eras = sections.filter((s) => s.kind === "era");
  return (
    <header className="ch-hero night" data-theme="night">
      <div className="ch-hero__field" aria-hidden="true" data-fx="parallax" data-speed="18">
        <IkatField id={`hero-${country}`} palette={ACCENTS[country]} tileW={110} tileH={250} seed={country.charCodeAt(0) * 7 + country.charCodeAt(1)} />
      </div>
      <p className="ch-hero__native" lang={LANG[country]} aria-hidden="true">
        {meta.native}
      </p>
      <div className="wrap ch-hero__inner">
        <p className="dateline">A chapter in five eras</p>
        <ViewTransition name={`country-${country}`} share="country-title">
          <h1 className="display ch-hero__title">{meta.name}</h1>
        </ViewTransition>
        {dek ? <ClaimText id={dek} className="lede ch-hero__dek" /> : null}
        {contentNote ? (
          <p className="content-note">
            <span className="content-note__label">Content note.</span> {contentNote}
          </p>
        ) : null}
        <nav className="ch-hero__toc" aria-label={`${meta.name} chapter contents`}>
          <ol>
            {eras.map((s) => (
              <li key={s.id}>
                <a href={`#${s.id}`}>
                  <span className="ch-hero__toc-date">{s.dateline}</span>
                  <span>{s.title}</span>
                </a>
              </li>
            ))}
          </ol>
        </nav>
      </div>
    </header>
  );
}

function BlockView({ b, country, tone }: { b: Block; country: CountryCode; tone: "felt" | "night" }) {
  switch (b.type) {
    case "p":
    case "summary":
      return <ClaimText id={b.claim} />;
    case "lede":
      return <ClaimText id={b.claim} className="lede" />;
    case "note":
      return <ClaimText id={b.claim} className="aside-note" />;
    case "plain":
      return <p>{b.text}</p>;
    case "quote":
      return <PullQuote id={b.quote} size={b.size} tone={tone} />;
    case "image":
      return <Figure id={b.image} layout={b.layout} />;
    case "chart":
      return <ChartBlock chart={b.chart} focus={b.focus ?? country} note={b.note} />;
    default:
      return null;
  }
}

export function Figure({ id, layout }: { id: string; layout: "wide" | "inset" | "full" }) {
  const img = getImage(id);
  return (
    <figure className={`fig fig--${layout}`} data-fx="reveal">
      <div className="fig__frame">
        <Image
          src={img.file}
          alt={img.alt}
          width={img.width}
          height={img.height}
          sizes={layout === "inset" ? "(min-width: 900px) 34vw, 92vw" : "(min-width: 900px) 70vw, 100vw"}
        />
      </div>
      <figcaption className="meta">
        {img.caption}{" "}
        <span className="fig__credit">
          {img.credit_line}.{" "}
          <a href={img.license_url || img.source_page} target="_blank" rel="noopener noreferrer">
            {img.license}
          </a>
          .{" "}
          <a href={img.source_page} target="_blank" rel="noopener noreferrer">
            Source page
          </a>
        </span>
      </figcaption>
    </figure>
  );
}

/** An era: sticky dateline and title on the left, prose and quotes on the right. */
export function EraSection({ s, country, index }: { s: Section; country: CountryCode; index: number }) {
  const tone = index % 2 ? "felt-2" : "felt";
  return (
    <section id={s.id} className={`era ${tone} felt-grain`} data-theme="felt" aria-labelledby={`${s.id}-h`}>
      <div className="wrap era__grid">
        <div className="era__side">
          <div className="era__sticky">
            <p className="dateline">{s.dateline}</p>
            <h2 className="h2" id={`${s.id}-h`}>
              {s.title}
            </h2>
            <IkatMotif className="era__motif" width={42} height={110} colors={ACCENTS[country].slice(0, 3)} seed={index * 13 + 5} />
          </div>
        </div>
        <div className="era__body prose">
          {s.content_note ? (
            <p className="content-note">
              <span className="content-note__label">Content note.</span> {s.content_note}
            </p>
          ) : null}
          {s.blocks.map((b, i) => (
            <div key={i} className={`era__block era__block--${b.type}`} data-fx={b.type === "p" || b.type === "lede" ? "reveal" : undefined}>
              <BlockView b={b} country={country} tone="felt" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/** Key moments on a woven spine. Pinned and scrubbed sideways on wide screens; a list on phones. */
export function TimelineSection({ s, country }: { s: Section; country: CountryCode }) {
  const events = s.blocks.filter((b): b is Extract<Block, { type: "event" }> => b.type === "event");
  return (
    <section id={s.id} className="tl night" data-theme="night" data-fx="pin-x" aria-labelledby={`${s.id}-h`}>
      <div className="wrap tl__head">
        <p className="dateline">{s.dateline ?? "Key moments"}</p>
        <h2 className="h2" id={`${s.id}-h`}>
          {s.title}
        </h2>
        <div className="tl__progress" aria-hidden="true">
          <span data-progress />
        </div>
      </div>
      <div className="tl__viewport">
        <ol className="tl__track" data-track>
          {events.map((e, i) => {
            const c = getClaim(e.claim);
            return (
              <li key={i} className="tl__event">
                <p className="tl__date">{e.date}</p>
                <span className="tl__knot" aria-hidden="true" />
                <p className="tl__text">
                  {c.text}
                  <CiteButton id={c.id} items={c.cites} />
                </p>
              </li>
            );
          })}
        </ol>
        <div className="tl__spine" aria-hidden="true">
          <Warp width={1200} height={14} colors={ACCENTS[country]} seed={9} />
        </div>
      </div>
    </section>
  );
}

export function ThenNowSection({ s }: { s: Section }) {
  return (
    <section id={s.id} className="tn felt felt-grain" data-theme="felt" aria-labelledby={`${s.id}-h`}>
      <div className="wrap">
        <p className="dateline">{s.dateline ?? "Then and now"}</p>
        <h2 className="h2 tn__title" id={`${s.id}-h`}>
          {s.title}
        </h2>
        {s.blocks.map((b, i) =>
          b.type === "then-now" ? (
            <div key={i} className="tn__pair" data-fx="seam">
              <p className="h4 tn__theme">{b.theme}</p>
              <div className="tn__cols">
                <div className="tn__then">
                  <p className="tn__label">{b.thenLabel}</p>
                  <ClaimText id={b.then} />
                </div>
                <div className="tn__now" data-now>
                  <p className="tn__label">{b.nowLabel}</p>
                  <ClaimText id={b.now} />
                </div>
              </div>
            </div>
          ) : b.type === "p" ? (
            <ClaimText key={i} id={b.claim} className="tn__intro" />
          ) : null,
        )}
      </div>
    </section>
  );
}

export function ProfilesSection({ s, country }: { s: Section; country: CountryCode }) {
  const accents = ACCENTS[country];
  return (
    <section id={s.id} className="people felt-2 felt-grain" data-theme="felt" aria-labelledby={`${s.id}-h`}>
      <div className="wrap">
        <p className="dateline">{s.dateline ?? "People"}</p>
        <h2 className="h2" id={`${s.id}-h`}>
          {s.title}
        </h2>
        {s.intro ? <p className="people__intro">{s.intro}</p> : null}
        <ul className="people__list">
          {s.blocks.map((b, i) =>
            b.type === "profile" ? (
              <li key={i} className="person" data-fx="reveal">
                <Suzani size={64} petal={accents[0]} inner={accents[1]} core={accents[2]} className="person__mark" />
                <div>
                  <h3 className="h3 person__name">{b.name}</h3>
                  {b.dates || b.role ? <p className="meta person__meta">{[b.role, b.dates].filter(Boolean).join(", ")}</p> : null}
                  <ClaimText id={b.claim} className="person__text" />
                </div>
              </li>
            ) : null,
          )}
        </ul>
      </div>
    </section>
  );
}

export function DataSection({ s, country }: { s: Section; country: CountryCode }) {
  return (
    <section id={s.id} className="data felt felt-grain" data-theme="felt" aria-labelledby={`${s.id}-h`}>
      <div className="wrap data__grid">
        <div className="data__head">
          <p className="dateline">{s.dateline ?? "In numbers"}</p>
          <h2 className="h2" id={`${s.id}-h`}>
            {s.title}
          </h2>
        </div>
        <div className="data__body prose">
          {s.blocks.map((b, i) => (
            <div key={i} className="data__block">
              <BlockView b={b} country={country} tone="felt" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function NextChapter({ country }: { country: CountryCode }) {
  const i = COUNTRIES.findIndex((c) => c.code === country);
  const next = COUNTRIES[(i + 1) % COUNTRIES.length];
  return (
    <nav className="next night" data-theme="night" data-country={next.code} aria-label="Next chapter">
      <div className="wrap">
        <p className="dateline">Next chapter</p>
        <Link href={`/${next.slug}`} className="next__link">
          <ViewTransition name={`country-${next.code}`} share="country-title">
            <span className="display next__name">{next.name}</span>
          </ViewTransition>
        </Link>
        <p className="meta next__more">
          Or <Link href="/compare">compare all five countries side by side</Link>.
        </p>
      </div>
    </nav>
  );
}
