import type { Home } from "@payload-types";
import { Chip, Heading } from "@/components/site/section-heading";
import styles from "./contact.module.css";

/** Placeholder: a later package builds the form. */
export function Contact({ home }: { home: Home }) {
  const hasResume = typeof home.resume === "object" && Boolean(home.resume?.url);

  return (
    <section id="contact" className="sec">
      <div className="w">
        <Chip>Contact</Chip>
        <div className={styles.title}>
          <Heading title="Let’s build" muted="it together" />
        </div>
        <p data-reveal="lines" className={styles.text}>
          Have a role or a project in mind? Tell me about it here, or find me on LinkedIn.
        </p>
        {hasResume && (
          <div data-reveal="fade">
            {/* same-origin route, so the browser honours the download */}
            <a className="go" href="/api/resume" download>
              Download resume
              <b>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M5 19 19 5M8 5h11v11" fill="none" stroke="currentColor" strokeWidth="2.4" />
                </svg>
              </b>
            </a>
          </div>
        )}
      </div>
    </section>
  );
}
