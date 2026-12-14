import Link from "next/link";
import { getPage, getQuote } from "@/lib/content";
import { Intro } from "@/components/landing/Intro";
import { MapIndex } from "@/components/landing/MapIndex";
import { CiteButton } from "@/components/Cite";
import { IkatField } from "@/components/patterns";
import { ScrollFx } from "@/components/ScrollFx";
import { Figure } from "@/components/chapter/Sections";

export default function Home() {
  const page = getPage("home");
  const opening = page.sections.find((s) => s.id === "opening")!;
  const qb = opening.blocks.find((b) => b.type === "quote");
  const q = getQuote(qb && qb.type === "quote" ? qb.quote : "");
  const map = page.sections.find((s) => s.kind === "map")!;
  const how = page.sections.find((s) => s.id === "how-to-read")!;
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
      <section id="how-to-read" className="howto night" data-theme="night" aria-labelledby="howto-h">
        <div className="howto__band" aria-hidden="true">
          <IkatField id="howto-ikat" tileW={90} tileH={200} seed={77} palette={["#cf9b2c", "#a8322a", "#ede6d7", "#121a33"]} />
        </div>
        <div className="wrap howto__grid">
          <h2 className="h2" id="howto-h">
            {how.title}
          </h2>
          <div className="howto__body">
            {how.blocks.map((b, i) => (b.type === "plain" ? <p key={i}>{b.text}</p> : null))}
            <ul className="howto__links">
              <li>
                <Link href="/compare">Compare the five countries, issue by issue</Link>
              </li>
              <li>
                <Link href="/sources">Browse every source</Link>
              </li>
              <li>
                <Link href="/about">Read how the research was done</Link>
              </li>
            </ul>
          </div>
        </div>
      </section>
      <ScrollFx />
    </>
  );
}
