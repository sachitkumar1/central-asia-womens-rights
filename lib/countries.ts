export type CountryCode = "kz" | "kg" | "tj" | "tm" | "uz";

export interface CountryMeta {
  code: CountryCode;
  slug: string;
  name: string;
  /** The country's own name in its state language and current official script. */
  native: string;
  iso3: string;
  /** ISO 3166-1 numeric, used by the world-atlas TopoJSON ids. */
  isoNum: string;
  material: string;
}

export const COUNTRIES: CountryMeta[] = [
  { code: "kz", slug: "kazakhstan", name: "Kazakhstan", native: "Қазақстан", iso3: "KAZ", isoNum: "398", material: "steppe saffron" },
  { code: "kg", slug: "kyrgyzstan", name: "Kyrgyzstan", native: "Кыргызстан", iso3: "KGZ", isoNum: "417", material: "shyrdak madder" },
  { code: "tj", slug: "tajikistan", name: "Tajikistan", native: "Тоҷикистон", iso3: "TJK", isoNum: "762", material: "Badakhshan lapis" },
  { code: "tm", slug: "turkmenistan", name: "Turkmenistan", native: "Türkmenistan", iso3: "TKM", isoNum: "795", material: "carpet wine" },
  { code: "uz", slug: "uzbekistan", name: "Uzbekistan", native: "Oʻzbekiston", iso3: "UZB", isoNum: "860", material: "Samarkand turquoise" },
];

export const BY_CODE = new Map(COUNTRIES.map((c) => [c.code, c]));
export const BY_SLUG = new Map(COUNTRIES.map((c) => [c.slug, c]));
export const BY_ISO3 = new Map(COUNTRIES.map((c) => [c.iso3, c]));

export const ERAS = [
  { id: "pre-soviet", label: "Before Soviet rule", span: "Before 1917" },
  { id: "early-soviet", label: "The early Soviet years", span: "1917-1930s" },
  { id: "late-soviet", label: "The later Soviet decades", span: "1940s-1991" },
  { id: "independence", label: "Independence", span: "The 1990s" },
  { id: "today", label: "Today", span: "2000-now" },
] as const;
export type EraId = (typeof ERAS)[number]["id"];
