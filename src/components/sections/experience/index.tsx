import type { CSSProperties } from "react";
import type { Education, Experience as Job } from "@payload-types";
import { SectionHeading } from "@/components/site/section-heading";
import styles from "./experience.module.css";

const order = (i: number) => ({ "--i": i }) as CSSProperties;

const filled = (list: { point?: string | null }[] | null | undefined) =>
  (list ?? []).flatMap(({ point }) => (point?.trim() ? [point] : []));

export function Experience({
  experiences,
  educations,
}: {
  experiences: Job[];
  educations: Education[];
}) {
  if (!experiences.length && !educations.length) return null;

  return (
    <section id="experience" className="sec band">
      <div className="w">
        <SectionHeading chip="Experience" title="Career" muted="journey" />
        {experiences.map((job, i) => {
          const highlights = filled(job.highlights);
          const points = highlights.length
            ? highlights
            : filled(job.responsibilities).slice(0, 3);
          return (
            <div key={job.id}>
              <div data-reveal="rule" className={styles.rule} style={order(i)} />
              <div data-reveal="rise" style={order(i)}>
                <article className={styles.job}>
                  <p className={styles.date}>{job.duration}</p>
                  <div>
                    <h3>{job.company || job.title}</h3>
                    <p className={styles.place}>{job.location}</p>
                  </div>
                  <ul>
                    {points.map((point, n) => (
                      <li key={n}>{point}</li>
                    ))}
                  </ul>
                </article>
              </div>
            </div>
          );
        })}
        {educations.length > 0 && (
          <>
            <div data-reveal="rule" className={styles.rule} />
            <div data-reveal="fade" className={styles.schools}>
              {educations.map((item) => (
                <p key={item.id} className={styles.edu}>
                  <b>{item.title}</b>
                  {item.school && <span>{item.school}</span>}
                  {item.years && <span>{item.years}</span>}
                </p>
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
