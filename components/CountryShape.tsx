import { getCountryShape } from "@/lib/geo";
import { ikatTile } from "@/lib/ikat";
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
 * A country's silhouette filled with a generated ikat in its own colors, with an outline that
 * draws itself in (pure CSS, still with reduced motion). Decorative: hidden from screen readers.
 */
export function CountryShape({
  code,
  width,
  height,
  tile = 64,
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
  const colors = SHAPE_PALETTE[code];
  const tw = tile;
  const th = Math.round(tile * 2.3);
  const a = ikatTile({ width: tw, height: th, colors, seed: code.charCodeAt(0) + code.charCodeAt(1), thread: Math.max(2, Math.round(tile / 22)), jitter: 5 });
  const b = ikatTile({ width: tw, height: th, colors: [colors[2], colors[0], colors[3]], seed: code.charCodeAt(1) * 3, thread: Math.max(2, Math.round(tile / 22)), jitter: 5 });
  const pid = `shape-ikat-${code}${idSuffix}`;
  const cid = `shape-clip-${code}${idSuffix}`;
  return (
    <svg className={`cshape ${className ?? ""}`} viewBox={`0 0 ${width} ${height}`} aria-hidden="true" focusable="false">
      <defs>
        <pattern id={pid} width={tw * 2} height={th} patternUnits="userSpaceOnUse">
          <rect width={tw * 2} height={th} fill={colors[3] === "#121a33" ? "#1a2445" : "#121a33"} />
          {a.map((r, i) => (
            <rect key={`a${i}`} x={r.x} y={r.y} width={r.w} height={r.h} fill={r.c} />
          ))}
          <g transform={`translate(${tw} ${-th / 2})`}>
            {b.map((r, i) => (
              <rect key={`b${i}`} x={r.x} y={r.y} width={r.w} height={r.h} fill={r.c} />
            ))}
          </g>
          <g transform={`translate(${tw} ${th / 2})`}>
            {b.map((r, i) => (
              <rect key={`c${i}`} x={r.x} y={r.y} width={r.w} height={r.h} fill={r.c} />
            ))}
          </g>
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
