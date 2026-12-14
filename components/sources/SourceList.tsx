"use client";

import { Fragment, useDeferredValue, useMemo, useState } from "react";

export interface SourceItem {
  id: string;
  n: number;
  mla: string;
  type: string;
  country: string;
  url: string;
  archive: string | null;
  used: { href: string; label: string }[];
}

const COUNTRY_LABEL: Record<string, string> = {
  kz: "Kazakhstan",
  kg: "Kyrgyzstan",
  tj: "Tajikistan",
  tm: "Turkmenistan",
  uz: "Uzbekistan",
  data: "Data",
};

function Mla({ text }: { text: string }) {
  const parts = text.split(/\*([^*]+)\*/g);
  return (
    <>
      {parts.map((p, i) => (i % 2 ? <em key={i}>{p}</em> : <Fragment key={i}>{p}</Fragment>))}
    </>
  );
}

/** The bibliography with filters by country and type, plus a text search. */
export function SourceList({ items, types }: { items: SourceItem[]; types: string[] }) {
  const [country, setCountry] = useState("all");
  const [type, setType] = useState("all");
  const [q, setQ] = useState("");
  const query = useDeferredValue(q.trim().toLowerCase());
  const shown = useMemo(
    () => items.filter((s) => (country === "all" || s.country === country) && (type === "all" || s.type === type) && (!query || s.mla.toLowerCase().includes(query))),
    [items, country, type, query],
  );
  return (
    <div className="srcs">
      <form className="srcs__filters" role="search" onSubmit={(e) => e.preventDefault()}>
        <label>
          <span>Country</span>
          <select value={country} onChange={(e) => setCountry(e.target.value)}>
            <option value="all">All countries</option>
            {Object.entries(COUNTRY_LABEL).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span>Type</span>
          <select value={type} onChange={(e) => setType(e.target.value)}>
            <option value="all">All types</option>
            {types.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </label>
        <label className="srcs__search">
          <span>Search</span>
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Author, title or site" />
        </label>
      </form>
      <p className="meta srcs__count" role="status">
        Showing {shown.length} of {items.length} sources
      </p>
      <ol className="srcs__list">
        {shown.map((s) => (
          <li key={s.id} id={s.id} className="srcs__item">
            <span className="srcs__n" aria-hidden="true">
              {s.n}
            </span>
            <div>
              <p className="srcs__mla">
                <Mla text={s.mla} />
              </p>
              <p className="srcs__meta meta">
                {COUNTRY_LABEL[s.country] ?? s.country}, {s.type}.{" "}
                <a href={s.url} target="_blank" rel="noopener noreferrer">
                  Open the source
                </a>
                {s.archive ? (
                  <>
                    {" "}
                    or the{" "}
                    <a href={s.archive} target="_blank" rel="noopener noreferrer">
                      archived copy
                    </a>
                  </>
                ) : null}
                .
              </p>
              <p className="srcs__used meta">
                Used in:{" "}
                {s.used.map((u, i) => (
                  <Fragment key={u.href}>
                    {i ? "; " : ""}
                    <a href={u.href}>{u.label}</a>
                  </Fragment>
                ))}
              </p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
