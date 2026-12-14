import type { ReactNode } from "react";
import { MapSvg } from "@/components/MapSvg";
import { IkatField } from "@/components/patterns";
import { IntroMotion } from "./IntroMotion";
import { Words } from "@/components/Words";
import Link from "next/link";
import { COUNTRIES } from "@/lib/countries";
import { CountryShape } from "@/components/CountryShape";

/**
 * The cinematic opening. Server-rendered in its final, readable state; IntroMotion
 * pins it and scrubs a timeline: the title lifts, the map draws itself, the five
 * countries light up one by one, then the opening quote arrives word by word.
 */
export function Intro({ quote, speaker, cite }: { quote: string; speaker: string; cite: ReactNode }) {
  return (
    <IntroMotion>
      <section className="intro night" data-theme="night" data-header="strict" aria-labelledby="intro-title">
        <div className="intro__field" aria-hidden="true">
          <IkatField id="intro-ikat" tileW={120} tileH={280} seed={41} />
        </div>
        <div className="intro__stage wrap">
          <div className="intro__title">
            <h1 id="intro-title" className="display intro__h1">
              Women&rsquo;s rights <span className="intro__h1-2">in Central Asia</span>
            </h1>
            <p className="lede intro__lede">
              How laws, customs and the women who pushed against them changed life in Kazakhstan, Kyrgyzstan, Tajikistan, Turkmenistan and
              Uzbekistan.
            </p>
            <ul className="intro__shapes" aria-label="Chapters">
              {COUNTRIES.map((c, i) => (
                <li key={c.code} style={{ ["--i" as string]: i }}>
                  <Link href={`/${c.slug}`} className="intro__shape" data-country={c.code}>
                    <CountryShape code={c.code} width={150} height={110} tile={16} idSuffix="-intro" />
                    <span>{c.name}</span>
                  </Link>
                </li>
              ))}
            </ul>
            <p className="intro__hint meta">
              <span className="intro__thread" aria-hidden="true" />
              Scroll to begin
            </p>
          </div>
          <div className="intro__map">
            <MapSvg mode="intro" />
          </div>
          <figure className="intro__quote">
            <blockquote>
              <p>
                <Words text={quote} />
              </p>
            </blockquote>
            <figcaption className="meta">
              {speaker} {cite}
            </figcaption>
          </figure>
        </div>
      </section>
    </IntroMotion>
  );
}
