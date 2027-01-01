import styles from "./loader.module.css";

// "RUKON" in Host Grotesk 800, as outlines: nothing to wait for and no font swap. Cut out of a
// ground-coloured plate, so the coffee behind only has to move, which needs no main thread.
const PLATE =
  "M0 -760H3155V60H0ZM47 0V-700H344Q429 -700 485 -671Q540 -643 568 -593Q595 -544 595 -482Q595 -434 574 -393Q553 -353 518 -324Q556 -298 577 -257Q597 -216 599 -163L607 0H470L459 -163Q457 -198 446 -220Q434 -243 410 -254Q386 -265 345 -265H187V0ZM187 -378H335Q397 -378 425 -406Q453 -434 453 -482Q453 -531 425 -558Q397 -586 335 -586H187ZM904 12Q826 12 763 -19Q700 -50 663 -113Q625 -176 625 -271V-700H765V-270Q765 -194 803 -155Q840 -117 907 -117Q974 -117 1012 -155Q1049 -194 1049 -270V-700H1189V-271Q1189 -176 1151 -113Q1112 -50 1047 -19Q982 12 904 12ZM1221 0V-700H1361V-427L1611 -700H1783L1526 -423L1791 0H1620L1426 -315L1361 -245V0ZM2134 12Q2030 12 1951 -34Q1871 -80 1827 -161Q1782 -243 1782 -350Q1782 -457 1826 -538Q1871 -620 1950 -666Q2030 -712 2134 -712Q2239 -712 2318 -666Q2397 -620 2442 -538Q2486 -457 2486 -350Q2486 -243 2442 -161Q2397 -80 2318 -34Q2239 12 2134 12ZM2135 -114Q2199 -114 2246 -142Q2292 -171 2318 -224Q2344 -277 2344 -350Q2344 -423 2318 -476Q2292 -529 2246 -558Q2199 -586 2135 -586Q2071 -586 2024 -558Q1977 -529 1951 -476Q1925 -423 1925 -350Q1925 -277 1951 -224Q1977 -171 2024 -142Q2071 -114 2135 -114ZM2511 0V-700H2651L2968 -225V-700H3108V0H2968L2651 -473V0Z";

/**
 * Covers the first visit of a session while the page gets ready behind it. Shown only by the
 * `loading` and `lifting` classes of the script in the layout; reveal.tsx says when it may lift.
 */
export function Loader() {
  return (
    <div className={styles.loader} aria-hidden="true">
      <div className={styles.word}>
        <div className={styles.pool}>
          <div className={styles.coffee} data-fill="">
            <svg viewBox="0 0 200 10" preserveAspectRatio="none">
              <path d="M0 5Q12.5 0 25 5T50 5T75 5T100 5T125 5T150 5T175 5T200 5V11H0Z" />
            </svg>
          </div>
        </div>
        <svg viewBox="0 -760 3155 820">
          <path fillRule="evenodd" d={PLATE} />
        </svg>
      </div>
      <svg className={styles.edge} viewBox="0 0 100 100" preserveAspectRatio="none">
        <path d="M0 0H100V46C92 78 84 98 73 88S58 34 46 46S31 100 19 92S5 52 0 62Z" />
        <path d="M0 0H100V34C92 66 84 84 73 74S58 20 46 32S31 84 19 76S5 38 0 48Z" />
      </svg>
    </div>
  );
}
