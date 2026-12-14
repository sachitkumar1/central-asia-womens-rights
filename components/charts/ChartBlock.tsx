import { getIndicator, getSource, type Locator } from "@/lib/content";
import { BY_ISO3, BY_CODE, COUNTRIES, type CountryCode } from "@/lib/countries";
import { ClaimText } from "@/components/Cite";
import { LineChart, type Series } from "./LineChart";

// Validated categorical order (dataviz validate_palette.js, light surface #e7decb): all checks pass.
export const SERIES_COLOR: Record<CountryCode, string> = { kz: "#b88415", kg: "#b23a2e", tj: "#3a5ba6", tm: "#94305a", uz: "#0b8f87" };
const CONTEXT = "#8f877c";
const MEN = "#6f675e";

function sourceLocator(id: string, code: string): Locator {
  const s = getSource(id);
  return {
    source_id: id,
    pdf_page: null,
    printed_page: null,
    section: s.title,
    paragraph: null,
    locator: `World Bank series ${code}, values for Kazakhstan, Kyrgyzstan, Tajikistan, Turkmenistan and Uzbekistan`,
    intext: s.intext,
    deep_link: s.url,
  };
}

function byCountry(key: string, focus: CountryCode | null): Series[] {
  const ind = getIndicator(key);
  return COUNTRIES.filter((c) => ind.values[c.iso3]?.length).map((c) => ({
    id: c.code,
    label: c.name,
    color: !focus || focus === c.code ? SERIES_COLOR[c.code] : CONTEXT,
    values: ind.values[c.iso3],
    emphasis: focus === c.code,
  }));
}

function womenMen(fKey: string, mKey: string, focus: CountryCode): Series[] {
  const iso = BY_CODE.get(focus)!.iso3;
  return [
    { id: "w", label: "Women", color: SERIES_COLOR[focus], values: getIndicator(fKey).values[iso] ?? [], emphasis: true },
    { id: "m", label: "Men", color: MEN, values: getIndicator(mKey).values[iso] ?? [] },
  ];
}

const updated = (key: string) => getIndicator(key).lastupdated;

export function ChartBlock({ chart, focus, note }: { chart: string; focus: CountryCode | null; note: string | null }) {
  const name = focus ? BY_CODE.get(focus)!.name : "the five countries";
  const noteEl = note ? <ClaimText id={note} className="chart__note" /> : null;
  if (chart === "parliament") {
    const ind = getIndicator("parliament");
    return (
      <LineChart
        id={`parliament-${focus ?? "all"}`}
        title="Women's share of seats in parliament"
        subtitle={`Percent of seats in the lower or only chamber held by women, ${firstYear(ind.values)} to ${lastYear(ind.values)}.${focus ? ` ${name} is highlighted.` : ""}`}
        series={byCountry("parliament", focus)}
        unit="%"
        sourceLine={`Source: World Bank, World Development Indicators (series ${ind.code}), from Inter-Parliamentary Union data. Data last updated ${updated("parliament")}.`}
        cite={[sourceLocator(ind.source_id, ind.code)]}
        note={noteEl}
      />
    );
  }
  if (chart === "labor" && focus) {
    const f = getIndicator("lfp-f");
    const m = getIndicator("lfp-m");
    return (
      <LineChart
        id={`labor-${focus}`}
        title={`Who is in the labor force in ${name}`}
        subtitle={`Share of women and of men aged 15 and over who are working or looking for work, ${firstYear(f.values)} to ${lastYear(f.values)}. These are modeled estimates from the International Labour Organization, not direct counts.`}
        series={womenMen("lfp-f", "lfp-m", focus)}
        unit="%"
        yMax={100}
        sourceLine={`Source: World Bank, World Development Indicators (series ${f.code} and ${m.code}), from ILO modeled estimates. Data last updated ${updated("lfp-f")}.`}
        cite={[sourceLocator(f.source_id, f.code), sourceLocator(m.source_id, m.code)]}
        note={noteEl}
      />
    );
  }
  if (chart === "labor-all") {
    const f = getIndicator("lfp-f");
    return (
      <LineChart
        id="labor-all"
        title="Women in the labor force"
        subtitle={`Share of women aged 15 and over who are working or looking for work, ${firstYear(f.values)} to ${lastYear(f.values)}. Modeled estimates from the International Labour Organization.`}
        series={byCountry("lfp-f", focus)}
        unit="%"
        yMax={100}
        sourceLine={`Source: World Bank, World Development Indicators (series ${f.code}), from ILO modeled estimates. Data last updated ${updated("lfp-f")}.`}
        cite={[sourceLocator(f.source_id, f.code)]}
        note={noteEl}
      />
    );
  }
  if (chart === "tertiary" && focus) {
    const f = getIndicator("ter-f");
    const m = getIndicator("ter-m");
    return (
      <LineChart
        id={`tertiary-${focus}`}
        title={`Women and men in higher education in ${name}`}
        subtitle={`Gross enrollment in universities and colleges, as a percent of the age group, for the years with data.`}
        series={womenMen("ter-f", "ter-m", focus)}
        unit="%"
        sourceLine={`Source: World Bank, World Development Indicators (series ${f.code} and ${m.code}), from UNESCO Institute for Statistics data. Data last updated ${updated("ter-f")}.`}
        cite={[sourceLocator(f.source_id, f.code), sourceLocator(m.source_id, m.code)]}
        note={noteEl}
      />
    );
  }
  if (chart === "tertiary-all") {
    const f = getIndicator("ter-f");
    return (
      <LineChart
        id="tertiary-all"
        title="Women in higher education"
        subtitle="Gross enrollment of women in universities and colleges, as a percent of the age group, for the years with data."
        series={byCountry("ter-f", focus)}
        unit="%"
        sourceLine={`Source: World Bank, World Development Indicators (series ${f.code}), from UNESCO Institute for Statistics data. Data last updated ${updated("ter-f")}.`}
        cite={[sourceLocator(f.source_id, f.code)]}
        note={noteEl}
      />
    );
  }
  throw new Error(`Unknown chart ${chart}`);
}

function firstYear(v: Record<string, [number, number][]>) {
  return Math.min(...Object.values(v).map((s) => s[0][0]));
}
function lastYear(v: Record<string, [number, number][]>) {
  return Math.max(...Object.values(v).map((s) => s[s.length - 1][0]));
}
export { BY_ISO3 };
