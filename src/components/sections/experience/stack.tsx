"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * A list of cards that pin and cover each other (the pinning itself is in the stylesheet). This
 * gives them one height, `--h`, and tells each how far the next one covers it, `--cover`.
 */
export function Stack({
  className,
  children,
}: {
  className: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const list = ref.current!;
    const cards = [...list.children] as HTMLElement[];
    const bodies = cards.map((card) => card.querySelector<HTMLElement>("[data-body]")!);
    let frame = 0;
    let active = false;

    const draw = () => {
      frame = 0;
      const tops = cards.map((card) => card.getBoundingClientRect().top);
      const height = cards[0].offsetHeight;
      cards.slice(0, -1).forEach((card, i) => {
        const cover = Math.min(1, Math.max(0, 1 - (tops[i + 1] - tops[i]) / height));
        card.style.setProperty("--cover", cover.toFixed(3));
      });
    };
    const wake = () => {
      if (active && !frame) frame = requestAnimationFrame(draw);
    };

    const sizes = new ResizeObserver(() => {
      const tallest = Math.max(...bodies.map((body) => body.offsetHeight));
      list.style.setProperty("--h", `${tallest}px`);
      wake();
    });
    bodies.forEach((body) => sizes.observe(body));
    const seen = new IntersectionObserver(
      ([entry]) => {
        active = entry.isIntersecting;
        wake();
      },
      { rootMargin: "50%" }
    );
    seen.observe(list);
    window.addEventListener("scroll", wake, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      sizes.disconnect();
      seen.disconnect();
      window.removeEventListener("scroll", wake);
    };
  }, []);

  return (
    <ol ref={ref} className={className}>
      {children}
    </ol>
  );
}
