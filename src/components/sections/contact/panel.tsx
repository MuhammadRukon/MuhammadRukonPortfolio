"use client";

import { useEffect, useRef, type ReactNode, type RefObject } from "react";
import { EXIT, useLayer } from "@/components/site/layer";
import { pour } from "./pour";
import styles from "./contact.module.css";

const OPENING = 1150;
const CLOSING = EXIT - 50;

/** Pours out of the "Let's talk" button: first the button's own accent, then the coffee brown. */
export function ContactPanel({
  open,
  from,
  onClose,
  children,
}: {
  open: boolean;
  from: RefObject<HTMLElement | null>;
  onClose: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const crema = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const progress = useRef(0); // kept between runs, so a change of mind turns round where it is
  const pressedOutside = useRef(false);

  useLayer(ref, open);

  useEffect(() => {
    const layers = [crema.current!, panel.current!];
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      progress.current = open ? 1 : 0;
      layers.forEach((el) => (el.style.clipPath = ""));
      return; // the dialog fades as a whole
    }
    if (!open && !progress.current) return;

    let raf = 0;
    let last = performance.now();
    const draw = (now: number) => {
      const step = (now - last) / (open ? OPENING : -CLOSING);
      last = now;
      progress.current = Math.min(1, Math.max(0, progress.current + step));
      const p = progress.current;
      if (open && p === 1) {
        layers.forEach((el) => (el.style.clipPath = "")); // the stylesheet's straight edge
        return;
      }
      const button = from.current!.getBoundingClientRect();
      layers.forEach((el, i) => {
        // the crema runs ahead of the coffee
        const k = i ? Math.max(0, (p - 0.12) / 0.88) : Math.min(1, p / 0.88);
        const box = el.getBoundingClientRect();
        const origin = {
          x: button.left + button.width / 2 - box.left,
          y: button.top + button.height / 2,
        };
        const edge = parseFloat(getComputedStyle(el).getPropertyValue("--spill")) || 0;
        el.style.clipPath = pour(k, now / 1000, origin, edge, box.height);
      });
      if (open || p) raf = requestAnimationFrame(draw);
    };
    draw(last);
    return () => cancelAnimationFrame(raf);
  }, [open, from]);

  return (
    <dialog
      ref={ref}
      className={styles.layer}
      aria-labelledby="contact-title"
      tabIndex={-1}
      onPointerDown={(event) => {
        pressedOutside.current = event.target === event.currentTarget;
      }}
      // selecting text in a field and letting go outside is not a click outside
      onClick={(event) => {
        if (pressedOutside.current && event.target === event.currentTarget) onClose();
      }}
    >
      <div ref={crema} className={styles.crema} aria-hidden="true" />
      <div ref={panel} className={styles.panel}>
        <div className={styles.scroll}>{children}</div>
      </div>
    </dialog>
  );
}
