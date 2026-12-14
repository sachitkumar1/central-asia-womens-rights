"use client";

import { Children, useEffect, useRef, useState, type ReactNode } from "react";

/**
 * Accessible tabs (WAI-ARIA tabs pattern) over server-rendered panels.
 * The selected issue is kept in the URL hash so a chapter can link straight to it.
 */
export function IssueTabs({ ids, labels, children }: { ids: string[]; labels: string[]; children: ReactNode }) {
  const [active, setActive] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const panels = Children.toArray(children);

  useEffect(() => {
    const fromHash = () => {
      const i = ids.indexOf(window.location.hash.slice(1));
      if (i >= 0) setActive(i);
    };
    fromHash();
    window.addEventListener("hashchange", fromHash);
    return () => window.removeEventListener("hashchange", fromHash);
  }, [ids]);

  const select = (i: number, focus = false) => {
    setActive(i);
    history.replaceState(null, "", `#${ids[i]}`);
    if (focus) tabs.current[i]?.focus();
  };

  return (
    <div className="issues">
      <div className="issues__tabs wrap" role="tablist" aria-label="Choose an issue">
        {labels.map((label, i) => (
          <button
            key={ids[i]}
            ref={(el) => {
              tabs.current[i] = el;
            }}
            role="tab"
            id={`tab-${ids[i]}`}
            aria-selected={active === i}
            aria-controls={`panel-${ids[i]}`}
            tabIndex={active === i ? 0 : -1}
            className="issues__tab"
            onClick={() => select(i)}
            onKeyDown={(e) => {
              const n = labels.length;
              if (e.key === "ArrowRight") select((i + 1) % n, true);
              else if (e.key === "ArrowLeft") select((i - 1 + n) % n, true);
              else if (e.key === "Home") select(0, true);
              else if (e.key === "End") select(n - 1, true);
              else return;
              e.preventDefault();
            }}
          >
            {label}
          </button>
        ))}
      </div>
      {panels.map((p, i) => (
        <div key={ids[i]} role="tabpanel" id={`panel-${ids[i]}`} aria-labelledby={`tab-${ids[i]}`} hidden={active !== i} tabIndex={0} className="issues__panel">
          {p}
        </div>
      ))}
    </div>
  );
}
