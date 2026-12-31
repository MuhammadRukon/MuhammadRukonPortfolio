"use client";

import { useEffect, useRef } from "react";

/** Numbers the tagline's words by the line they wrapped onto, and marks pictures as they arrive. */
export function LoadOrder() {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const hero = ref.current!.closest("header")!;
    const number = () => {
      let line = -1;
      let top = -1;
      hero.querySelectorAll<HTMLElement>("p > span").forEach((word) => {
        if (word.offsetTop !== top) line += 1;
        top = word.offsetTop;
        word.style.setProperty("--i", String(line));
      });
    };
    number();
    document.fonts.ready.then(number);
    hero.querySelectorAll("img").forEach((img) => {
      const mark = () => img.parentElement?.setAttribute("data-loaded", "");
      img.decode().then(mark, mark);
    });
  }, []);

  return <span ref={ref} hidden />;
}
