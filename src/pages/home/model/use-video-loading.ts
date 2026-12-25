import {
  useEffect,
  useState,
  useSyncExternalStore,
  type RefObject,
} from "react";

type ConnectionNavigator = Navigator & { connection?: { saveData?: boolean } };
const canLoadVideo = () =>
  !window.matchMedia("(prefers-reduced-motion: reduce)").matches &&
  !(navigator as ConnectionNavigator).connection?.saveData;
const subscribe = (listener: () => void) => {
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  motion.addEventListener?.("change", listener);
  return () => motion.removeEventListener?.("change", listener);
};

export function useVideoLoading(videoRef: RefObject<HTMLVideoElement | null>) {
  const shouldLoadVideo = useSyncExternalStore(
    subscribe,
    canLoadVideo,
    () => false,
  );
  const [status, setStatus] = useState<"loading" | "ready" | "error">(() =>
    shouldLoadVideo ? "loading" : "ready",
  );

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !shouldLoadVideo) return;
    const cancellation = new AbortController();
    let timeout: ReturnType<typeof setTimeout>;
    const ready = () => {
      if (cancellation.signal.aborted) return;
      clearTimeout(timeout);
      setStatus("ready");
    };
    const fail = () => {
      if (cancellation.signal.aborted) return;
      cancellation.abort();
      clearTimeout(timeout);
      setStatus("error");
    };
    // Metadata reveals the poster without requiring a first frame or a scroll.
    const source = video.querySelector("source");
    video.addEventListener("loadedmetadata", ready);
    video.addEventListener("loadeddata", ready);
    video.addEventListener("canplay", ready);
    video.addEventListener("error", fail);
    source?.addEventListener("error", fail);
    timeout = setTimeout(fail, 15000);
    if (video.error) fail();
    else if (video.readyState >= 1) ready();
    return () => {
      cancellation.abort();
      clearTimeout(timeout);
      video.removeEventListener("loadedmetadata", ready);
      video.removeEventListener("loadeddata", ready);
      video.removeEventListener("canplay", ready);
      video.removeEventListener("error", fail);
      source?.removeEventListener("error", fail);
    };
  }, [videoRef, shouldLoadVideo]);

  return { status: shouldLoadVideo ? status : "ready", shouldLoadVideo };
}
