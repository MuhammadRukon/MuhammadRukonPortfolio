"use client";

import { useRef, type CSSProperties } from "react";
import { useLayer } from "./layer";
import styles from "./menu.module.css";

export const sections = [
  ["#home", "Home"],
  ["#about", "About"],
  ["#work", "Work"],
  ["#experience", "Experience"],
  ["#contact", "Contact"],
];

const order = (i: number) => ({ "--i": i }) as CSSProperties;

export function Menu({
  open,
  links,
  onChoose,
}: {
  open: boolean;
  links: { href: string; label: string }[];
  /** Called with the section a link leads to. Contact is opened by the header instead. */
  onChoose: (section: HTMLElement) => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useLayer(ref, open);

  return (
    <dialog ref={ref} className={styles.menu} aria-label="Menu" tabIndex={-1}>
      <div className={styles.scroll}>
        <div className={`w ${styles.columns}`}>
          <nav aria-label="Menu" className={styles.big}>
            {sections.map(([href, label], i) => (
              <div key={href} className={styles.item} style={order(i)}>
                <a
                  href={href}
                  className="text-h2 uppercase"
                  onClick={() => {
                    const section = document.getElementById(href.slice(1));
                    if (!section) return;
                    section.tabIndex = -1; // so that it can take the focus
                    onChoose(section);
                  }}
                >
                  {label}
                </a>
              </div>
            ))}
          </nav>
          <div className={`${styles.item} ${styles.side} text-small font-medium`} style={order(sections.length)}>
            <small>Based in</small>
            <p>Dhaka, Bangladesh</p>
            {links.length > 0 && (
              <>
                <small>Find me on</small>
                <ul>
                  {links.map((link) => (
                    <li key={link.href}>
                      <a href={link.href}>{link.label}</a>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
        </div>
      </div>
    </dialog>
  );
}
