import { useHomeEntrance } from "./use-home-entrance";
import { useOriginReveal } from "./use-origin-reveal";
import { useOriginTilt } from "./use-origin-tilt";
import { useHomeScroll, type HomeAnimationRefs } from "./use-home-scroll";

export function useHomeAnimations(
  refs: HomeAnimationRefs,
  videoAvailable = true,
) {
  useHomeEntrance(refs.introRef, refs.headerRef);
  useOriginReveal(refs.introRef);
  useOriginTilt(refs.introRef);
  useHomeScroll(refs, videoAvailable);
}
