import type { RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export function useOriginReveal(introRef: RefObject<HTMLDivElement | null>) {
  useGSAP(
    () => {
      const origin = introRef.current
        ?.closest(".home-page")
        ?.querySelector<HTMLElement>(".origin");
      const media = gsap.matchMedia();
      media.add("(prefers-reduced-motion: no-preference)", () => {
        const photoCleanups: Array<() => void> = [];
        if (origin) {
          const revealElements = origin.querySelectorAll<HTMLElement>(
            [
              ".origin__section-label",
              ".origin__eyebrow",
              ".origin__title > span",
              ".origin__lead",
              ".origin__description",
              ".origin__coordinates",
              ".origin__landscape figcaption",
              ".origin__margin-note",
              ".origin__ribbon-track",
            ].join(", "),
          );

          revealElements.forEach((element) => {
            gsap.from(element, {
              autoAlpha: 0,
              y: "+=24",
              duration: 0.9,
              ease: "power2.out",
              scrollTrigger: {
                trigger: element,
                start: "top 88%",
                once: true,
              },
            });
          });

          const photos = origin.querySelectorAll<HTMLImageElement>(
            ".origin__landscape img, .origin__night-photo img",
          );

          photos.forEach((photo) => {
            const reveal = gsap.fromTo(
              photo,
              { clipPath: "inset(0 100% 0 0)" },
              {
                clipPath: "inset(0 0% 0 0)",
                duration: 1.4,
                ease: "power3.inOut",
                paused: true,
              },
            );
            let entered = false;
            const revealWhenReady = () => {
              if (entered && photo.complete && photo.naturalWidth > 0) {
                reveal.play();
              }
            };

            photo.addEventListener("load", revealWhenReady);
            photoCleanups.push(() => {
              photo.removeEventListener("load", revealWhenReady);
            });

            ScrollTrigger.create({
              trigger: photo.closest("figure") ?? photo,
              start: "top 85%",
              once: true,
              onEnter: () => {
                entered = true;
                revealWhenReady();
              },
            });
          });
        }

        return () => {
          photoCleanups.forEach((cleanup) => cleanup());
        };
      });
      return () => media.revert();
    },
    { scope: introRef },
  );
}
