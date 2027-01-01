"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

/**
 * The pinned section. Its CSS lays every project out flat; this bends the pieces (`data-bend`) once
 * onto the inside of a cylinder, then page scroll only turns that cylinder (`data-ring`).
 */
export function Wall({
  className,
  count,
  children,
}: {
  className: string;
  count: number;
  children: ReactNode;
}) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = ref.current!;
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    const view = section.querySelector<HTMLElement>("[data-view]")!;
    const ring = section.querySelector<HTMLElement>("[data-ring]")!;
    const last = count - 1;
    const items = [...ring.children].map((el) => {
      const li = el as HTMLElement;
      return {
        li,
        link: li.firstElementChild as HTMLElement,
        name: li.querySelector<HTMLElement>("[data-name]")!,
        pic: li.querySelector<HTMLElement>("[data-pic]")!,
        // angle of each piece from the middle of its project, and half the angle it covers
        pieces: [...li.querySelectorAll<HTMLElement>("[data-bend]")].map((piece) => ({
          piece,
          angle: 0,
          half: 0,
          seen: true,
        })),
      };
    });

    let radius = 1;
    let step = 1; // angle between two projects
    let edge = 1; // angle at which the wall leaves the screen
    let travel = 1;
    let height = 1;
    let position = 0; // in projects: 0 is the first one in the middle
    let active = false;
    let frame = 0;
    let before = 0;

    const target = () => {
      const top = section.getBoundingClientRect().top;
      // moving already while the section slides in and out, so it arrives and leaves turning
      if (top > 0) return (-top / height) * 0.5;
      if (-top > travel) return last + ((-top - travel) / height) * 0.5;
      return (-top / travel) * last;
    };

    const render = () => {
      ring.style.transform = `translateZ(${radius}px) rotateY(${position * step}rad)`;
      items.forEach(({ li, pieces }, i) => {
        const away = i - position;
        // once wanted, a picture stays
        if (Math.abs(away) < 1.4) li.dataset.near = "";
        const light = clamp(1.25 - Math.abs(away) * 2, 0, 1).toFixed(2);
        if (li.style.getPropertyValue("--light") !== light) li.style.setProperty("--light", light);
        for (const part of pieces) {
          const seen = Math.abs(away * step + part.angle) - part.half < edge;
          if (seen !== part.seen) part.piece.toggleAttribute("data-away", !seen);
          part.seen = seen;
        }
      });
      if (!("ready" in view.dataset) && section.getBoundingClientRect().top < height * 0.85)
        view.dataset.ready = "";
    };

    const tick = (now: number) => {
      const goal = target();
      position += (goal - position) * (1 - Math.exp(-Math.max(0, now - before) / 150));
      before = now;
      const settled = Math.abs(goal - position) < 0.0004;
      if (settled) position = goal;
      render();
      frame = settled ? 0 : requestAnimationFrame(tick);
    };
    const wake = () => {
      if (!active || frame || calm.matches) return;
      before = performance.now();
      frame = requestAnimationFrame(tick);
    };
    const sleep = () => {
      cancelAnimationFrame(frame);
      frame = 0;
    };

    const measure = () => {
      if (calm.matches) {
        ring.style.transform = ""; // the plain list lies flat
        return sleep();
      }
      const width = view.clientWidth;
      height = view.clientHeight;
      travel = Math.max(1, section.offsetHeight - height);
      radius = parseFloat(getComputedStyle(view).perspective) * 0.78;
      step = items[0].li.offsetWidth / radius;
      edge = Math.asin(Math.min(1, width / 2 / radius)) + 0.05;
      // flat cards cut the curve: the name stands behind their nearest-to-the-wall edges
      const behind = Math.hypot(radius, items[0].pic.offsetWidth / 2) * 1.008 + 6;
      const placed = items.map(({ link, name, pieces }) =>
        pieces.map(({ piece }) => {
          const letter = name.contains(piece);
          const x =
            piece.offsetLeft +
            (letter ? name.offsetLeft : 0) +
            (piece.offsetWidth - link.offsetWidth) / 2;
          return { x, angle: x / radius, half: piece.offsetWidth / 2 / radius, letter };
        })
      );
      items.forEach(({ li, pieces }, i) => {
        li.style.setProperty("--turn", `${-i * step}rad`);
        pieces.forEach((part, n) => {
          const { x, angle, half, letter } = placed[i][n];
          Object.assign(part, { angle, half });
          part.piece.style.setProperty(
            "--bend",
            `translateX(${-x}px) rotateY(${-angle}rad) translateZ(${-(letter ? behind : radius)}px)`
          );
        });
      });
      if (!frame) position = target();
      render();
    };

    // a name changes size when the font arrives
    const sizes = new ResizeObserver(measure);
    sizes.observe(view);
    items.forEach(({ name }) => sizes.observe(name));

    const io = new IntersectionObserver(
      ([entry]) => {
        active = entry.isIntersecting;
        sleep();
        if (!active || calm.matches) return;
        // start where the page is, never sweep there from the last place seen
        position = target();
        render();
      },
      { rootMargin: "50%" }
    );
    io.observe(section);

    // Tab to a card: scroll to where that card is in the middle
    const focus = (event: FocusEvent) => {
      const i = items.findIndex(({ link }) => link === event.target);
      if (i < 0 || calm.matches || !items[i].link.matches(":focus-visible")) return;
      const card = items[i].pieces.find(({ piece }) => piece === items[i].pic)!;
      const place = clamp(i + card.angle / step, 0, last) / Math.max(1, last);
      scrollTo({
        top: section.getBoundingClientRect().top + scrollY + place * travel,
        behavior: "instant",
      });
    };

    section.addEventListener("focusin", focus);
    window.addEventListener("scroll", wake, { passive: true });
    calm.addEventListener("change", measure);
    return () => {
      sleep();
      sizes.disconnect();
      io.disconnect();
      section.removeEventListener("focusin", focus);
      window.removeEventListener("scroll", wake);
      calm.removeEventListener("change", measure);
    };
  }, [count]);

  return (
    <section
      ref={ref}
      id="work"
      className={className}
      style={{ "--travels": count - 1 } as CSSProperties}
    >
      {children}
    </section>
  );
}
