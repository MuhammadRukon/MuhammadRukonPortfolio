"use client";

import { useEffect } from "react";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Mounted once. Marks every [data-reveal] element with data-shown the first time it is seen. */
export function Reveal() {
  useEffect(() => {
    let io: IntersectionObserver | undefined;
    let mo: MutationObserver | undefined;
    let stopped = false;

    const show = async (el: Element) => {
      io?.unobserve(el);
      // Never let a picture pop in after its entrance has started.
      const images = el.matches("img") ? [el as HTMLImageElement] : [...el.querySelectorAll("img")];
      if (images.length) {
        await Promise.race([Promise.allSettled(images.map((img) => img.decode())), wait(3000)]);
      }
      el.setAttribute("data-shown", "");
    };

    const scan = (root: Element) => {
      const found = [...root.querySelectorAll("[data-reveal]:not([data-shown])")];
      if (root.matches("[data-reveal]:not([data-shown])")) found.push(root);
      found.forEach((el) => io?.observe(el));
    };

    // Waiting for fonts keeps a late font swap hidden.
    Promise.race([document.fonts.ready, wait(1500)]).then(() => {
      if (stopped) return;
      io = new IntersectionObserver(
        (entries) => {
          // Tells the inline script in the layout not to drop the hidden states.
          (window as Window & { __reveal?: boolean }).__reveal = true;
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
