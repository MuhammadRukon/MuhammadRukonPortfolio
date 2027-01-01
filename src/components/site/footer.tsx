import type { CSSProperties } from "react";
import type { Home } from "@payload-types";
import { Liquid } from "./liquid";
import styles from "./footer.module.css";

const names: Record<string, string> = {
  "github.com": "GitHub",
  "linkedin.com": "LinkedIn",
  "leetcode.com": "LeetCode",
};

/** Web profiles only: no email, phone or WhatsApp link may reach the page. */
export function socialLinks(home: Home) {
  return (home.socials ?? []).flatMap(({ link }) => {
    if (!/^https?:\/\//i.test(link)) return [];
    try {
      const host = new URL(link).hostname.replace(/^www\./, "");
      if (host === "wa.me" || host.endsWith("whatsapp.com")) return [];
      return [{ href: link, label: names[host] ?? host }];
    } catch {
      return [];
    }
  });
}

const pages = [
  ["#home", "Home"],
  ["#about", "About"],
  ["#work", "Work"],
  ["#experience", "Experience"],
  ["#contact", "Contact"],
];

const order = (i: number) => ({ "--i": i }) as CSSProperties;

export function Footer({ home }: { home: Home }) {
  const links = socialLinks(home);

  return (
    <footer className={styles.footer}>
      <div className={`w ${styles.inner}`}>
        {/* the hero's lines, so the page closes the way it opened */}
        <div className={styles.grid} aria-hidden="true">
          {/* the mask clips anything past the grid's edge */}
          {["0", "33.3%", "66.6%", "calc(100% - 1px)"].map((left) => (
            <i key={left} style={{ left }} />
          ))}
        </div>
        <div className={styles.foot}>
          <div className={styles.call}>
            <p data-reveal="lines" className="text-h2 uppercase">Have a role or a project in mind?</p>
            <div data-reveal="fade" style={order(2)}>
              <a href="#contact" className={`go ${styles.talk}`}>
                Let’s talk
                <b>
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      d="M5 19 19 5M8 5h11v11"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.4"
                    />
                  </svg>
                </b>
              </a>
            </div>
          </div>
          <div className={styles.lists}>
            <nav aria-label="Pages" data-reveal="fade" style={order(3)}>
              <small>Pages</small>
              <ul className="text-small font-medium">
                {pages.map(([href, label]) => (
                  <li key={href}>
                    <a href={href}>{label}</a>
                  </li>
                ))}
              </ul>
            </nav>
            {links.length > 0 && (
              <nav aria-label="Profiles" data-reveal="fade" style={order(4)}>
                <small>Profiles</small>
                <ul className="text-small font-medium">
                  {links.map((link) => (
                    <li key={link.href}>
                      <a href={link.href}>{link.label}</a>
                    </li>
                  ))}
                </ul>
              </nav>
            )}
          </div>
        </div>
        <div className={styles.word} data-pool="" aria-hidden="true">
          <i data-reveal="rule" />
          <u />
          <u />
          <Liquid>Rukon</Liquid>
        </div>
      </div>
      <p className={`${styles.last} text-small`}>
        Designed and built by Muhammad Sheikh Rukon, {new Date().getFullYear()}
      </p>
    </footer>
  );
}
