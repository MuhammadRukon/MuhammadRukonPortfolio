"use client";

import { useEffect, useRef } from "react";
import { uncovered } from "./reveal";

/** Counts from 0 to `value` once visible. The server HTML holds the final value. */
export function CountUp({ value, suffix = "" }: { value: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const final = `${value}${suffix}`;

  useEffect(() => {
    const el = ref.current!;
    const live = el.lastElementChild!;
    // Without `motion` the final value is already on screen: do not restart it from 0.
    if (
      !document.documentElement.classList.contains("motion") ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      el.dataset.ready = "";
      return;
    }
    const decimals = String(value).split(".")[1]?.length ?? 0;
    const write = (n: number) => (live.textContent = `${n.toFixed(decimals)}${suffix}`);
    write(0);
    el.dataset.ready = "";

    let frame = 0;
    let stopped = false;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting && entry.boundingClientRect.bottom > 0) return;
        io.disconnect();
        const start = performance.now();
        const tick = (now: number) => {
          const k = Math.min(1, Math.max(0, (now - start) / 1200));
          write(value * (1 - (1 - k) ** 3));
          if (k < 1) frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);
      },
      { threshold: 0.25 }
    );
    uncovered().then(() => stopped || io.observe(el));
    return () => {
      stopped = true;
      io.disconnect();
      cancelAnimationFrame(frame);
      write(value);
    };
  }, [value, suffix]);

  return (
    <span ref={ref} data-count="">
      {/* holds the width and is what screen readers get */}
      <span data-count-size="">{final}</span>
      <span data-count-live="" aria-hidden="true">
        {final}
      </span>
    </span>
  );
}
