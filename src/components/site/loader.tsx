import styles from "./loader.module.css";

// The name waits for its font, so it is never seen in another; without it the grid stands alone.
const startName = `document.fonts.load(getComputedStyle(document.querySelector("[data-last]")).font).then(function(){document.documentElement.classList.add("named")},function(){})`;

/** The hero's own grid, in the same places (see its index.tsx and stylesheet). */
const Grid = () => (
  <div className={styles.hero}>
    {["72px", "22%", "60%"].map((top, i) => (
      <i key={top} className={styles.h} style={{ top, "--i": i } as React.CSSProperties} />
    ))}
    <div className={`w ${styles.box}`}>
      {["0", "33.3%", "66.6%", "100%"].map((left, i) => (
        <i key={left} className={styles.v} style={{ left, "--i": i } as React.CSSProperties} />
      ))}
      {["22%", "60%"].flatMap((top) =>
        ["0", "100%"].map((left) => <u key={top + left} style={{ left, top }} />)
      )}
    </div>
  </div>
);

/**
 * Covers the first visit of a session while the page gets ready behind it: the hero's grid draws
 * itself, the name rises on it, then the grid's columns lift. Shown only by the `loading`, `out`
 * and `lifting` classes of the script in the layout; reveal.tsx says when it may lift.
 */
export function Loader() {
  return (
    <div className={styles.loader} aria-hidden="true">
      {[0, 1, 2].map((i) => (
        <div key={i} className={styles.panel}>
          <div className={styles.still}>
            <Grid />
          </div>
        </div>
      ))}
      <div className={styles.hero}>
        <i className={styles.glint} />
        <div className={`w ${styles.box}`}>
          <div className={styles.name}>
            {[..."RUKON"].map((letter, i) => (
              <span
                key={letter}
                data-last={letter === "N" ? "" : undefined}
                style={{ "--i": i } as React.CSSProperties}
              >
                {letter}
              </span>
            ))}
          </div>
        </div>
      </div>
      <script dangerouslySetInnerHTML={{ __html: startName }} />
    </div>
  );
}
