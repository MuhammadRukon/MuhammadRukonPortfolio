"use client";

import { useEffect, useRef } from "react";

/** Numbers the tagline's words by line, marks pictures as they arrive, and keeps the portrait on time. */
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

    // The portrait and cards enter 1.05s after the lines, however long their pictures took.
    const [grid, stage] = hero.querySelectorAll<HTMLElement>("[data-reveal=hero]");
    let began = 0;
    const shown = new MutationObserver(() => {
      if (!began && grid.hasAttribute("data-shown")) began = performance.now();
      if (!stage.hasAttribute("data-shown")) return;
      const wait = began ? Math.max(0, began + 1050 - performance.now()) : 1050;
      stage.style.setProperty("--wait", `${wait}ms`);
      shown.disconnect();
    });
    [grid, stage].forEach((el) => shown.observe(el, { attributeFilter: ["data-shown"] }));
    return () => shown.disconnect();
  }, []);

  return <span ref={ref} hidden />;
}
