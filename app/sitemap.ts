import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";
import { COUNTRIES } from "@/lib/countries";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ["/", ...COUNTRIES.map((c) => `/${c.slug}`), "/compare", "/sources", "/about"];
  return paths.map((p) => ({ url: `${SITE.url}${p}`, changeFrequency: "monthly", priority: p === "/" ? 1 : 0.8 }));
}
