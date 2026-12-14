import { ikatTile, suzaniRings, warpThreads } from "@/lib/ikat";

const PALETTES = {
  night: ["#a8322a", "#cf9b2c", "#ede6d7", "#1f8a87"],
  felt: ["#121a33", "#a8322a", "#cf9b2c", "#e7decb"],
} as const;

/** A field of feathered ikat lozenges, drawn once as an SVG pattern. Decorative. */
export function IkatField({
  id,
  palette = "night",
  tileW = 132,
  tileH = 300,
  opacity = 1,
  className,
  seed = 11,
}: {
  id: string;
  palette?: keyof typeof PALETTES | string[];
  tileW?: number;
  tileH?: number;
  opacity?: number;
  className?: string;
  seed?: number;
}) {
  const colors = Array.isArray(palette) ? palette : [...PALETTES[palette as keyof typeof PALETTES]];
  const a = ikatTile({ width: tileW, height: tileH, colors, seed });
  const b = ikatTile({ width: tileW, height: tileH, colors: [colors[1], colors[0], colors[3] ?? colors[2]], seed: seed + 5 });
  return (
    <svg className={className} aria-hidden="true" focusable="false" width="100%" height="100%" style={{ opacity }}>
      <defs>
        <pattern id={id} width={tileW * 2} height={tileH} patternUnits="userSpaceOnUse">
          {a.map((r, i) => (
            <rect key={`a${i}`} x={r.x} y={r.y} width={r.w} height={r.h} fill={r.c} />
          ))}
          <g transform={`translate(${tileW} ${-tileH / 2})`}>
            {b.map((r, i) => (
              <rect key={`b${i}`} x={r.x} y={r.y} width={r.w} height={r.h} fill={r.c} />
            ))}
          </g>
          <g transform={`translate(${tileW} ${tileH / 2})`}>
            {b.map((r, i) => (
              <rect key={`c${i}`} x={r.x} y={r.y} width={r.w} height={r.h} fill={r.c} />
            ))}
          </g>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}

/** A single ikat motif, for use as an ornament or marker. */
export function IkatMotif({ width = 60, height = 140, colors, seed = 4, className }: { width?: number; height?: number; colors: string[]; seed?: number; className?: string }) {
  const rects = ikatTile({ width, height, colors, seed, thread: 3, jitter: 5 });
  return (
    <svg className={className} viewBox={`0 0 ${width} ${height}`} width={width} height={height} aria-hidden="true" focusable="false">
      {rects.map((r, i) => (
        <rect key={i} x={r.x} y={r.y} width={r.w} height={r.h} fill={r.c} />
      ))}
    </svg>
  );
}

/** Warp threads: a band of near-vertical coloured threads, used as the timeline spine. */
export function Warp({ width, height, colors, seed = 2, className }: { width: number; height: number; colors: string[]; seed?: number; className?: string }) {
  const rects = warpThreads({ width, height, colors, seed });
  return (
    <svg className={className} viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" aria-hidden="true" focusable="false">
      {rects.map((r, i) => (
        <rect key={i} x={r.x} y={r.y} width={r.w} height={r.h} fill={r.c} />
      ))}
    </svg>
  );
}

/** Suzani rosette: almond petals around a disc, in the spirit of embroidered medallions. */
export function Suzani({ size = 120, petal, inner, core, className }: { size?: number; petal: string; inner: string; core: string; className?: string }) {
  const r = size / 2;
  const rings = suzaniRings(r * 0.98, [14, 9]);
  return (
    <svg className={className} viewBox={`${-r} ${-r} ${size} ${size}`} width={size} height={size} aria-hidden="true" focusable="false">
      <path d={rings[0].d} fill={petal} />
      <circle r={r * 0.44} fill={inner} />
      <path d={rings[1].d} fill={core} opacity={0.9} />
      <circle r={r * 0.16} fill={petal} />
    </svg>
  );
}
