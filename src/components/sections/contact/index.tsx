import type { CSSProperties } from "react";
import type { Home } from "@payload-types";
import { socialLinks } from "@/components/site/footer";
import { ContactForm } from "./form";
import styles from "./contact.module.css";

const order = (i: number) => ({ "--i": i }) as CSSProperties;

// same-origin route, so the browser honours the download
const RESUME = "/api/resume";
const hasResume = (home: Home) =>
  typeof home.resume === "object" && Boolean(home.resume?.url);

/** What the contact panel holds. `--i` is the order in which the parts arrive. */
export function Contact({ home }: { home: Home }) {
  const links = socialLinks(home);

  return (
    <div className={styles.content}>
      <h2 id="contact-title">
        <span className={styles.item} style={order(0)}>
          Let’s build
        </span>{" "}
        <span className={styles.item} style={order(1)}>
          it together
        </span>
      </h2>
      <p className={`${styles.item} ${styles.text} text-lead`} style={order(2)}>
        Have a role or a project in mind? Tell me about it.
      </p>
      <ContactForm linkedIn={links.find((link) => link.label === "LinkedIn")?.href} />
      <div className={`${styles.item} ${styles.more}`} style={order(7)}>
        {hasResume(home) && (
          <a className="go" href={RESUME} download>
            Download resume
            <b>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path
                  d="M12 3v13M6 11l6 6 6-6M4 21h16"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.4"
                />
              </svg>
            </b>
          </a>
        )}
        {links.length > 0 && (
          <ul aria-label="Profiles" className="text-small font-medium">
            {links.map((link) => (
              <li key={link.href}>
                <a href={link.href}>{link.label}</a>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

/** The panel needs JavaScript. Without it, every link to #contact lands here instead. */
export function ContactFallback({ home }: { home: Home }) {
  const linkedIn = socialLinks(home).find((link) => link.label === "LinkedIn")?.href;

  return (
    <noscript>
      <section id="contact" className="sec">
        <div className="w">
          <h2>
            Let’s build <em>it together</em>
          </h2>
          <p className={`${styles.fallback} text-lead`}>
            Have a role or a project in mind? Tell me about it on{" "}
            {linkedIn ? <a href={linkedIn}>LinkedIn</a> : "LinkedIn"}.
            {hasResume(home) && (
              <>
                {" "}
                You can also{" "}
                <a href={RESUME} download>
                  download my resume
                </a>
                .
              </>
            )}
          </p>
        </div>
      </section>
    </noscript>
  );
}
