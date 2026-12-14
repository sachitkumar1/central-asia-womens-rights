import { scaleLinear } from "d3-scale";
import { line } from "d3-shape";
import type { Locator } from "@/lib/content";
import { CiteButton } from "@/components/Cite";
import { ChartHover } from "./ChartHover";

export interface Series {
  id: string;
  label: string;
  color: string;
  values: [number, number][];
  emphasis?: boolean;
}

const W = 760;
const H = 400;
const M = { top: 18, right: 128, bottom: 36, left: 44 };

/**
 * Server-rendered line chart: one y axis, thin lines, end labels, recessive grid,
 * a crosshair tooltip (ChartHover) and a table view so no value depends on hover.
 */
export function LineChart({
  id,
  title,
  subtitle,
  series,
  unit,
  yMax,
  sourceLine,
  cite,
  note,
}: {
  id: string;
  title: string;
  subtitle: string;
  series: Series[];
  unit: string;
  yMax?: number;
  sourceLine: string;
  cite: Locator[];
  note?: React.ReactNode;
}) {
  const all = series.flatMap((s) => s.values);
  const x0 = Math.min(...all.map((v) => v[0]));
  const x1 = Math.max(...all.map((v) => v[0]));
  const top = yMax ?? Math.ceil(Math.max(...all.map((v) => v[1])) / 10) * 10;
  const x = scaleLinear().domain([x0, x1]).range([M.left, W - M.right]);
  const y = scaleLinear().domain([0, top]).range([H - M.bottom, M.top]).nice();
  const ticks = y.ticks(5);
  const xticks = x.ticks(6).filter((t) => Number.isInteger(t));
  const mk = line<[number, number]>()
    .x((d) => Math.round(x(d[0]) * 10) / 10)
    .y((d) => Math.round(y(d[1]) * 10) / 10);

  // end labels, nudged apart so they never collide
  const ends = series
    .map((s) => ({ s, last: s.values[s.values.length - 1], ly: y(s.values[s.values.length - 1][1]) }))
    .sort((a, b) => a.ly - b.ly);
  for (let i = 1; i < ends.length; i++) if (ends[i].ly - ends[i - 1].ly < 17) ends[i].ly = ends[i - 1].ly + 17;
  const ordered = [...series].sort((a, b) => Number(!!a.emphasis) - Number(!!b.emphasis));
  const years = [...new Set(all.map((v) => v[0]))].sort((a, b) => a - b);

  return (
    <figure className="chart" aria-labelledby={`${id}-t`}>
      <figcaption>
        <p className="h3 chart__title" id={`${id}-t`}>
          {title}
        </p>
        <p className="chart__sub meta">{subtitle}</p>
      </figcaption>
      <div className="chart__plot">
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${title}. Line chart, ${x0} to ${x1}. The data table below lists every value.`}>
          <g className="chart__grid" aria-hidden="true">
            {ticks.map((t) => (
              <g key={t} transform={`translate(0 ${y(t)})`}>
                <line x1={M.left} x2={W - M.right} />
                <text x={M.left - 8} dy="0.32em" textAnchor="end">
                  {t}
                  {t === ticks[ticks.length - 1] ? unit : ""}
                </text>
              </g>
            ))}
            {xticks.map((t) => (
              <text key={t} x={x(t)} y={H - M.bottom + 22} textAnchor="middle">
                {t}
              </text>
            ))}
          </g>
          {ordered.map((s) => (
            <path key={s.id} d={mk(s.values) ?? ""} className={`chart__line${s.emphasis ? " is-em" : ""}`} style={{ stroke: s.color }} />
          ))}
          {ends.map(({ s, last, ly }) => (
            <g key={s.id} className={`chart__end${s.emphasis ? " is-em" : ""}`}>
              <circle cx={x(last[0])} cy={y(last[1])} r={s.emphasis ? 4.5 : 3} style={{ fill: s.color }} />
              <text x={W - M.right + 12} y={ly} dy="0.32em">
                <tspan className="chart__end-v">{last[1]}</tspan>
                <tspan dx="6">{s.label}</tspan>
              </text>
            </g>
          ))}
        </svg>
        <ChartHover
          box={{ W, H, left: M.left, right: W - M.right, top: M.top, bottom: H - M.bottom, x0, x1 }}
          unit={unit}
          series={series.map((s) => ({ label: s.label, color: s.color, values: s.values }))}
        />
      </div>
      <p className="chart__source meta">
        {sourceLine}
        <CiteButton id={`chart-${id}`} items={cite} />
      </p>
      {note}
      <details className="chart__table">
        <summary>Show the numbers as a table</summary>
        <div className="chart__table-scroll" data-lenis-prevent>
          <table>
            <caption className="sr-only">{title}</caption>
            <thead>
              <tr>
                <th scope="col">Year</th>
                {series.map((s) => (
                  <th scope="col" key={s.id}>
                    {s.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {years.map((yr) => (
                <tr key={yr}>
                  <th scope="row">{yr}</th>
                  {series.map((s) => {
                    const v = s.values.find((p) => p[0] === yr);
                    return <td key={s.id}>{v ? v[1] : "no data"}</td>;
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </figure>
  );
}
