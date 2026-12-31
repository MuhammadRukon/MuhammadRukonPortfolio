import type { Home } from "@payload-types";
import { socialLinks } from "./footer";
import { Menu } from "./menu";
import styles from "./nav.module.css";
import { ThemeToggle } from "./theme-toggle";

export function Nav({ home }: { home: Home }) {
  return (
    <div className={styles.bar}>
      <nav data-reveal="fade" className={`w ${styles.nav}`} aria-label="Main">
        <a href="#home" className={styles.brand}>
          Rukon
        </a>
        <a href="#work">Work</a>
        <a href="#about">About</a>
        <a href="#experience">Experience</a>
        <a href="#contact">Contact</a>
        <div className={styles.tools}>
          <ThemeToggle className={styles.mode} />
          <Menu links={socialLinks(home)} />
        </div>
      </nav>
    </div>
  );
}
