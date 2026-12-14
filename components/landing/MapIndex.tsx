import Link from "next/link";
import { ViewTransition } from "react";
import { getClaim, type Section } from "@/lib/content";
import { BY_CODE, type CountryCode } from "@/lib/countries";
import { MapSvg } from "@/components/MapSvg";
import { CiteButton } from "@/components/Cite";
import { MapIndexHover } from "./MapIndexHover";

/**
 * The interactive map. Hovering or focusing a country (on the map or in the list)
 * lights up both; every summary is also printed in the list, so nothing depends on hover.
 */
export function MapIndex({ section }: { section: Section }) {
  const intro = section.blocks.find((b) => b.type === "plain");
  const rows = section.blocks.filter((b): b is Extract<typeof b, { type: "country" }> => b.type === "country");
  return (
    <section id="five-countries" className="mapidx felt felt-grain" data-theme="felt" aria-labelledby="mapidx-h">
      <MapIndexHover>
        <div className="wrap mapidx__grid">
          <div className="mapidx__mapcol">
            <div className="mapidx__sticky">
              <h2 className="h2" id="mapidx-h">
                {section.title}
              </h2>
              {intro && intro.type === "plain" ? <p className="mapidx__intro">{intro.text}</p> : null}
              <MapSvg mode="index" title="Map of Central Asia. Choose a country to open its chapter." />
            </div>
          </div>
          <ol className="mapidx__list">
            {rows.map((r) => {
              const meta = BY_CODE.get(r.country as CountryCode)!;
              const c = getClaim(r.claim);
              return (
                <li key={r.country} className="mapidx__row" data-country={r.country}>
                  <Link href={`/${meta.slug}`} className="mapidx__link" data-country={r.country}>
                    <ViewTransition name={`country-${r.country}`} share="country-title">
                      <span className="display mapidx__name">{meta.name}</span>
                    </ViewTransition>
                    <span className="mapidx__native" lang={r.country === "tm" ? "tk" : r.country === "uz" ? "uz" : undefined}>
                      {meta.native}
                    </span>
                  </Link>
                  <p className="mapidx__summary">
                    {c.text}
                    <CiteButton id={c.id} items={c.cites} />
                  </p>
                  <Link href={`/${meta.slug}`} className="mapidx__go" aria-label={`Read the ${meta.name} chapter`}>
                    Read the chapter
                  </Link>
                </li>
              );
            })}
          </ol>
        </div>
      </MapIndexHover>
    </section>
  );
}
