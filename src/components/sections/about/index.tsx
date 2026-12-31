import type { CSSProperties } from "react";
import type { Home, Skill } from "@payload-types";
import { CountUp } from "@/components/site/count-up";
import { Chip, Heading } from "@/components/site/section-heading";
import styles from "./about.module.css";

/** Placeholder: a later package lays out the figures and skills. */
export function About({ home }: { home: Home; skills: Skill[] }) {
  return (
    <section id="about" className="sec">
      <div className="w">
        <Chip>About me</Chip>
        <div className={styles.title}>
          <Heading title="My impact on" muted="real products" />
        </div>
        {home.about && (
          <p data-reveal="lines" className={styles.text}>
            {home.about}
          </p>
        )}
        <div className={styles.stats}>
          {home.stats?.map((stat, i) =>
            typeof stat.number === "number" ? (
              <div key={stat.id} data-reveal="rise" style={{ "--i": i } as CSSProperties}>
                <div className={styles.stat}>
                  <strong>
                    <CountUp value={stat.number} suffix={stat.suffix ?? ""} />
                  </strong>
                  <p>{stat.label}</p>
                </div>
              </div>
            ) : null
          )}
        </div>
      </div>
    </section>
  );
}
