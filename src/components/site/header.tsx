"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { ContactPanel } from "@/components/sections/contact/panel";
import { EXIT } from "./layer";
import { Menu, sections } from "./menu";
import styles from "./header.module.css";

type Layer = "menu" | "contact" | null;

const CONTACT = "#contact";

/** Stepping back to an address like #about would otherwise scroll to the top of that section. */
const stay = () => {
  const top = window.scrollY;
  requestAnimationFrame(() => window.scrollTo({ top, behavior: "instant" }));
};

/** Wordmark and two buttons, on screen at every scroll position and above both layers. */
export function Header({
  links,
  contact,
}: {
  links: { href: string; label: string }[];
  contact: ReactNode;
}) {
  const [layer, setLayer] = useState<Layer>(null);
  const current = useRef<Layer>(null);
  const talk = useRef<HTMLAnchorElement>(null);
  const opener = useRef<HTMLElement>(null); // gets the focus back
  const unlock = useRef<ReturnType<typeof setTimeout>>(undefined);

  const show = useCallback((next: Layer, from?: HTMLElement | null) => {
    if (next === current.current) return;
    const root = document.documentElement;
    const page = document.getElementById("page")!;
    if (next) {
      // a link inside the menu is gone by then, so the header's button stands in for it
      opener.current = from && !from.closest("dialog") ? from : talk.current;
      if (!root.hasAttribute("data-locked")) {
        root.style.setProperty("--bar", `${window.innerWidth - root.clientWidth}px`);
      }
    }
    // The scrollbar returns once the layer is gone; earlier it would push the layer aside.
    clearTimeout(unlock.current);
    if (next) root.setAttribute("data-locked", "");
    else unlock.current = setTimeout(() => root.removeAttribute("data-locked"), EXIT);
    page.inert = next !== null;
    current.current = next;
    setLayer(next);
    if (!next) opener.current?.focus({ preventScroll: true });
  }, []);

  const close = useCallback(() => {
    const wasContact = current.current === "contact";
    show(null);
    if (!wasContact || location.hash !== CONTACT) return;
    // Opened by a click: step back over the entry it added. A direct visit has none to go back to.
    if (history.state?.contact) {
      window.addEventListener("popstate", stay, { once: true });
      history.back();
    } else history.replaceState(history.state, "", location.pathname + location.search);
  }, [show]);

  useEffect(() => {
    // The address says whether the panel is open, so back, forward and shared links all work.
    const sync = () => {
      if (location.hash === CONTACT) return show("contact");
      if (current.current !== "contact") return;
      stay();
      show(null);
    };
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button) return;
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      const link = (event.target as Element).closest<HTMLAnchorElement>(
        `a[href="${CONTACT}"]`
      );
      if (!link) return;
      event.preventDefault();
      if (current.current === "contact") return close();
      if (location.hash !== CONTACT) history.pushState({ contact: true }, "", CONTACT);
      show("contact", link);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !event.isComposing && current.current) close();
    };
    sync();
    window.addEventListener("popstate", sync);
    window.addEventListener("hashchange", sync);
    document.addEventListener("click", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("popstate", sync);
      window.removeEventListener("hashchange", sync);
      document.removeEventListener("click", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [show, close]);

  return (
    <>
      <div className={styles.bar} data-layer={layer ?? undefined}>
        <div className={styles.veil} aria-hidden="true" />
        <div className={styles.row}>
          <a href="#home" className={styles.brand} onClick={() => show(null)}>
            <span>Muhammad</span> <b>Rukon</b>
          </a>
          <nav className={`${styles.plain} text-small font-medium`} aria-label="Main">
            {sections.map(([href, label]) => (
              <a key={href} href={href}>
                {label}
              </a>
            ))}
          </nav>
          <div className={styles.tools}>
            <a
              ref={talk}
              href={CONTACT}
              className={`${styles.talk} text-small font-semibold`}
              aria-haspopup="dialog"
              aria-expanded={layer === "contact"}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M3 4h18v13H11l-5 4v-4H3z" />
                <path d="M8 10.5h.01M12 10.5h.01M16 10.5h.01" />
              </svg>
              Let’s talk
            </a>
            <button
              type="button"
              className={styles.burger}
              aria-label={layer ? "Close" : "Open menu"}
              aria-haspopup={layer ? undefined : "dialog"}
              onClick={(event) => (layer ? close() : show("menu", event.currentTarget))}
            >
              <i />
              <i />
            </button>
          </div>
        </div>
      </div>
      <Menu
        open={layer === "menu"}
        links={links}
        onChoose={(section) => {
          opener.current = section;
          close();
        }}
      />
      <ContactPanel open={layer === "contact"} from={talk} onClose={close}>
        {contact}
      </ContactPanel>
    </>
  );
}
