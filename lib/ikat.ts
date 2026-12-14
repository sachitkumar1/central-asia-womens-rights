/**
 * Generated ikat. In real ikat the warp threads are tied and dyed before weaving,
 * so every colour edge lands a little off on each thread. That "feathered" edge is
 * what we reproduce: each motif is built from narrow vertical threads whose colour
 * segments start and stop with a small seeded jitter.
 */

export interface IkatRect {
  x: number;
  y: number;
  w: number;
  h: number;
  c: string;
}

function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface IkatOptions {
  width: number; // motif tile width
  height: number; // motif tile height
  thread?: number; // thread width in px
  seed?: number;
  colors: string[]; // outer to inner
  jitter?: number;
}

/** One lozenge-chain ikat tile, centred, with nested feathered diamonds. */
export function ikatTile({ width, height, thread = 4, seed = 7, colors, jitter = 7 }: IkatOptions): IkatRect[] {
  const r = rng(seed);
  const rects: IkatRect[] = [];
  const n = Math.floor(width / thread);
  const cx = width / 2;
  const cy = height / 2;
  // a slow wander per thread so the whole motif breathes a little, like loosely tied warp
  let drift = 0;
  for (let i = 0; i < n; i++) {
    drift += (r() - 0.5) * 1.6;
    drift *= 0.82;
    const x = i * thread;
    const dx = Math.abs(x + thread / 2 - cx) / (width / 2); // 0 at centre, 1 at edge
    colors.forEach((c, layer) => {
      const scale = 1 - layer * (0.8 / colors.length);
      const reach = scale - dx;
      if (reach <= 0.02) return;
      // stepped lozenge with a slight waist, which reads as the "eye" of an ikat motif
      const half = (height / 2) * reach * (0.94 + 0.06 * Math.cos(dx * Math.PI * 3));
      const j1 = (r() - 0.5) * jitter * (1 + layer * 0.3);
      const j2 = (r() - 0.5) * jitter * (1 + layer * 0.3);
      const y0 = cy - half + j1 + drift;
      const y1 = cy + half + j2 + drift;
      rects.push({ x: round(x), y: round(y0), w: thread, h: round(Math.max(1, y1 - y0)), c });
    });
  }
  return rects;
}

/** Plain vertical warp threads for bands and timeline spines. */
export function warpThreads({ width, height, thread = 3, seed = 3, colors }: { width: number; height: number; thread?: number; seed?: number; colors: string[] }): IkatRect[] {
  const r = rng(seed);
  const out: IkatRect[] = [];
  const n = Math.floor(width / thread);
  for (let i = 0; i < n; i++) {
    const c = colors[Math.floor(r() * colors.length)];
    const y0 = r() * height * 0.06;
    out.push({ x: i * thread, y: round(y0), w: thread - 0.6, h: round(height - y0 - r() * height * 0.06), c });
  }
  return out;
}

function round(v: number) {
  return Math.round(v * 10) / 10;
}

/** Suzani rosette: rings of almond petals around a disc, as one SVG path per ring. */
export function suzaniRings(radius: number, rings: number[] = [12, 8]): { d: string; ring: number }[] {
  const out: { d: string; ring: number }[] = [];
  rings.forEach((count, ri) => {
    const outer = radius * (1 - ri * 0.34);
    const inner = outer * 0.48;
    const width = (Math.PI * 2 * inner) / count * 0.62;
    let d = "";
    for (let k = 0; k < count; k++) {
      const a = (k / count) * Math.PI * 2 + (ri % 2 ? Math.PI / count : 0);
      const ca = Math.cos(a);
      const sa = Math.sin(a);
      const px = (rad: number, off: number) => [rad * ca - off * sa, rad * sa + off * ca].map((v) => Math.round(v * 10) / 10);
      const [x0, y0] = px(inner, 0);
      const [c1x, c1y] = px((inner + outer) / 2, width);
      const [x1, y1] = px(outer, 0);
      const [c2x, c2y] = px((inner + outer) / 2, -width);
      d += `M${x0} ${y0}Q${c1x} ${c1y} ${x1} ${y1}Q${c2x} ${c2y} ${x0} ${y0}Z`;
    }
    out.push({ d, ring: ri });
  });
  return out;
}
