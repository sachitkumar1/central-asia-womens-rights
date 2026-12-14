import { getPage, getQuote } from "@/lib/content";
import { Intro } from "@/components/landing/Intro";
import { MapIndex } from "@/components/landing/MapIndex";
import { CiteButton } from "@/components/Cite";
import { ScrollFx } from "@/components/ScrollFx";
import { Figure } from "@/components/chapter/Sections";

export default function Home() {
  const page = getPage("home");
  const opening = page.sections.find((s) => s.id === "opening")!;
  const qb = opening.blocks.find((b) => b.type === "quote");
  const q = getQuote(qb && qb.type === "quote" ? qb.quote : "");
  const map = page.sections.find((s) => s.kind === "map")!;
  const archive = page.sections.find((s) => s.id === "archive");
  const archiveImg = archive?.blocks.find((b) => b.type === "image");
  return (
    <>
      <Intro
        quote={q.text}
        speaker={`${q.speaker}${q.speaker_role ? `, ${q.speaker_role}` : ""}.`}
        cite={<CiteButton id={`q-${q.id}-intro`} items={[q]} />}
      />
      <MapIndex section={map} />
      {archiveImg && archiveImg.type === "image" ? (
        <section id="archive" className="archive night" data-theme="night" aria-label="From the archive">
          <div className="wrap">
            <Figure id={archiveImg.image} layout="full" />
          </div>
        </section>
      ) : null}
      <ScrollFx />
    </>
  );
}
