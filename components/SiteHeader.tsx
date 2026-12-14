"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { COUNTRIES } from "@/lib/countries";

const MORE = [
  { href: "/compare", label: "Compare" },
  { href: "/sources", label: "Sources" },
];

/**
 * Hides on scroll down, returns on scroll up (as in the reference), and takes its
 * colours from whichever section sits under it (sections carry data-theme).
 */
export function SiteHeader() {
  const pathname = usePathname();
  const ref = useRef<HTMLElement>(null);
  // The menu is open only for the page it was opened on, so moving to a new page closes it.
  const [openFor, setOpenFor] = useState<string | null>(null);
  const open = openFor === pathname;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let last = window.scrollY;
    let raf = 0;
    const update = () => {
      raf = 0;
      const y = window.scrollY;
      const probe = document.elementsFromPoint(24, 32).find((n) => !el.contains(n));
      // In "strict" sections (the landing intro) the header stays hidden while scrolling down and
      // after the scroll comes to rest; only a deliberate scroll up brings it back.
      const strict = !!probe?.closest("[data-header='strict']");
      if (strict) {
        if (y > last + 0.5) el.dataset.hidden = "true";
        else if (y < last - 4) el.dataset.hidden = "false";
      } else {
        el.dataset.hidden = String(y > 140 && y > last + 2);
        if (y < last - 2 || y <= 140) el.dataset.hidden = "false";
      }
      el.dataset.solid = String(y > 40);
      last = y;
      const themed = probe?.closest<HTMLElement>("[data-theme]");
      const night = themed?.dataset.theme === "night";
      el.style.setProperty("--header-fg", night ? "var(--on-night)" : "var(--ink)");
      el.style.setProperty("--header-bg", night ? "var(--night)" : "var(--felt)");
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, [pathname]);

  const items = [...COUNTRIES.map((c) => ({ href: `/${c.slug}`, label: c.name })), ...MORE];

  return (
    <header ref={ref} className="site-header" data-hidden="false" data-solid="false">
      <Link href="/" className="brand" aria-label="Women's Rights in Central Asia, home">
        <svg width="18" height="26" viewBox="0 0 18 26" aria-hidden="true">
          <path d="M9 1 L17 13 L9 25 L1 13 Z" fill="none" stroke="currentColor" strokeWidth="1.4" />
          <path d="M9 7 L13 13 L9 19 L5 13 Z" fill="var(--madder)" />
        </svg>
        <span>Women&rsquo;s Rights in Central Asia</span>
      </Link>
      <button className="menu-btn" aria-expanded={open} aria-controls="site-nav" onClick={() => setOpenFor(open ? null : pathname)}>
        {open ? "Close" : "Menu"}
      </button>
      <nav id="site-nav" aria-label="Main" data-open={open}>
        <ul>
          {items.map((it) => (
            <li key={it.href}>
              <Link href={it.href} aria-current={pathname === it.href ? "page" : undefined}>
                {it.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
