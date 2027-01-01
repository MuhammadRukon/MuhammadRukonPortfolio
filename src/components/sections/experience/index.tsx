import type { CSSProperties } from "react";
import type { Education, Experience as Job } from "@payload-types";
import { SectionHeading } from "@/components/site/section-heading";
import { widthOf } from "@/lib/capitals";
import { Timeline } from "./timeline";
import styles from "./experience.module.css";

const filled = (list: { point?: string | null }[] | null | undefined) =>
  (list ?? []).flatMap(({ point }) => (point?.trim() ? [point] : []));

/** "Dhaka, Bangladesh (Onsite)": what is in the brackets goes on a quieter second line. */
function Place({ text }: { text: string }) {
  const [, place, detail] = /^(.+?)\s*\((.+)\)$/.exec(text.trim()) ?? [, text];
  return (
    <>
      {place}
      {detail && <small>{detail}</small>}
    </>
  );
}

/** Key facts are written **like this**; asterisks without a partner stay as they are. */
const withFacts = (point: string) =>
  point
    .split(/\*\*([^*]+)\*\*/)
    .map((text, i) =>
      i % 2 ? (
        // a short one stays on one line
        <strong key={i} data-short={text.length < 24 ? "" : undefined}>
          {text}
        </strong>
      ) : (
        text
      )
    );

export function Experience({
  experiences,
  educations,
}: {
  experiences: Job[];
  educations: Education[];
}) {
  const entries = [
    ...experiences.map((job) => {
      const highlights = filled(job.highlights);
      return {
        id: job.id,
        period: job.duration,
        title: job.company || job.title,
        place: job.location,
        points: highlights.length ? highlights : filled(job.responsibilities).slice(0, 3),
        school: null,
      };
    }),
    ...educations.map((item) => ({
      id: item.id,
      period: item.years ?? "",
      title: item.title,
      place: null,
      points: [],
      school: item.school,
    })),
  ].map((entry) => ({
    ...entry,
    period: entry.period.trim().replace(/\s*[-–—]\s*/, " – "),
    year: /\d{4}/.exec(entry.period)?.[0],
  }));
  if (!entries.length) return null;

  const firstYear = entries.find(({ year }) => year)?.year;
  const names = experiences.map((job) => widthOf(job.company || job.title));
  const first = (i: number) => (i ? undefined : "");

  return (
    <section id="experience" className={`sec band ${styles.section}`}>
      <div className={`w ${styles.frame}`}>
        <div className={styles.heading}>
          <SectionHeading chip="Experience" title="Career" muted="journey" />
        </div>
        <Timeline
          className={styles.timeline}
          style={{ "--widest": Math.max(1, ...names).toFixed(2) } as CSSProperties}
        >
          <i className={styles.rule} data-reveal="rule" aria-hidden="true" />
          <i className={styles.rule} data-reveal="rule" aria-hidden="true" />
          <div className={styles.line} aria-hidden="true">
            <i data-fill="" />
          </div>

          {/* what the entries say themselves, for the eye only */}
          <div className={styles.side} aria-hidden="true">
            <div data-reveal="fade" className={styles.now}>
              <div className={`${styles.swap} ${styles.period}`}>
                {entries.map(({ id, period }, i) => (
                  <p key={id} data-step={i} data-active={first(i)}>
                    {period}
                  </p>
                ))}
              </div>
              {firstYear && (
                <div className={styles.year}>
                  {[...firstYear].map((digit, i) => (
                    <span key={i} data-digit="" style={{ "--n": digit } as CSSProperties} />
                  ))}
                </div>
              )}
              <div className={`${styles.swap} ${styles.where}`}>
                {entries.map(({ id, place }, i) => (
                  <p key={id} data-step={i} data-active={first(i)}>
                    {place && <Place text={place} />}
                  </p>
                ))}
              </div>
            </div>
          </div>

          <ol className={styles.list}>
            {entries.map(({ id, period, year, title, place, points, school }, i) => (
              <li
                key={id}
                className={styles.entry}
                data-entry=""
                data-step={i}
                data-year={year}
                data-active={first(i)}
                data-degree={i < experiences.length ? undefined : ""}
              >
                <b className={styles.dot} data-dot="" data-reveal="fade" aria-hidden="true" />
                <div data-reveal="fade">
                  <h3>{title}</h3>
                  <p className={styles.when}>
                    <span>{period}</span>
                    {place && (
                      <span>
                        <Place text={place} />
                      </span>
                    )}
                  </p>
                  {points.length > 0 && (
                    <ul className={styles.points}>
                      {points.map((point, n) => (
                        <li key={n}>{withFacts(point)}</li>
                      ))}
                    </ul>
                  )}
                  {school && <p className={styles.points}>{school}</p>}
                </div>
              </li>
            ))}
          </ol>
        </Timeline>
      </div>
    </section>
  );
}
