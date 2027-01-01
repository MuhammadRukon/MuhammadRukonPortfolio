"use client";

import { useEffect } from "react";

declare global {
  interface Window {
    /** Set by the inline script in the layout, which also uses them without this bundle. */
    __reveal?: boolean;
    __lift: () => void;
    /** Resolves as the loader's name leaves; `loading` goes a moment later. */
    __lifted: Promise<void>;
  }
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const nextFrame = () => new Promise<number>((resolve) => requestAnimationFrame(resolve));

/** The loader hides the page: the time for work that would stall it. */
export const covered = () => document.documentElement.classList.contains("loading");

const lifted = async () => {
  await window.__lifted;
  while (covered()) await nextFrame();
};

/** Resolves once the loader is out of the way, for what would otherwise play out behind it. */
export const uncovered = async () => {
  if (!covered()) return;
  await lifted();
  await wait(250); // its columns are all but gone
};

/** Its rendered pictures are decoded and whatever it set as `ready` is done, or 3s have passed. */
const loaded = (el: Element) => {
  const images = el.matches("img") ? [el as HTMLImageElement] : [...el.querySelectorAll("img")];
  const pending: unknown[] = images
    .filter((img) => img.getClientRects().length)
    .map((img) => img.decode());
  pending.push((el as Element & { ready?: Promise<unknown> }).ready);
  return Promise.race([Promise.allSettled(pending), wait(3000)]);
};

/** The loader's name has risen, which is also the least time it shows. Not awaited without its font. */
const risen = () =>
  document.documentElement.classList.contains("named")
    ? document.querySelector("[data-last]")?.getAnimations()[0]?.finished
    : undefined;

/** What the loader hides: pictures, the portrait's WebGL, and hydration until frames flow again. */
const ready = async () => {
  const hero = document.querySelector('[data-reveal="hero"]');
  await Promise.allSettled([hero && loaded(hero), risen()]);
  let last = await nextFrame();
  for (let smooth = 0; smooth < 3 && covered(); ) {
    const now = await nextFrame();
    smooth = now - last < 50 ? smooth + 1 : 0;
    last = now;
  }
  await Promise.allSettled([risen()]); // its font may have come meanwhile; the cap cancels it
};

/** Mounted once. Marks every [data-reveal] element with data-shown the first time it is seen. */
export function Reveal() {
  useEffect(() => {
    let io: IntersectionObserver | undefined;
    let mo: MutationObserver | undefined;
    let stopped = false;

    const show = async (el: Element) => {
      io?.unobserve(el);
      // Never let a picture pop in after its entrance has started. Unrendered ones do not count.
      await loaded(el);
      // The hero pictures enter 1.05s after its text began, however long they took.
      if (el.getAttribute("data-reveal") === "hero") {
        const text = el.closest("header")?.querySelector("h1")?.getAnimations()[0];
        const left = text ? Math.max(0, 1050 - Number(text.currentTime)) : 0;
        (el as HTMLElement).style.setProperty("--wait", `${left}ms`);
      }
      el.setAttribute("data-shown", "");
    };

    const scan = (root: Element) => {
      const found = [...root.querySelectorAll("[data-reveal]:not([data-shown])")];
      if (root.matches("[data-reveal]:not([data-shown])")) found.push(root);
      found.forEach((el) => io?.observe(el));
    };

    // Waiting for fonts keeps a late font swap hidden.
    Promise.race([document.fonts.ready, wait(1500)]).then(async () => {
      if (stopped) return;
      // Tells the inline script in the layout not to drop the hidden states.
      window.__reveal = true;
      if (covered()) {
        await Promise.race([ready(), window.__lifted]);
        if (stopped) return;
        window.__lift();
        await lifted();
        await nextFrame(); // the lift itself is work enough for one frame
        if (stopped) return;
      }
      io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            const { boundingClientRect: box, intersectionRect: seen } = entry;
            const visible =
              entry.isIntersecting && (entry.intersectionRatio >= 0.15 || seen.height > 80);
            const above = box.height + box.width > 0 && box.bottom <= 0;
            if (visible || above) show(entry.target);
          });
        },
        { threshold: [0, 0.15] }
      );
      scan(document.body);
      mo = new MutationObserver((records) =>
        records.forEach((record) =>
          record.addedNodes.forEach((node) => node instanceof Element && scan(node))
        )
      );
      mo.observe(document.body, { childList: true, subtree: true });
    });

    return () => {
      stopped = true;
      io?.disconnect();
      mo?.disconnect();
    };
  }, []);

  return null;
}
