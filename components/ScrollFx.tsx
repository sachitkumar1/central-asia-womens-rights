"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/**
 * One client component wires every scroll effect on a page, so content stays
 * server-rendered. Elements opt in with data-fx:
 *   words    quote words brighten one by one, scrubbed to scroll
 *   reveal   fades and rises once when it enters (IntersectionObserver)
 *   parallax drifts slower than the page (data-speed, default 12 = yPercent)
 *   pin-x    horizontal track inside a pinned section (the timeline)
 *   seam     then-and-now: the "now" panel wipes across, scrubbed
 * With prefers-reduced-motion everything stays still and fully visible.
 */
export function ScrollFx() {
  const pathname = usePathname();
  useEffect(() => {
    const root = document.getElementById("main");
    if (!root) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const reveals = Array.from(root.querySelectorAll<HTMLElement>("[data-fx~='reveal']"));
    if (reduce) {
      reveals.forEach((el) => (el.dataset.in = "true"));
      return;
    }
    gsap.registerPlugin(ScrollTrigger);

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            (e.target as HTMLElement).dataset.in = "true";
            io.unobserve(e.target);
          }
        }
      },
      { rootMargin: "0px 0px -12% 0px", threshold: 0.05 },
    );
    reveals.forEach((el) => io.observe(el));

    const ctx = gsap.context(() => {
      root.querySelectorAll<HTMLElement>("[data-fx~='words']").forEach((el) => {
        const words = el.querySelectorAll(".word");
        gsap.fromTo(
          words,
          { opacity: 0.14 },
          {
            opacity: 1,
            ease: "none",
            stagger: 0.08,
            scrollTrigger: { trigger: el, start: "top 82%", end: "bottom 45%", scrub: 0.6 },
          },
        );
      });

      root.querySelectorAll<HTMLElement>("[data-fx~='parallax']").forEach((el) => {
        const speed = Number(el.dataset.speed ?? 12);
        gsap.fromTo(el, { yPercent: -speed / 2 }, { yPercent: speed / 2, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true } });
      });

      const mm = gsap.matchMedia();
      mm.add("(min-width: 900px)", () => {
        root.querySelectorAll<HTMLElement>("[data-fx~='pin-x']").forEach((section) => {
          const track = section.querySelector<HTMLElement>("[data-track]");
          const progress = section.querySelector<HTMLElement>("[data-progress]");
          if (!track) return;
          const distance = () => Math.max(0, track.scrollWidth - window.innerWidth + 80);
          // A pause before the track moves (time to read the first events), slower travel
          // (about 1.8 px of scrolling per px of movement), and a short pause at the end.
          const HOLD_START = 0.1;
          const HOLD_END = 0.1;
          const tween = gsap.timeline({
            scrollTrigger: {
              trigger: section,
              start: "top top",
              end: () => `+=${Math.round(distance() * 1.8 + window.innerHeight * 0.6)}`,
              pin: true,
              scrub: 1.2,
              invalidateOnRefresh: true,
              anticipatePin: 1,
              onUpdate: (st) => progress && (progress.style.transform = `scaleX(${st.progress})`),
            },
          });
          tween
            .to({}, { duration: HOLD_START })
            .to(track, { x: () => -distance(), ease: "none", duration: 1 })
            .to({}, { duration: HOLD_END });
          return () => tween.kill();
        });
        root.querySelectorAll<HTMLElement>("[data-fx~='seam']").forEach((el) => {
          const now = el.querySelector<HTMLElement>("[data-now]");
          if (!now) return;
          gsap.fromTo(
            now,
            { clipPath: "inset(0 0 0 100%)" },
            { clipPath: "inset(0 0 0 0%)", ease: "none", scrollTrigger: { trigger: el, start: "top 70%", end: "center 40%", scrub: 0.6 } },
          );
        });
      });
    }, root);

    const refresh = window.setTimeout(() => ScrollTrigger.refresh(), 300);
    return () => {
      window.clearTimeout(refresh);
      io.disconnect();
      ctx.revert();
    };
  }, [pathname]);
  return null;
}
