import type { Metadata } from "next";
import { BY_CODE, type CountryCode } from "@/lib/countries";
import { getPage } from "@/lib/content";
import { ChapterHero, DataSection, EraSection, NextChapter, ProfilesSection, ThenNowSection, TimelineSection } from "./Sections";
import { ScrollFx } from "@/components/ScrollFx";

export function chapterMetadata(code: CountryCode): Metadata {
  const meta = BY_CODE.get(code)!;
  const page = getPage(code);
  return {
    title: meta.name,
    description: page.description,
    alternates: { canonical: `/${meta.slug}` },
    openGraph: { title: `${meta.name}: women's rights from customary law to today`, description: page.description, url: `/${meta.slug}` },
  };
}

/** One country chapter, fully static. */
export function Chapter({ code }: { code: CountryCode }) {
  const page = getPage(code);
  const hero = page.sections.find((s) => s.kind === "hero");
  const dek = hero?.blocks.find((b) => b.type === "lede" || b.type === "p");
  let era = 0;
  return (
    <article data-country={code} className="chapter">
      <ChapterHero country={code} dek={dek && "claim" in dek ? dek.claim : null} contentNote={hero?.content_note} sections={page.sections} />
      {page.sections.map((s) => {
        switch (s.kind) {
          case "era":
            return <EraSection key={s.id} s={s} country={code} index={era++} />;
          case "timeline":
            return <TimelineSection key={s.id} s={s} country={code} />;
          case "then-now":
            return <ThenNowSection key={s.id} s={s} />;
          case "data":
            return <DataSection key={s.id} s={s} country={code} />;
          case "profiles":
            return <ProfilesSection key={s.id} s={s} country={code} />;
          default:
            return null;
        }
      })}
      <NextChapter country={code} />
      <ScrollFx />
    </article>
  );
}
