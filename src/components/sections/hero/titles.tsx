"use client";

import { useEffect, useRef } from "react";
import styles from "./hero.module.css";

const HOLD = 2200; // ms a settled title stays
const TICK = 60; // ms between random letters
const SWEEP = 600; // ms the change takes to cross the widest title
const NOISE = 260; // ms a letter stays random, at least

// Random letters come from the width of the real one, so they fill its place.
const POOLS = ["I1", "MWQO", "ABCDEFGHKLNPRSTUVXYZ023456789"];
const pool = (letter: string) => POOLS.find((set) => set.includes(letter)) ?? POOLS[2];
const pick = (set: string) => set[Math.floor(Math.random() * set.length)];

const label = (lines: string[]) => `${lines.join(" ")}, show my next title`;

/** Shows from `start` until `gone`, with random letters in its place until `settled`. */
type Letter = { el: HTMLElement; set: string; start: number; settled: number; gone: number };

/** The big titles: each one scrambles into the next. Without script the first one just stands. */
export function Titles({ titles }: { titles: string[][] }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const box = ref.current!;
    const button = box.querySelector("button");
    if (!button) return;
    const words: Letter[][] = [...box.querySelectorAll(`.${styles.title}`)].map((title, i) =>
      [...title.querySelectorAll<HTMLElement>(`.${styles.letter}`)].map((el) => ({
        el,
        set: el.textContent === " " ? "" : pool(el.textContent!.toUpperCase()),
        start: 0,
        settled: 0,
        gone: i ? 0 : Infinity,
      }))
    );
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    const stop = new AbortController();
    const { signal } = stop;
    let current = 0;
    let started = false;
    let onScreen = true;
    let mouse: { x: number; y: number } | null = null;
    let ticking: ReturnType<typeof setInterval> | undefined;
    let hold: ReturnType<typeof setTimeout> | undefined;

    /** Shows every letter as it should be at `now`; false once all of them stand still. */
    const draw = (now: number) => {
      if (mouse) {
        const { x, y } = mouse;
        const near = words[current].filter(({ el }) => {
          const at = el.getBoundingClientRect();
          return Math.hypot(at.x + at.width / 2 - x, at.y + at.height / 2 - y) < at.height * 0.6;
        });
        near.forEach((letter) => {
          letter.settled = Math.max(letter.settled, now + 80 + Math.random() * 240);
        });
      }
      let busy = false;
      for (const { el, set, start, settled, gone } of words.flat()) {
        const shown = now >= start && now < gone;
        const leaving = gone !== Infinity && now > gone - NOISE / 2;
        el.style.visibility = shown ? "visible" : "hidden";
        if (shown && set && (now < settled || leaving)) el.dataset.random = pick(set);
        else delete el.dataset.random;
        if (now < settled || (shown && gone !== Infinity)) busy = true;
      }
      return busy;
    };

    /** From left to right, `next` comes in and whatever else is showing goes. */
    const change = (next: number) => {
      const now = performance.now();
      const { left, width } = box.getBoundingClientRect();
      const delays = words.map((word) =>
        word.map(({ el }) => ((el.getBoundingClientRect().left - left) / width) * SWEEP)
      );
      words.forEach((word, i) =>
        word.forEach((letter, k) => {
          const at = now + delays[i][k];
          if (i === next) {
            letter.start = at;
            letter.settled = at + NOISE + Math.random() * 160;
            letter.gone = Infinity;
          } else {
            letter.gone = now >= letter.start ? Math.min(letter.gone, at) : 0;
            letter.settled = 0;
          }
        })
      );
      current = next;
      button.setAttribute("aria-label", label(titles[next]));
      wake();
    };
    const advance = () => change((current + 1) % words.length);

    const tick = () => {
      if (draw(performance.now()) || mouse) return;
      clearInterval(ticking);
      ticking = undefined;
      if (!button.matches(":focus-visible")) hold = setTimeout(advance, HOLD);
    };
    /** Call after anything changes; runs only while the title can be seen and may move. */
    const wake = () => {
      clearTimeout(hold);
      if (!started || !onScreen || document.hidden || calm.matches) {
        clearInterval(ticking);
        ticking = undefined;
        if (calm.matches) {
          mouse = null;
          draw(Number.MAX_VALUE);
        }
        return;
      }
      ticking ??= setInterval(tick, TICK);
      tick();
    };

    box.addEventListener("click", () => started && !calm.matches && advance(), { signal });
    box.addEventListener(
      "pointermove",
      (event) => {
        if (event.pointerType !== "mouse") return;
        const entered = !mouse;
        mouse = { x: event.clientX, y: event.clientY };
        if (entered) wake();
      },
      { signal }
    );
    box.addEventListener("pointerleave", () => (mouse = null), { signal });
    button.addEventListener("focus", wake, { signal });
    button.addEventListener("blur", wake, { signal });
    document.addEventListener("visibilitychange", wake, { signal });
    calm.addEventListener("change", wake, { signal });
    const seen = new IntersectionObserver((entries) => {
      onScreen = entries.at(-1)!.isIntersecting;
      wake();
    });
    seen.observe(box);

    // The entrance in the CSS is the clock, held by the loader. Too late for it: no second entrance.
    const entrance = box.getAnimations()[0];
    const delay = Number(entrance?.effect?.getComputedTiming().delay);
    if (entrance && Number(entrance.currentTime) < delay && !calm.matches) {
      const enter = () => {
        started = true;
        change(0);
      };
      box.addEventListener("animationstart", enter, { signal, once: true });
    } else {
      started = true;
      wake();
    }

    return () => {
      stop.abort();
      seen.disconnect();
      clearTimeout(hold);
      clearInterval(ticking);
      words.flat().forEach(({ el }) => {
        el.style.removeProperty("visibility");
        delete el.dataset.random;
      });
    };
  }, [titles]);

  return (
    <div ref={ref} className={styles.titles}>
      <div className={styles.stack} aria-hidden="true">
        {titles.map((lines, i) => (
          <div key={i} className={styles.title}>
            {lines.map((line, j) => (
              <div key={j}>
                {[...line].map((letter, k) => (
                  <span key={k} className={styles.letter}>
                    {letter}
                  </span>
                ))}
              </div>
            ))}
          </div>
        ))}
      </div>
      {titles.length > 1 && <button type="button" aria-label={label(titles[0])} />}
    </div>
  );
}
