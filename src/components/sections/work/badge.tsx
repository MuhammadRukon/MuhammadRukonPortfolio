"use client";

import { useEffect, useRef } from "react";
import styles from "./work.module.css";

/** The round arrow that trails the mouse over a `[data-card]`. Decorative. */
export function Badge() {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const badge = ref.current!;
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    let pointer: { x: number; y: number } | undefined;
    let x = 0;
    let y = 0;
    let frame = 0;
    let last = 0;

    const place = () => (badge.style.translate = `${x}px ${y}px`);
    const follow = (now: number) => {
      // the pointer may have left the window mid-flight
      if (!pointer) {
        frame = 0;
        return;
      }
      const k = calm.matches ? 1 : 1 - Math.exp(-Math.max(0, now - last) / 80);
      last = now;
      x += (pointer.x - x) * k;
      y += (pointer.y - y) * k;
      place();
      frame =
        Math.hypot(pointer.x - x, pointer.y - y) > 0.5
          ? requestAnimationFrame(follow)
          : 0;
    };

    const update = (target: Element | null) => {
      const on = Boolean(target?.closest("[data-card]"));
      // fully hidden: start at the pointer. Still shrinking: carry on from there, never jump.
      if (
        on &&
        !("on" in badge.dataset) &&
        getComputedStyle(badge.firstElementChild!).opacity === "0"
      ) {
        ({ x, y } = pointer!);
        place();
      }
      badge.toggleAttribute("data-on", on);
      if (on && !frame) {
        last = performance.now();
        frame = requestAnimationFrame(follow);
      }
    };

    const move = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") {
        pointer = undefined;
        return update(null);
      }
      pointer = { x: event.clientX, y: event.clientY };
      update(event.target as Element);
    };
    const leave = (event: PointerEvent) => {
      if (event.relatedTarget) return;
      pointer = undefined;
      update(null);
    };
    // a card can scroll under, or away from, a still pointer; look after the frame has moved it
    const scroll = () =>
      requestAnimationFrame(() => {
        if (pointer) update(document.elementFromPoint(pointer.x, pointer.y));
      });

    document.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerdown", move, { passive: true });
    document.addEventListener("pointerover", move, { passive: true });
    document.addEventListener("pointerout", leave, { passive: true });
    window.addEventListener("scroll", scroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("pointermove", move);
      document.removeEventListener("pointerdown", move);
      document.removeEventListener("pointerover", move);
      document.removeEventListener("pointerout", leave);
      window.removeEventListener("scroll", scroll);
    };
  }, []);

  return (
    <span ref={ref} className={styles.badge} aria-hidden="true">
      <i>
        <svg viewBox="0 0 24 24">
          <path
            d="M5 19 19 5M8 5h11v11"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
          />
        </svg>
      </i>
    </span>
  );
}
