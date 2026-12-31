"use client";

import Image, { type ImageProps } from "next/image";

/** A lazy picture that fades in over its tile whenever it arrives, however late. */
export function Picture(props: ImageProps) {
  return (
    <Image
      {...props}
      alt={props.alt}
      // still loading at hydration: stays hidden even if the `motion` fallback has already fired
      ref={(img) => {
        if (img && !img.complete) img.dataset.wait = "";
      }}
      onLoad={(event) => {
        // next/image also calls this when decoding fails: keep that hidden, not a broken icon
        if (event.currentTarget.naturalWidth) event.currentTarget.dataset.loaded = "";
      }}
    />
  );
}
