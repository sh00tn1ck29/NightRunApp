import type { RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export function useHomeEntrance(
  introRef: RefObject<HTMLDivElement | null>,
  headerRef: RefObject<HTMLDivElement | null>,
) {
  useGSAP(
    () => {
      const intro = introRef.current;
      const header = headerRef.current;
      if (!intro || !header) return;
      const media = gsap.matchMedia();
      media.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(header.querySelectorAll(".header__inner > *"), {
          autoAlpha: 0,
          y: -16,
          duration: 0.8,
          stagger: 0.1,
          ease: "power2.out",
        });

        gsap.from(".headline > *", {
          clearProps: "transform,opacity,visibility",
          autoAlpha: 0,
          y: "+=24",
          duration: 1,
          stagger: 0.12,
          delay: 0.2,
          ease: "power2.out",
        });
      });
      return () => media.revert();
    },
    { scope: introRef },
  );
}
