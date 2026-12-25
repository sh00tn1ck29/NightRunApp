import { useEffect, useRef, useState } from "react";
import { responsiveProps } from "@/shared/lib/responsive-image";

type Photo = { src: string };

export function usePhotoSelection(photos: readonly Photo[]) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [revision, setRevision] = useState(0);
  const [pendingIndex, setPendingIndex] = useState<number | null>(null);
  const [errorIndex, setErrorIndex] = useState<number | null>(null);
  const request = useRef(0);
  const pending = useRef<{
    image: HTMLImageElement;
    timer: ReturnType<typeof setTimeout>;
  } | null>(null);

  const clearPending = () => {
    if (!pending.current) return;
    const { image, timer } = pending.current;
    image.onload = image.onerror = null;
    clearTimeout(timer);
    pending.current = null;
  };

  useEffect(
    () => () => {
      request.current++;
      clearPending();
    },
    [],
  );

  const selectPhoto = (index: number) => {
    if (!Number.isInteger(index) || !photos[index]) return;
    const token = ++request.current;
    clearPending();
    setErrorIndex(null);
    setPendingIndex(index);
    const image = new Image();
    const fail = () => {
      if (token !== request.current) return;
      request.current++;
      clearPending();
      setErrorIndex(index);
      setPendingIndex(null);
    };
    image.onload = async () => {
      try {
        if (image.decode) await image.decode();
        if (token !== request.current) return;
        request.current++;
        clearPending();
        setSelectedIndex(index);
        setRevision((value) => value + 1);
        setPendingIndex(null);
      } catch {
        fail();
      }
    };
    image.onerror = fail;
    pending.current = { image, timer: setTimeout(fail, 15000) };
    const responsive = responsiveProps(photos[index].src);
    if (responsive.srcSet) {
      image.sizes = responsive.sizes;
      image.srcset = responsive.srcSet;
    }
    image.src = photos[index].src;
  };

  return {
    selectedIndex,
    revision,
    pendingIndex,
    errorIndex,
    selectPhoto,
    reportImageError: setErrorIndex,
  };
}
