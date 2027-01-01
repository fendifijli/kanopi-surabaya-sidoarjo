import { useEffect, useRef, type ImgHTMLAttributes, type SyntheticEvent } from "react";

import { fallbackImageForAssetUrl } from "@/lib/site-image-fallback";

function applyFallback(image: HTMLImageElement) {
  const fallback = fallbackImageForAssetUrl(image.currentSrc);
  if (!fallback || new URL(fallback, image.baseURI).href === image.src) return;

  if (image.parentElement?.tagName === "PICTURE") {
    image.parentElement.querySelectorAll("source").forEach((source) => {
      source.removeAttribute("srcset");
    });
  }
  image.src = fallback;
}

function handleImageError(
  event: SyntheticEvent<HTMLImageElement>,
  onError: ImgHTMLAttributes<HTMLImageElement>["onError"],
) {
  onError?.(event);
  applyFallback(event.currentTarget);
}

export function SiteImage({ onError, src, ...props }: ImgHTMLAttributes<HTMLImageElement>) {
  const imageRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const image = imageRef.current;
    if (image?.complete && image.naturalWidth === 0) applyFallback(image);
  }, [src]);

  return (
    <img
      ref={imageRef}
      src={src}
      {...props}
      onError={(event) => handleImageError(event, onError)}
    />
  );
}
