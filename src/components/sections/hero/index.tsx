import type { CSSProperties } from "react";
import Image from "next/image";
import type { Home, Media, Project } from "@payload-types";
import { LoadOrder } from "./load-order";
import { Portrait } from "./portrait";
import styles from "./hero.module.css";

const NAME = "Rukon";

type Picture = { url: string; width: number; height: number };

const picture = (media?: string | null | Media): Picture | null =>
  media && typeof media === "object" && media.url && media.width && media.height
    ? { url: media.url, width: media.width, height: media.height }
    : null;

const approved = {
  cartoon: { url: "/portrait/toon.webp", width: 1153, height: 1300 },
  photo: { url: "/portrait/me.webp", width: 1153, height: 1300 },
};

export function Hero({ home, projects }: { home: Home; projects: Project[] }) {
  const uploaded = { cartoon: picture(home.portraitCartoon), photo: picture(home.portraitPhoto) };
  // Used only as a pair: one new face over one old face would not line up.
  const { cartoon, photo } =
    uploaded.cartoon && uploaded.photo
      ? { cartoon: uploaded.cartoon, photo: uploaded.photo }
      : approved;
  const card = projects.find((p) => p.featured) ?? projects.find((p) => picture(p.image));
  const cardImage = picture(card?.image);

  return (
    <header id="home" className={styles.hero}>
      <div className={`w ${styles.inner}`}>
        {/* Starts the lines, name, tagline and ghost word; see the timeline in the CSS. */}
        <div data-reveal="hero" className={styles.grid} aria-hidden="true">
          {["0", "33.3%", "66.6%", "100%"].map((left) => (
            <i key={left} className={styles.v} style={{ left }} />
          ))}
          {["72px", "22%", "60%"].map((top) => (
            <i key={top} className={styles.h} style={{ top }} />
          ))}
          {["22%", "60%"].flatMap((top) =>
            ["0", "100%"].map((left) => <u key={top + left} style={{ left, top }} />)
          )}
        </div>
        <div className={styles.ghost} aria-hidden="true">
          {NAME}
        </div>
        <div className={styles.fade} />
        {home.intro && (
          <p className={styles.intro}>
            {home.intro.split(/\s+/).flatMap((word, i) => [<span key={i}>{word}</span>, " "])}
          </p>
        )}
        <p className={styles.who}>Muhammad Sheikh</p>
        <h1 className={styles.name}>{NAME}</h1>

        {/* Starts the portrait and both cards together, once their pictures are decoded. */}
        <div data-reveal="hero" className={styles.stage}>
          <Portrait
            className={styles.me}
            cartoon={cartoon.url}
            photo={photo.url}
            width={cartoon.width}
            height={cartoon.height}
          />
          {card && (
            <a className={styles.polar} href="#work">
              <span
                className={styles.pic}
                style={{ "--c": card.tileColor || "var(--o)" } as CSSProperties}
              >
                {cardImage ? (
                  <Image
                    src={cardImage.url}
                    width={cardImage.width}
                    height={cardImage.height}
                    sizes="400px"
                    priority
                    alt={`${card.title} home page`}
                  />
                ) : (
                  <span className={styles.figure}>
                    <b>{card.figure}</b>
                    {card.figureLabel}
                  </span>
                )}
              </span>
              <span className={styles.cap}>
                <svg className="star" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    d="M12 1v22M1 12h22M4.2 4.2l15.6 15.6M19.8 4.2 4.2 19.8"
                    stroke="currentColor"
                    strokeWidth="2.6"
                  />
                </svg>
                {card.title}
              </span>
            </a>
          )}
          <a className={styles.talk} href="#contact">
            <span className={styles.mini}>
              <Image
                src={cartoon.url}
                width={cartoon.width}
                height={cartoon.height}
                unoptimized
                priority // same file as the portrait
                alt=""
              />
            </span>
            <span className={styles.text}>
              <small>Let’s talk</small>
              <span>
                <b>{NAME}</b>
                <small>Software engineer</small>
              </span>
            </span>
            <b className={styles.arrow}>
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
        <LoadOrder />
      </div>
    </header>
  );
}
