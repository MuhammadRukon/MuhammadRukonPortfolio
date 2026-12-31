import type { CSSProperties } from "react";
import type { Project } from "@payload-types";
import { SectionHeading } from "@/components/site/section-heading";
import { Badge } from "./badge";
import { Picture } from "./picture";
import styles from "./work.module.css";

// The concept's seven placements. A slot's `sizes` describes the picture, which is wider than its tile.
const slots = [
  { px: 745, vw: 55 },
  { px: 487, vw: 37 },
  { px: 848, vw: 62 }, // wide
  { px: 487, vw: 37 },
  { px: 745, vw: 55 },
  { px: 745, vw: 55 },
  { px: 487, vw: 37 },
];
const WIDE = 2;

/** Projects past the seventh repeat from the wide card; a card left without its partner is wide too. */
function slotFor(i: number, total: number) {
  const slot = i < WIDE ? i : WIDE + ((i - WIDE) % 5);
  return i === total - 1 && [0, 3, 5].includes(slot) ? WIDE : slot;
}

/** Black or white, whichever reads better on a `#rrggbb` tile. */
function textOn(color: string) {
  const hex = /^#([\da-f]{2})([\da-f]{2})([\da-f]{2})$/i.exec(color);
  if (!hex) return "#000";
  const [r, g, b] = hex.slice(1).map((part) => (parseInt(part, 16) / 255) ** 2.2);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.18 ? "#000" : "#fff";
}

export function Work({ projects }: { projects: Project[] }) {
  if (!projects.length) return null;

  return (
    <section id="work" className="sec" style={{ paddingTop: 0 }}>
      <div className="w">
        <SectionHeading chip="Projects" title="Selected" muted="work" />
        <ul className={styles.works}>
          {projects.map((project, i) => {
            const slot = slotFor(i, projects.length);
            const image = typeof project.image === "object" ? project.image : null;
            const tile = project.tileColor?.trim() || "#e3c7a6";
            return (
              <li
                key={project.id}
                className={styles[`p${slot}`]}
                data-reveal="grow-scroll"
              >
                <a className={styles.card} href={project.link} data-card="">
                  <span
                    className={styles.pic}
                    style={{ background: tile, color: textOn(tile) } as CSSProperties}
                  >
                    {image?.url ? (
                      <Picture
                        src={image.url}
                        alt={image.alt || `${project.title} home page`}
                        width={image.width || 1280}
                        height={image.height || 800}
                        sizes={`(max-width: 700px) 105vw, (min-width: 1410px) ${slots[slot].px}px, ${slots[slot].vw}vw`}
                      />
                    ) : project.figure ? (
                      <span className={styles.num}>
                        <b>{project.figure}</b>
                        {project.figureLabel}
                      </span>
                    ) : (
                      <span className={styles.num}>
                        <strong>{project.title}</strong>
                      </span>
                    )}
                  </span>
                  <span className={styles.cap}>
                    <svg className="star" viewBox="0 0 24 24" aria-hidden="true">
                      <path
                        d="M12 1v22M1 12h22M4.2 4.2l15.6 15.6M19.8 4.2 4.2 19.8"
                        stroke="currentColor"
                        strokeWidth="2.6"
                      />
                    </svg>
                    {project.title}
                    {project.category && <span>{project.category}</span>}
                  </span>
                  {project.blurb && <span className={styles.blurb}>{project.blurb}</span>}
                </a>
              </li>
            );
          })}
        </ul>
      </div>
      <Badge />
    </section>
  );
}
