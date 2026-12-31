import type { Education, Experience as Job } from "@payload-types";
import { SectionHeading } from "@/components/site/section-heading";
import styles from "./experience.module.css";

/** Placeholder: a later package builds the timeline and the education line. */
export function Experience({ experiences }: { experiences: Job[]; educations: Education[] }) {
  return (
    <section id="experience" className="sec band">
      <div className="w">
        <SectionHeading chip="Experience" title="Career" muted="journey" />
        {experiences.map((job) => (
          <div key={job.id}>
            <div data-reveal="rule" className={styles.rule} />
            <p data-reveal="rise" className={styles.row}>
              {job.company || job.title}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
