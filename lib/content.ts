import "server-only";
import sourcesJson from "@/content/sources.json";
import quotesJson from "@/content/quotes.json";
import claimsJson from "@/content/claims.json";
import pagesJson from "@/content/pages.json";
import imagesJson from "@/content/images.json";
import indicatorsJson from "@/content/data/indicators.json";
import type { CountryCode } from "./countries";

export interface Where {
  page: string;
  path: string;
  pageTitle: string;
  section: string;
  sectionTitle: string;
}
export interface Source {
  id: string;
  n: number;
  mla: string;
  intext: string;
  title: string;
  authors: string[];
  org: string;
  publisher: string;
  date: string | null;
  year: number | null;
  type: string;
  kind: "pdf" | "html" | "data";
  url: string;
  archive_url: string | null;
  accessed: string | null;
  country: string;
  notes: string;
  used_in: Where[];
}
export interface Locator {
  source_id: string;
  pdf_page: number | null;
  printed_page: string | null;
  section: string | null;
  paragraph: string | null;
  locator: string;
  intext: string;
  deep_link: string | null;
}
export interface Cite extends Locator {
  fact_id: string;
  passage: string;
}
export interface Claim {
  id: string;
  page: string;
  section: string;
  kind: string;
  text: string;
  label: string | null;
  cites: Cite[];
}
export interface Quote extends Locator {
  id: string;
  text: string;
  speaker: string;
  speaker_role: string;
  context: string;
  era: string;
  topic: string;
  appears: Where[];
}
export interface ImageRec {
  id: string;
  file: string;
  width: number;
  height: number;
  title: string;
  creator: string;
  date: string;
  source_page: string;
  file_url: string;
  license: string;
  license_url: string;
  credit_line: string;
  alt: string;
  caption: string;
  country: string;
  era: string;
  appears: Where[];
}
export type Block =
  | { type: "p" | "lede" | "note" | "summary"; claim: string }
  | { type: "plain"; text: string }
  | { type: "quote"; quote: string; size: "large" | "medium" }
  | { type: "image"; image: string; layout: "wide" | "inset" | "full" }
  | { type: "chart"; chart: string; focus: CountryCode | null; sources: string[]; note: string | null }
  | { type: "then-now"; theme: string; thenLabel: string; nowLabel: string; then: string; now: string }
  | { type: "profile"; name: string; dates: string | null; role: string | null; claim: string }
  | { type: "event"; date: string; claim: string }
  | { type: "country"; country: CountryCode; verdict: string | null; claim: string };
export interface Section {
  id: string;
  kind: string;
  title: string;
  dateline?: string;
  era?: string;
  content_note?: string;
  intro?: string;
  blocks: Block[];
}
export interface Page {
  id: string;
  path: string;
  title: string;
  description?: string;
  country?: CountryCode;
  sections: Section[];
}
export interface Indicator {
  code: string;
  key: string;
  label: string;
  wb_name: string;
  unit: string;
  source_id: string;
  underlying_source: string;
  lastupdated: string;
  values: Record<string, [number, number][]>;
}

export const sources = sourcesJson as unknown as Source[];
export const quotes = quotesJson as unknown as Quote[];
export const claims = claimsJson as unknown as Claim[];
export const pages = pagesJson as unknown as Page[];
export const images = imagesJson as unknown as ImageRec[];
export const indicators = (indicatorsJson as unknown as { indicators: Indicator[] }).indicators;

const sourceMap = new Map(sources.map((s) => [s.id, s]));
const quoteMap = new Map(quotes.map((q) => [q.id, q]));
const claimMap = new Map(claims.map((c) => [c.id, c]));
const pageMap = new Map(pages.map((p) => [p.id, p]));
const imageMap = new Map(images.map((i) => [i.id, i]));
const indicatorMap = new Map(indicators.map((i) => [i.key, i]));

function must<T>(m: Map<string, T>, id: string, kind: string): T {
  const v = m.get(id);
  if (!v) throw new Error(`Unknown ${kind}: ${id}`);
  return v;
}
export const getSource = (id: string) => must(sourceMap, id, "source");
export const getQuote = (id: string) => must(quoteMap, id, "quote");
export const getClaim = (id: string) => must(claimMap, id, "claim");
export const getPage = (id: string) => must(pageMap, id, "page");
export const getImage = (id: string) => must(imageMap, id, "image");
export const getIndicator = (key: string) => must(indicatorMap, key, "indicator");
export const hasPage = (id: string) => pageMap.has(id);
