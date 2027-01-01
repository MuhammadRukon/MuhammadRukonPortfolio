import { Fragment, type CSSProperties } from "react";
import type { Project } from "@payload-types";
import { SectionHeading } from "@/components/site/section-heading";
import { Picture } from "./picture";
import { Wall } from "./wall";
import styles from "./work.module.css";

/** Black or white, whichever reads better on a `#rrggbb` tile. */
function textOn(color: string) {
  const hex = /^#([\da-f]{2})([\da-f]{2})([\da-f]{2})$/i.exec(color);
  if (!hex) return "#000";
  const [r, g, b] = hex.slice(1).map((part) => (parseInt(part, 16) / 255) ** 2.2);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.18 ? "#000" : "#fff";
}

/** A name too long for one huge line breaks where its two lines are closest in length. */
function linesOf(title: string) {
  const words = title.trim().split(/\s+/);
  if (title.length < 10 || words.length < 2) return [words.join(" ")];
  const splits = words.slice(1).map((_, i) => [
    words.slice(0, i + 1).join(" "),
    words.slice(i + 1).join(" "),
  ]);
  const longest = (lines: string[]) => Math.max(...lines.map((line) => line.length));
  return splits.reduce((best, split) => (longest(split) < longest(best) ? split : best));
}

/** What a card shows. The floor shows it a second time, upside down, with an empty `alt`. */
function Face({ project, alt }: { project: Project; alt: string }) {
  const image = typeof project.image === "object" ? project.image : null;
  const tile = project.tileColor?.trim() || "#e3c7a6";
  return (
    <span className={styles.face} style={{ background: tile, color: textOn(tile) }}>
      {image?.url ? (
        <Picture
          src={image.url}
          alt={alt}
          width={image.width || 1280}
          height={image.height || 800}
          sizes="(max-width: 1000px) 90vw, 44vw"
        />
      ) : (
        <span className={styles.figure}>
          <b data-word={project.figure ? undefined : ""}>{project.figure || project.title}</b>
          {project.figure && project.figureLabel}
        </span>
      )}
    </span>
  );
}

export function Work({ projects }: { projects: Project[] }) {
  if (!projects.length) return null;

  return (
    <Wall className={styles.section} count={projects.length}>
      <div className={styles.stage}>
        <div className={`w ${styles.heading}`}>
          <SectionHeading chip="Projects" title="Selected" muted="work" />
        </div>
        <div className={styles.view} data-view="">
          <ul className={styles.ring} data-ring="">
            {projects.map((project, i) => {
              const lines = linesOf(project.title);
              const size = {
                "--chars": Math.max(...lines.map((line) => line.length)),
                "--lines": lines.length,
              } as CSSProperties;
              const image = typeof project.image === "object" ? project.image : null;
              return (
                <li key={project.id} className={styles.item}>
                  <a className={styles.card} href={project.link} style={size}>
                    <span className="sr-only">{project.title}</span>
                    {/* one span per letter: each stands on the curved wall by itself */}
                    <span className={`${styles.name} text-title`} data-name="" aria-hidden="true">
                      {lines.map((line, l) => (
                        <Fragment key={l}>
                          {l > 0 && (
                            <>
                              {" "}
                              <br />
                            </>
                          )}
                          {Array.from(line, (letter, n) =>
                            letter === " " ? " " : (
                              <i key={n} data-bend="">
                                {letter}
                              </i>
                            )
                          )}
                        </Fragment>
                      ))}
                    </span>
                    <span className={`${styles.meta} text-small font-medium`} data-bend="">
                      <b aria-hidden="true">({String(i + 1).padStart(2, "0")})</b>{" "}
                      {project.category}
                    </span>
                    {project.blurb && (
                      <span className={styles.blurb} data-bend="">
                        {project.blurb}
                      </span>
                    )}
                    <span className={styles.pic} data-bend="" data-pic="">
                      <Face
                        project={project}
                        alt={image?.alt || `${project.title} home page`}
                      />
                    </span>
                    <span className={styles.mirror} data-bend="" aria-hidden="true">
                      <Face project={project} alt="" />
                    </span>
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </Wall>
  );
}
