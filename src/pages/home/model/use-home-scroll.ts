import type { RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export type HomeAnimationRefs = {
  introRef: RefObject<HTMLDivElement | null>;
  headerRef: RefObject<HTMLDivElement | null>;
  videoRef: RefObject<HTMLVideoElement | null>;
};

export function useHomeScroll(
  { introRef, headerRef, videoRef }: HomeAnimationRefs,
  enabled: boolean,
) {
  useGSAP(
    () => {
      const intro = introRef.current;
      const header = headerRef.current;
      const video = videoRef.current;
      if (!intro || !header || !video || !enabled) return;
      const speedElement = intro.querySelector<HTMLElement>("[data-speed]");
      const rpmElement = intro.querySelector<HTMLElement>("[data-rpm]");
      const speedBars = intro.querySelectorAll<HTMLElement>("[data-speed-bar]");
      const rpmNeedle = intro.querySelector<HTMLElement>("[data-rpm-needle]");
      const scrollLine = intro.querySelector<HTMLElement>(
        ".headline__scroll-line",
      );

      const driftDuration = 11;
      const media = gsap.matchMedia();
      media.add("(prefers-reduced-motion: no-preference)", () => {
        const videoContext = gsap.context(() => {});
        const createAnimation = () =>
          videoContext.add(() => {
            if (!Number.isFinite(video.duration) || video.duration <= 0) {
              return;
            }

            video.pause();
            video.currentTime = Math.min(0.001, video.duration / 2);

            const timeline = gsap.timeline({
              scrollTrigger: {
                trigger: intro,
                start: "top top",
                end: "+=1000",
                scrub: 0.8,
                pin: true,

                refreshPriority: 1,
              },
            });

            gsap.to(header, {
              yPercent: -100,
              autoAlpha: 0,
              ease: "none",
              scrollTrigger: {
                trigger: intro,
                start: "top top",
                end: () => `+=${Math.min(header.offsetHeight, 120)}`,
                scrub: true,
                invalidateOnRefresh: true,
              },
            });

            timeline.addLabel("drift", 1);

            timeline.to(
              video,
              {
                currentTime: Math.max(0, video.duration - 0.001),
                ease: "none",
                duration: driftDuration,
              },
              "drift",
            );

            if (speedElement) {
              timeline.fromTo(
                speedElement,
                { textContent: 72 },
                {
                  textContent: 140,
                  duration: driftDuration,
                  ease: "none",
                  modifiers: {
                    textContent: (value) =>
                      String(Math.round(Number(value))).padStart(3, "0"),
                  },
                },
                "drift",
              );
            }

            if (rpmElement) {
              timeline.fromTo(
                rpmElement,
                { textContent: 3.1 },
                {
                  textContent: 8.6,
                  duration: driftDuration,
                  ease: "none",
                  modifiers: {
                    textContent: (value) =>
                      String(Number(value).toFixed(1)).padStart(3, "0"),
                  },
                },
                "drift",
              );
            }

            if (speedBars.length > 0) {
              timeline.fromTo(
                speedBars,
                { scaleY: 0.1 },
                {
                  scaleY: (index) => 0.25 + index * 0.1,
                  transformOrigin: "center bottom",
                  duration: driftDuration,
                  ease: "none",
                },
                "drift",
              );
            }

            if (rpmNeedle) {
              timeline.fromTo(
                rpmNeedle,
                { rotation: -65 },
                {
                  rotation: 65,
                  transformOrigin: "center bottom",
                  duration: driftDuration,
                  ease: "none",
                },
                "drift",
              );
            }
            if (scrollLine) {
              timeline.fromTo(
                scrollLine,
                { "--scroll-progress": "0%" },
                {
                  "--scroll-progress": "100%",
                  duration: timeline.duration(),
                  ease: "none",
                },
                0,
              );
            }
            ScrollTrigger.refresh();
          });

        if (video.readyState >= 1) {
          createAnimation();
        } else {
          video.addEventListener("loadedmetadata", createAnimation, {
            once: true,
          });
        }

        return () => {
          video.removeEventListener("loadedmetadata", createAnimation);
          videoContext.revert();
        };
      });

      return () => media.revert();
    },
    { scope: introRef, dependencies: [enabled], revertOnUpdate: true },
  );
}
