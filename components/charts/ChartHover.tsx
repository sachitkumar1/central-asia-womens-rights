"use client";

import { useRef, useState } from "react";

interface Box {
  W: number;
  H: number;
  left: number;
  right: number;
  top: number;
  bottom: number;
  x0: number;
  x1: number;
}

/** Crosshair + one tooltip listing every series at the nearest year. Hover and keyboard. */
export function ChartHover({ box, unit, series }: { box: Box; unit: string; series: { label: string; color: string; values: [number, number][] }[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const [year, setYear] = useState<number | null>(null);
  const years = [...new Set(series.flatMap((s) => s.values.map((v) => v[0])))].sort((a, b) => a - b);
  const toX = (yr: number) => box.left + ((yr - box.x0) / (box.x1 - box.x0)) * (box.right - box.left);

  function pick(clientX: number) {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const sx = ((clientX - r.left) / r.width) * box.W;
    let best = years[0];
    for (const yr of years) if (Math.abs(toX(yr) - sx) < Math.abs(toX(best) - sx)) best = yr;
    setYear(best);
  }

  const rows = year === null ? [] : series.map((s) => ({ ...s, v: s.values.find((p) => p[0] === year)?.[1] })).sort((a, b) => (b.v ?? -1) - (a.v ?? -1));
  const leftPct = year === null ? 0 : (toX(year) / box.W) * 100;

  return (
    <div
      ref={ref}
      className="chart__hit"
      tabIndex={0}
      role="group"
      aria-label="Chart values. Use left and right arrow keys to move between years."
      onPointerMove={(e) => pick(e.clientX)}
      onPointerLeave={() => setYear(null)}
      onBlur={() => setYear(null)}
      onKeyDown={(e) => {
        if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
        e.preventDefault();
        const i = year === null ? years.length - 1 : years.indexOf(year) + (e.key === "ArrowRight" ? 1 : -1);
        setYear(years[Math.max(0, Math.min(years.length - 1, i))]);
      }}
    >
      {year !== null ? (
        <>
          <div className="chart__cross" style={{ left: `${leftPct}%`, top: `${(box.top / box.H) * 100}%`, bottom: `${100 - (box.bottom / box.H) * 100}%` }} />
          <div className="chart__tip" role="status" style={{ left: `${Math.min(leftPct, 70)}%` }}>
            <p className="chart__tip-year">{year}</p>
            {rows.map((r) => (
              <p key={r.label} className="chart__tip-row">
                <span className="chart__tip-key" style={{ background: r.color }} aria-hidden="true" />
                <strong>{r.v === undefined ? "no data" : `${r.v}${unit}`}</strong>
                <span>{r.label}</span>
              </p>
            ))}
          </div>
        </>
      ) : null}
    </div>
  );
}
