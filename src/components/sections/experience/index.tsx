import type { CSSProperties } from "react";
import type { Education, Experience as Job } from "@payload-types";
import { SectionHeading } from "@/components/site/section-heading";
import { Stack } from "./stack";
import styles from "./experience.module.css";

const filled = (list: { point?: string | null }[] | null | undefined) =>
  (list ?? []).flatMap(({ point }) => (point?.trim() ? [point] : []));

/** "Dec 2025 - Present" is set as a huge start and a small end, whatever its dash and spaces. */
function split(period: string) {
  const [start, end] = period.trim().split(/\s*[-–—]\s*(.*)/);
  return { start, end };
}

export function Experience({
  experiences,
  educations,
}: {
  experiences: Job[];
  educations: Education[];
}) {
  if (!experiences.length && !educations.length) return null;

  const cards = [
    ...experiences.map((job) => {
      const highlights = filled(job.highlights);
      return {
        id: job.id,
        period: job.duration,
        title: job.company || job.title,
        place: job.location,
        points: highlights.length ? highlights : filled(job.responsibilities).slice(0, 3),
      };
    }),
    ...educations.map((item) => ({
      id: item.id,
      period: item.years,
      title: item.title,
      place: item.school,
      points: [],
    })),
  ];

  return (
    <section id="experience" className="sec band">
      <div className="w">
        <SectionHeading chip="Experience" title="Career" muted="journey" />
        <Stack className={styles.stack}>
          {cards.map(({ id, period, title, place, points }, i) => {
            const { start, end } = split(period ?? "");
            return (
              <li key={id} className={styles.slot} style={{ "--i": i } as CSSProperties}>
                <article className={styles.card}>
                  <div data-body="" className={styles.body}>
                    {start && (
                      <p
                        className={`${styles.date} text-subtitle`}
                        style={{ "--length": Math.max(8, start.length) } as CSSProperties}
                      >
                        <b data-reveal="lines">{start}</b>{" "}
                        {end && (
                          <span data-reveal="lines" style={{ "--i": 2 } as CSSProperties}>
                            – {end}
                          </span>
                        )}
                      </p>
                    )}
                    <div className={styles.rule} aria-hidden="true">
                      <i data-reveal="rule" style={{ "--i": 1 } as CSSProperties} />
                      <u />
                      <u />
                    </div>
                    <div
                      className={styles.what}
                      data-long={points.length ? undefined : ""}
                    >
                      <div>
                        <h3 className="text-title">{title}</h3>
                        {place && <p className={`${styles.place} text-small`}>{place}</p>}
                      </div>
                      {points.length > 0 && (
                        <ul>
                          {points.map((point, n) => (
                            <li key={n}>{point}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </div>
                </article>
              </li>
            );
          })}
        </Stack>
      </div>
    </section>
  );
}
