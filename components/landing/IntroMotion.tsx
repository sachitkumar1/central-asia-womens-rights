"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

const ORDER = ["kz", "kg", "tj", "tm", "uz"];

export function IntroMotion({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      root.dataset.motion = "still";
      return;
    }
    gsap.registerPlugin(ScrollTrigger);
    const q = gsap.utils.selector(root);
    const ctx = gsap.context(() => {
      const section = q(".intro")[0] as HTMLElement;
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: () => `+=${Math.round(window.innerHeight * 3.2)}`,
          pin: true,
          // Use the server-rendered wrapper as the pin spacer, so GSAP does not re-insert the
          // section (which would repaint the headline and delay Largest Contentful Paint).
          pinSpacer: q(".intro-spacer")[0] as HTMLElement,
          scrub: 0.9,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });

      gsap.set(q(".ca-map__country"), { strokeDashoffset: 1, fillOpacity: 0 });
      gsap.set(q(".ca-map__label"), { opacity: 0, y: 8 });
      gsap.set(q(".ca-map__context"), { opacity: 0 });
      gsap.set(q(".intro__quote .word"), { opacity: 0.1 });
      gsap.set(q(".intro__quote figcaption"), { opacity: 0 });
      gsap.set(q(".intro__quote"), { autoAlpha: 0 });

      tl.to(q(".intro__title"), { y: -80, autoAlpha: 0, duration: 1.2, ease: "power1.in" }, 0.15)
        .to(q(".intro__field"), { yPercent: -12, duration: 10 }, 0)
        .fromTo(q(".intro__map"), { scale: 0.92 }, { scale: 1, duration: 4, ease: "power2.out" }, 0.4)
        .to(q(".ca-map__context"), { opacity: 1, duration: 1.2 }, 0.6);

      ORDER.forEach((code, i) => {
        const at = 1.1 + i * 0.75;
        tl.to(q(`.ca-map__country[data-country="${code}"]`), { strokeDashoffset: 0, duration: 0.9, ease: "power1.inOut" }, at)
          .to(q(`.ca-map__country[data-country="${code}"]`), { fillOpacity: 1, duration: 0.6 }, at + 0.55)
          .to(q(`.ca-map__label[data-country="${code}"]`), { opacity: 1, y: 0, duration: 0.5, ease: "power2.out" }, at + 0.6);
      });

      const words = q(".intro__quote .word");
      tl.to(q(".intro__map"), { xPercent: 22, scale: 0.86, opacity: 0.38, duration: 1.4, ease: "power2.inOut" }, 5.2)
        .to(q(".intro__quote"), { autoAlpha: 1, duration: 0.3 }, 5.4)
        .to(words, { opacity: 1, stagger: { each: 2.6 / Math.max(words.length, 1) }, duration: 0.4 }, 5.6)
        .to(q(".intro__quote figcaption"), { opacity: 1, duration: 0.5 }, 8.4)
        .to({}, { duration: 0.8 });
    }, root);
    root.dataset.motion = "on";
    return () => ctx.revert();
  }, []);

  return (
    <div ref={ref} className="intro-motion" data-motion="pending">
      <div className="intro-spacer">{children}</div>
    </div>
  );
}
