"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";

/**
 * Follows the scroll with one point on the line (--tip of the screen's height): the coffee ends
 * there, and the last entry whose square it has passed is the active one. The look of it all is
 * in the stylesheet; `data-live` lets that dim the other entries.
 */
export function Timeline({
  className,
  style,
  children,
}: {
  className: string;
  style: CSSProperties;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current!;
    const fill = root.querySelector<HTMLElement>("[data-fill]")!;
    const entries = [...root.querySelectorAll<HTMLElement>("[data-entry]")];
    const dots = entries.map((entry) => entry.querySelector<HTMLElement>("[data-dot]")!);
    const steps = [...root.querySelectorAll<HTMLElement>("[data-step]")];
    const digits = [...root.querySelectorAll<HTMLElement>("[data-digit]")];
    let stops: number[] = [];
    let height = 1;
    let tip = 0.5;
    let current = 0;
    let frame = 0;
    let near = false;

    const light = (index: number) => {
      current = index;
      steps.forEach((el) => el.toggleAttribute("data-active", el.dataset.step === `${index}`));
      const { year } = entries[index].dataset;
      if (year) digits.forEach((digit, i) => digit.style.setProperty("--n", year[i]));
    };
    const draw = () => {
      frame = 0;
      const y = document.documentElement.clientHeight * tip - root.getBoundingClientRect().top;
      const reached = Math.min(height, Math.max(stops[0], y));
      fill.style.transform = `scaleY(${reached / height})`;
      const index = Math.max(0, stops.filter((stop) => stop <= y).length - 1);
      if (index !== current) light(index);
    };
    const wake = () => {
      if (near && !frame) frame = requestAnimationFrame(draw);
    };

    const sizes = new ResizeObserver(() => {
      tip = Number(getComputedStyle(root).getPropertyValue("--tip"));
      height = root.offsetHeight;
      stops = dots.map((dot, i) => entries[i].offsetTop + dot.offsetTop + dot.offsetHeight / 2);
      draw();
      root.dataset.live = "";
    });
    // entries too: one can move without the whole changing height
    [root, ...entries].forEach((el) => sizes.observe(el));
    const seen = new IntersectionObserver(
      ([entry]) => {
        near = entry.isIntersecting;
        if (stops.length) draw(); // on the way out too: a jump may have skipped the rest
      },
      { rootMargin: "50%" }
    );
    seen.observe(root);
    window.addEventListener("scroll", wake, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      sizes.disconnect();
      seen.disconnect();
      window.removeEventListener("scroll", wake);
    };
  }, []);

  return (
    <div ref={ref} className={className} style={style}>
      {children}
    </div>
  );
}
