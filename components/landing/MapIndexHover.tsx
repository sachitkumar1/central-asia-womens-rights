"use client";

import { useRef, type ReactNode } from "react";

/** Links the map and the list: whichever country is hovered or focused lights up in both. */
export function MapIndexHover({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const set = (code: string | null) => {
    const root = ref.current;
    if (!root) return;
    if (code) root.dataset.active = code;
    else delete root.dataset.active;
    root.querySelectorAll<SVGElement | HTMLElement>("[data-country]").forEach((el) => {
      el.classList.toggle("is-active", el.dataset.country === code);
    });
    const svg = root.querySelector(".ca-map--index");
    if (svg) {
      if (code) svg.setAttribute("data-active", code);
      else svg.removeAttribute("data-active");
    }
  };
  const from = (t: EventTarget | null) => (t instanceof Element ? t.closest<HTMLElement | SVGElement>("[data-country]")?.dataset.country ?? null : null);
  return (
    <div
      ref={ref}
      className="mapidx__hover"
      onPointerOver={(e) => set(from(e.target))}
      onPointerLeave={() => set(null)}
      onFocus={(e) => set(from(e.target))}
      onBlur={() => set(null)}
    >
      {children}
    </div>
  );
}
