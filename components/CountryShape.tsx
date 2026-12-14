import { getCountryShape } from "@/lib/geo";
import { suzaniRings } from "@/lib/ikat";
import type { CountryCode } from "@/lib/countries";

/** Ikat colors per country: its accent first, then felt, saffron or madder, and indigo. */
export const SHAPE_PALETTE: Record<CountryCode, string[]> = {
  kz: ["#b88415", "#ede6d7", "#a8322a", "#121a33"],
  kg: ["#b23a2e", "#ede6d7", "#cf9b2c", "#121a33"],
  tj: ["#3a5ba6", "#ede6d7", "#cf9b2c", "#a8322a"],
  tm: ["#94305a", "#ede6d7", "#cf9b2c", "#121a33"],
  uz: ["#0b8f87", "#ede6d7", "#cf9b2c", "#a8322a"],
};

/**
 * A country's silhouette filled with a quiet lattice in its own color: a diagonal grid like
 * Samarkand tilework with a small suzani rosette in each cell. The outline draws itself in
 * (pure CSS, still with reduced motion). Decorative: hidden from screen readers.
 */
export function CountryShape({
  code,
  width,
  height,
  tile = 28,
  className,
  idSuffix = "",
}: {
  code: CountryCode;
  width: number;
  height: number;
  tile?: number;
  className?: string;
  idSuffix?: string;
}) {
  const d = getCountryShape(code, width, height);
  const accent = SHAPE_PALETTE[code][0];
  const t = tile;
  const h = t / 2;
  const petals = suzaniRings(t * 0.26, [8])[0].d;
  const pid = `shape-pat-${code}${idSuffix}`;
  const cid = `shape-clip-${code}${idSuffix}`;
  return (
    <svg className={`cshape ${className ?? ""}`} viewBox={`0 0 ${width} ${height}`} aria-hidden="true" focusable="false">
      <defs>
        <pattern id={pid} width={t} height={t} patternUnits="userSpaceOnUse">
          <rect width={t} height={t} fill="#121a33" />
          <rect width={t} height={t} fill={accent} fillOpacity={0.18} />
          <path d={`M0 ${h}L${h} 0L${t} ${h}L${h} ${t}Z`} fill="none" stroke={accent} strokeOpacity={0.45} strokeWidth={Math.max(0.6, t / 40)} />
          <g transform={`translate(${h} ${h})`}>
            <path d={petals} fill={accent} fillOpacity={0.55} />
            <circle r={t * 0.06} fill="#ede6d7" fillOpacity={0.7} />
          </g>
          <circle cx={0} cy={0} r={t * 0.05} fill="#ede6d7" fillOpacity={0.45} />
          <circle cx={t} cy={0} r={t * 0.05} fill="#ede6d7" fillOpacity={0.45} />
          <circle cx={0} cy={t} r={t * 0.05} fill="#ede6d7" fillOpacity={0.45} />
          <circle cx={t} cy={t} r={t * 0.05} fill="#ede6d7" fillOpacity={0.45} />
        </pattern>
        <clipPath id={cid}>
          <path d={d} />
        </clipPath>
      </defs>
      <g className="cshape__fill" clipPath={`url(#${cid})`}>
        <rect width={width} height={height} fill={`url(#${pid})`} />
      </g>
      <path className="cshape__line" d={d} pathLength={1} />
    </svg>
  );
}
