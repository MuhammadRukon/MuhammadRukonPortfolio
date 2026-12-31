"use client";

import { useRef, type CSSProperties } from "react";
import styles from "./menu.module.css";

const sections = [
  ["#home", "Home"],
  ["#about", "About"],
  ["#work", "Work"],
  ["#experience", "Experience"],
  ["#contact", "Contact"],
];

const order = (i: number) => ({ "--i": i }) as CSSProperties;

export function Menu({ links }: { links: { href: string; label: string }[] }) {
  const ref = useRef<HTMLDialogElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const open = () => {
    const dialog = ref.current!;
    clearTimeout(timer.current);
    dialog.showModal();
    void dialog.offsetWidth; // commit the closed state so the entrance can transition from it
    dialog.dataset.open = "";
  };

  // The reverse animation runs first; the dialog closes when the panel has gone.
  const close = () => {
    const dialog = ref.current!;
    if (!("open" in dialog.dataset)) return;
    delete dialog.dataset.open;
    timer.current = setTimeout(() => dialog.close(), 900);
  };

  const finish = () => {
    clearTimeout(timer.current);
    ref.current!.close();
  };

  return (
    <>
      <button type="button" className={styles.burger} onClick={open} aria-label="Open menu">
        <i />
        <i />
      </button>
      <dialog
        ref={ref}
        className={styles.menu}
        aria-label="Menu"
        onCancel={(event) => {
          event.preventDefault();
          close();
        }}
        // the browser may close on a second Escape without asking
        onClose={() => {
          clearTimeout(timer.current);
          delete ref.current!.dataset.open;
        }}
        onTransitionEnd={(event) => {
          const dialog = ref.current!;
          if (event.target === dialog && !("open" in dialog.dataset) && dialog.open) finish();
        }}
      >
        <div className="w">
          <header className={styles.header}>
            <b>Rukon</b>
            <button type="button" className={styles.x} onClick={close} aria-label="Close menu">
              <i />
              <i />
            </button>
          </header>
          <div className={styles.columns}>
            <nav aria-label="Menu" className={styles.big}>
              {sections.map(([href, label], i) => (
                <div key={href} className={styles.item} style={order(i)}>
                  <a href={href} onClick={close}>
                    {label}
                  </a>
                </div>
              ))}
            </nav>
            <div className={`${styles.item} ${styles.side}`} style={order(sections.length)}>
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
    </>
  );
}
