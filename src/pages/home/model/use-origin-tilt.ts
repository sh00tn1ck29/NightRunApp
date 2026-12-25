import type { RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export function useOriginTilt(introRef: RefObject<HTMLDivElement | null>) {
  useGSAP(
    () => {
      const origin = introRef.current
        ?.closest(".home-page")
        ?.querySelector<HTMLElement>(".origin");
      const media = gsap.matchMedia();
      media.add(
        "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
        () => {
          if (!origin) return;

          const cleanups: Array<() => void> = [];
          const photoWrappers =
            origin.querySelectorAll<HTMLElement>("[data-origin-tilt]");
          const maxTilt = 6;

          photoWrappers.forEach((wrapper) => {
            const photo = wrapper.querySelector("img");
            if (!photo) return;

            gsap.set(photo, {
              transformOrigin: "50% 50%",
              rotationX: 0,
              rotationY: 0,
            });
            const rotateX = gsap.quickTo(photo, "rotationX", {
              duration: 0.5,
              ease: "power3.out",
            });
            const rotateY = gsap.quickTo(photo, "rotationY", {
              duration: 0.5,
              ease: "power3.out",
            });

            const onMove = (event: PointerEvent) => {
              if (event.pointerType !== "mouse") return;
              const bounds = wrapper.getBoundingClientRect();
              if (!bounds.width || !bounds.height) return;

              const x = gsap.utils.clamp(
                -1,
                1,
                ((event.clientX - bounds.left) / bounds.width) * 2 - 1,
              );
              const y = gsap.utils.clamp(
                -1,
                1,
                ((event.clientY - bounds.top) / bounds.height) * 2 - 1,
              );
              rotateX(-y * maxTilt);
              rotateY(x * maxTilt);
            };
            const reset = () => {
              rotateX(0);
              rotateY(0);
            };

            wrapper.addEventListener("pointermove", onMove);
            wrapper.addEventListener("pointerleave", reset);
            wrapper.addEventListener("pointercancel", reset);
            window.addEventListener("blur", reset);
            cleanups.push(() => {
              wrapper.removeEventListener("pointermove", onMove);
              wrapper.removeEventListener("pointerleave", reset);
              wrapper.removeEventListener("pointercancel", reset);
              window.removeEventListener("blur", reset);
            });
          });

          return () => cleanups.forEach((cleanup) => cleanup());
        },
      );

      return () => media.revert();
    },
    { scope: introRef },
  );
}
