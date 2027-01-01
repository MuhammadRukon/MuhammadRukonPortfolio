"use client";

import { useEffect } from "react";
import styles from "./hero.module.css";

/**
 * Per layer: pointer travel in px (x, y), then vertical drift per px scrolled (+ lags behind the
 * page, - runs ahead), then the drift on phones, where the text is too tightly stacked to differ.
 */
const LAYERS = [
  // no y on the lines: one of them sits against the header
  [styles.grid, -10, 0, 0.2, 0.2],
  [styles.ghost, -24, -10, 0.35, 0.35],
  // never negative on scroll: rising would show the portrait's cut bottom edge
  [styles.me, 18, 8, 0.12, 0.12],
  [styles.intro, 10, 5, -0.12, -0.08],
  [styles.who, 8, 4, -0.08, -0.08],
  [styles.name, 8, 4, -0.08, -0.08],
  [styles.polar, 22, 12, -0.16, -0.16],
  [styles.talk, 12, 5, -0.05, -0.08],
] as const;

const clamp = (n: number, low: number, high: number) => Math.min(high, Math.max(low, n));

/** Moves the hero's layers by depth, with the scroll and (mouse only) the pointer. */
export function Parallax() {
  useEffect(() => {
    const hero = document.getElementById("home")!;
    const layers = LAYERS.map(([name, ...depth]) => ({
      el: hero.querySelector<HTMLElement>(`.${name}`),
      depth,
    }));
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    const phone = matchMedia("(max-width: 700px)");
    const fine = matchMedia("(hover: hover) and (pointer: fine)");
    const stop = new AbortController();
    const { signal } = stop;
    const aim = { x: 0, y: 0 }; // -1..1
    const at = { x: 0, y: 0 };
    let onScreen = true;
    let raf = 0;
    let stamp = 0;
    let moving = false;

    const step = (now: number) => {
      if (now === stamp) return;
      // the same glide whatever the screen's rate
      const ease = 1 - 0.92 ** (clamp(now - stamp, 0, 34) / 16.7);
      stamp = now;
      const pointer = fine.matches && !phone.matches && !calm.matches;
      moving = false;
      for (const axis of ["x", "y"] as const) {
        const to = pointer ? aim[axis] : 0;
        at[axis] += (to - at[axis]) * ease;
        if (Math.abs(to - at[axis]) < 0.004) at[axis] = to;
        else moving = true;
      }
      const box = hero.getBoundingClientRect();
      const scrolled = calm.matches ? 0 : clamp(-box.top, 0, box.height);
      for (const { el, depth } of layers) {
        const [x, y, drift, small] = depth;
        el?.style.setProperty("--x", `${(at.x * x).toFixed(2)}px`);
        el?.style.setProperty(
          "--y",
          `${(at.y * y + scrolled * (phone.matches ? small : drift)).toFixed(2)}px`
        );
      }
    };
    const frame = (now: number) => {
      raf = 0;
      step(now);
      if (moving) wake();
    };
    const wake = () => {
      if (!raf && onScreen && !signal.aborted) raf = requestAnimationFrame(frame);
    };

    const follow = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const box = hero.getBoundingClientRect();
      aim.x = clamp((event.clientX / box.width) * 2 - 1, -1, 1);
      aim.y = clamp(((event.clientY - box.top) / box.height) * 2 - 1, -1, 1);
      wake();
    };
    hero.addEventListener("pointermove", follow, { signal });
    hero.addEventListener(
      "pointerleave",
      () => {
        aim.x = aim.y = 0;
        wake();
      },
      { signal }
    );
    // The portrait asks before it measures itself, so its reveal never trails by a frame.
    hero.addEventListener("hero:tick", (e) => raf && step((e as CustomEvent<number>).detail), {
      signal,
    });
    addEventListener("scroll", wake, { signal, passive: true });
    addEventListener("resize", wake, { signal });
    calm.addEventListener("change", wake, { signal });
    const seen = new IntersectionObserver((entries) => {
      onScreen = entries.at(-1)!.isIntersecting;
      wake();
    });
    seen.observe(hero);
    wake(); // a reload part way down the hero

    return () => {
      stop.abort();
      seen.disconnect();
      cancelAnimationFrame(raf);
      layers.forEach(({ el }) => {
        el?.style.removeProperty("--x");
        el?.style.removeProperty("--y");
      });
    };
  }, []);

  return null;
}
