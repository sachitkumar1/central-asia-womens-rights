import "server-only";
import { geoConicEqualArea, geoPath } from "d3-geo";
import { feature } from "topojson-client";
import type { Feature, FeatureCollection, Geometry } from "geojson";
import type { GeometryCollection, Topology } from "topojson-specification";
import world from "world-atlas/countries-50m.json";
import worldLow from "world-atlas/countries-110m.json";
import { COUNTRIES, type CountryCode } from "./countries";

export interface MapCountry {
  code: CountryCode;
  d: string;
  cx: number;
  cy: number;
}
export interface MapData {
  width: number;
  height: number;
  countries: MapCountry[];
  context: string; // neighbouring land as one path
}

const W = 1000;
// Russia, China, Mongolia, Afghanistan, Iran, Pakistan, India, Azerbaijan, Armenia, Georgia, Turkey, Iraq
const NEIGHBOURS = new Set(["643", "156", "496", "004", "364", "586", "356", "031", "051", "268", "792", "368"]);
const H = 640;

let cached: MapData | null = null;

/** Build the Central Asia map once, at build time, as plain SVG path strings. */
export function getMap(): MapData {
  if (cached) return cached;
  const topo = world as unknown as Topology<{ countries: GeometryCollection }>;
  const fc = feature(topo, topo.objects.countries) as unknown as FeatureCollection<Geometry, { name: string }>;
  const byId = new Map(fc.features.map((f) => [String(f.id), f]));
  const focus = COUNTRIES.map((c) => byId.get(c.isoNum)).filter(Boolean) as Feature<Geometry, { name: string }>[];
  const focusFc: FeatureCollection = { type: "FeatureCollection", features: focus };

  const projection = geoConicEqualArea()
    .parallels([38, 50])
    .rotate([-66, 0])
    .fitExtent(
      [
        [40, 30],
        [W - 40, H - 30],
      ],
      focusFc,
    );
  const path = geoPath(projection).digits(1);

  const countries: MapCountry[] = COUNTRIES.map((c) => {
    const f = byId.get(c.isoNum)!;
    const [cx, cy] = path.centroid(f);
    return { code: c.code, d: path(f) ?? "", cx: Math.round(cx), cy: Math.round(cy) };
  });

  const focusIds = new Set(COUNTRIES.map((c) => c.isoNum));
  const low = worldLow as unknown as Topology<{ countries: GeometryCollection }>;
  const lowFc = feature(low, low.objects.countries) as unknown as FeatureCollection<Geometry, { name: string }>;
  const context = lowFc.features
    .filter((f) => !focusIds.has(String(f.id)) && NEIGHBOURS.has(String(f.id)))
    .map((f) => path(f) ?? "")
    .filter((d) => d.length > 0)
    .join("");

  cached = { width: W, height: H, countries, context };
  return cached;
}

const shapeCache = new Map<string, string>();
/** One country's outline, projected on its own and fitted to a w x h box (for silhouettes). */
export function getCountryShape(code: CountryCode, w: number, h: number, pad = 6): string {
  const key = `${code}-${w}-${h}-${pad}`;
  const hit = shapeCache.get(key);
  if (hit) return hit;
  const topo = world as unknown as Topology<{ countries: GeometryCollection }>;
  const fc = feature(topo, topo.objects.countries) as unknown as FeatureCollection<Geometry, { name: string }>;
  const iso = COUNTRIES.find((c) => c.code === code)!.isoNum;
  const f = fc.features.find((x) => String(x.id) === iso)!;
  const projection = geoConicEqualArea()
    .parallels([38, 50])
    .rotate([-66, 0])
    .fitExtent(
      [
        [pad, pad],
        [w - pad, h - pad],
      ],
      f,
    );
  const d = geoPath(projection).digits(1)(f) ?? "";
  shapeCache.set(key, d);
  return d;
}
