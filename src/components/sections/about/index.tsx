import type { CSSProperties } from "react";
import type { Home, Skill } from "@payload-types";
import { CountUp } from "@/components/site/count-up";
import { Glow, Liquid } from "@/components/site/liquid";
import { Chip, Heading } from "@/components/site/section-heading";
import { SkillType } from "@/enums";
import styles from "./about.module.css";

const groups = [
  [SkillType.Language, "Languages"],
  [SkillType.Frontend, "Frontend"],
  [SkillType.Backend, "Backend"],
  [SkillType.Others, "Testing and tools"],
] as const;

const LINE = 32; // letters that fit on a phone's line at the size the stylesheet sets

/** Short lines, each narrower than the column, so that every one has room to drift in. */
function linesOf(names: string[]) {
  const lines: string[][] = [];
  let room = 0;
  for (const name of names) {
    if (name.length > room) {
      lines.push([]);
      room = LINE;
    }
    lines.at(-1)!.push(name);
    room -= name.length + 2;
  }
  return lines;
}

const order = (i: number) => ({ "--i": i }) as CSSProperties;

export function About({ home, skills }: { home: Home; skills: Skill[] }) {
  // Oldest first, so the list reads in the order the skills were added.
  const sorted = [...skills].sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  const rows = groups
    .map(([type, label]) => ({
      label,
      lines: linesOf(
        sorted.filter((skill) => skill.type === type).map((skill) => skill.name)
      ),
    }))
    .filter((row) => row.lines.length);
  const stats = (home.stats ?? []).flatMap(({ number, suffix, ...words }) =>
    typeof number === "number" ? [{ ...words, number, suffix: suffix ?? "" }] : []
  );
  const lengths = stats.map(({ number, suffix }) => `${number}${suffix}`.length);

  return (
    <section id="about" className={`sec ${styles.about}`}>
      <div className={`w ${styles.top}`}>
        <div>
          <Chip>About me</Chip>
          <div className={styles.title}>
            <Heading title="My impact on" muted="real products" />
          </div>
        </div>
        {home.about && (
          <p data-reveal="lines" className="text-lead">
            {home.about}
          </p>
        )}
      </div>
      {stats.length > 0 && (
        <div className={styles.stage}>
          <Glow />
          <div
            className={`w ${styles.stats}`}
            style={
              { "--columns": Math.min(3, Math.max(1, stats.length - 1)) } as CSSProperties
            }
          >
            {stats.map((stat, i) => {
              // a share is filled to that share, anything else to the brim
              const level = stat.suffix.startsWith("%")
                ? Math.min(1, stat.number / 100)
                : 1;
              // the ones that share a row share a size
              const length = i ? Math.max(...lengths.slice(1)) : lengths[0];
              return (
                <div key={stat.id} className={styles.stat} data-pool="">
                  <span data-reveal="rule" className={styles.line} aria-hidden="true" />
                  <u className={styles.cross} aria-hidden="true" />
                  <strong style={{ "--length": length } as CSSProperties}>
                    <Liquid level={level}>
                      <CountUp value={stat.number} suffix={stat.suffix} />
                    </Liquid>
                  </strong>
                  <p data-reveal="lines" style={order(i + 2)}>
                    {stat.label && <b className="text-subtitle">{stat.label}</b>}
                    {stat.note}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      )}
      {rows.length > 0 && (
        <dl className={`w ${styles.skills}`}>
          {rows.map((row) => (
            <div key={row.label} className={styles.row}>
              <dt>
                <span data-reveal="rule" className={styles.line} aria-hidden="true" />
                <span data-reveal="fade" className={`${styles.label} text-small font-medium`}>
                  {row.label}
                </span>
              </dt>
              <dd data-reveal="lines">
                {row.lines.map((names, n) => (
                  <span key={n} className={`${styles.names} text-skill`}>
                    {names.map((name) => (
                      <span key={name}>
                        {name}
                        <span className="sr-only">, </span>
                      </span>
                    ))}
                  </span>
                ))}
              </dd>
            </div>
          ))}
        </dl>
      )}
    </section>
  );
}
