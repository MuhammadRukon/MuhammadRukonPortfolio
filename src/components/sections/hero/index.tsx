import type { Home, Project } from "@payload-types";
import styles from "./hero.module.css";

/** Placeholder: package 2b builds the real hero. */
export function Hero({ home }: { home: Home; projects: Project[] }) {
  return (
    <header id="home" className={styles.hero}>
      <div className={`w ${styles.inner}`}>
        {home.intro && (
          <p data-reveal="lines" className={styles.intro}>
            {home.intro}
          </p>
        )}
        <h1 data-reveal="lines" className={styles.name}>
          Rukon
        </h1>
      </div>
    </header>
  );
}
