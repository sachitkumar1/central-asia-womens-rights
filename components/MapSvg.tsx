import Link from "next/link";
import { getMap } from "@/lib/geo";
import { BY_CODE } from "@/lib/countries";

/** Label nudges so names sit inside the shapes rather than on borders. */
const LABEL_OFFSET: Record<string, [number, number]> = {
  kz: [10, 10],
  uz: [-28, -6],
  tm: [-10, 6],
  kg: [16, -8],
  tj: [-6, 18],
};

/**
 * Central Asia, rendered on the server as plain SVG. In "intro" mode it is decorative
 * (the animation draws it); in "index" mode each country is a real link.
 */
export function MapSvg({ mode, title }: { mode: "intro" | "index"; title?: string }) {
  const map = getMap();
  const interactive = mode === "index";
  return (
    <svg
      className={`ca-map ca-map--${mode}`}
      viewBox={`0 0 ${map.width} ${map.height}`}
      role={interactive ? "group" : undefined}
      aria-label={interactive ? title : undefined}
      aria-hidden={interactive ? undefined : true}
      focusable="false"
    >
      <path className="ca-map__context" d={map.context} />
      {map.countries.map((c) => {
        const meta = BY_CODE.get(c.code)!;
        const [dx, dy] = LABEL_OFFSET[c.code] ?? [0, 0];
        const shape = (
          <>
            <path className="ca-map__country" d={c.d} pathLength={1} data-country={c.code} />
            <text className="ca-map__label" x={c.cx + dx} y={c.cy + dy} textAnchor="middle" data-country={c.code}>
              {meta.name}
            </text>
          </>
        );
        return interactive ? (
          <Link key={c.code} href={`/${meta.slug}`} className="ca-map__link" data-country={c.code} aria-label={`${meta.name}: open the chapter`}>
            {shape}
          </Link>
        ) : (
          <g key={c.code} className="ca-map__g" data-country={c.code}>
            {shape}
          </g>
        );
      })}
    </svg>
  );
}
