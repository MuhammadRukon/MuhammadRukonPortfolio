import type { Project } from "@payload-types";
import { SectionHeading } from "@/components/site/section-heading";
import styles from "./work.module.css";

/** Placeholder: a later package builds the work cards. */
export function Work({ projects }: { projects: Project[] }) {
  return (
    <section id="work" className="sec" style={{ paddingTop: 0 }}>
      <div className="w">
        <SectionHeading chip="Projects" title="Selected" muted="work" />
        <ul className={styles.list}>
          {projects.map((project) => (
            <li key={project.id} data-reveal="grow-scroll">
              <div className={styles.card}>{project.title}</div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
