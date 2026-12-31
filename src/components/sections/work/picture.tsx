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
        event.currentTarget.dataset.loaded = "";
      }}
    />
  );
}
