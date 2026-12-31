import type { CSSProperties } from "react";
import type { Home, Skill } from "@payload-types";
import { CountUp } from "@/components/site/count-up";
import { Chip, Heading } from "@/components/site/section-heading";
import { SkillType } from "@/enums";
import styles from "./about.module.css";

const groups = [
  [SkillType.Language, "Languages"],
  [SkillType.Frontend, "Frontend"],
  [SkillType.Backend, "Backend"],
  [SkillType.Others, "Testing and tools"],
] as const;

const order = (i: number) => ({ "--i": i }) as CSSProperties;

export function About({ home, skills }: { home: Home; skills: Skill[] }) {
  // Oldest first, so the list reads in the order the skills were added.
  const sorted = [...skills].sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  const rows = groups
    .map(([type, label]) => ({
      label,
      names: sorted.filter((skill) => skill.type === type).map((skill) => skill.name),
    }))
    .filter((row) => row.names.length);
  const stats = home.stats?.filter((stat) => typeof stat.number === "number") ?? [];

  return (
    <section id="about" className="sec">
      <div className={`w ${styles.about}`}>
        <div className={styles.intro}>
          <Chip>About me</Chip>
          <div className={styles.title}>
            <Heading title="My impact on" muted="real products" />
          </div>
        </div>
        {home.about && (
          <p data-reveal="lines" className={styles.text}>
            {home.about}
          </p>
        )}
        {rows.length > 0 && (
          <dl className={styles.skills}>
            {rows.map((row, i) => (
              <div key={row.label} className={styles.row}>
                <dt>
                  <span data-reveal="rule" className={styles.line} style={order(i)} aria-hidden="true" />
                  {i === rows.length - 1 && (
                    <span
                      data-reveal="rule"
                      className={`${styles.line} ${styles.end}`}
                      style={order(i + 1)}
                      aria-hidden="true"
                    />
                  )}
                  <span data-reveal="fade" className={styles.cell} style={order(i)}>
                    {row.label}
                  </span>
                </dt>
                <dd>
                  <span data-reveal="fade" className={styles.cell} style={order(i)}>
                    {row.names.join(", ")}
                  </span>
                </dd>
              </div>
            ))}
          </dl>
        )}
        {stats.length > 0 && (
          <div className={styles.stats}>
            {stats.map((stat, i) => (
              <div key={stat.id} data-reveal="rise" className={styles.stat} style={order(i)}>
                <strong>
                  <CountUp value={stat.number!} suffix={stat.suffix ?? ""} />
                </strong>
                <p>
                  {stat.label && <b>{stat.label}</b>}
                  {stat.note}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
