import type { CSSProperties } from "react";
import type { Home } from "@payload-types";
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

const order = (i: number) => ({ "--i": i }) as CSSProperties;

export function Footer({ home }: { home: Home }) {
  const links = socialLinks(home);

  return (
    <footer className={styles.footer}>
      <div className={`w ${styles.foot}`}>
        {/* bottom aligned as one block, so the two lists share a top line */}
        <div className={styles.lists}>
          <nav aria-label="Pages" data-reveal="fade">
            <small>Pages</small>
            <ul>
              <li>
                <a href="#home">Home</a>
              </li>
              <li>
                <a href="#about">About</a>
              </li>
              <li>
                <a href="#work">Work</a>
              </li>
              <li>
                <a href="#experience">Experience</a>
              </li>
              <li>
                <a href="#contact">Contact</a>
              </li>
            </ul>
          </nav>
          {links.length > 0 && (
            <nav aria-label="Profiles" data-reveal="fade" style={order(1)}>
              <small>Profiles</small>
              <ul>
                {links.map((link) => (
                  <li key={link.href}>
                    <a href={link.href}>{link.label}</a>
                  </li>
                ))}
              </ul>
            </nav>
          )}
        </div>
        <strong aria-hidden="true" data-reveal="fade" style={order(2)}>
          Rukon
        </strong>
      </div>
      <div data-reveal="fade" style={order(3)}>
        <p className={styles.last}>Designed and built by Muhammad Sheikh Rukon, 2026</p>
      </div>
    </footer>
  );
}
