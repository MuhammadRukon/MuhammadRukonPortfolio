import type { CSSProperties } from "react";
import Image from "next/image";
import { preload } from "react-dom";
import type { Home, Media, Project } from "@payload-types";
import { Picture as LazyPicture } from "@/components/sections/work/picture";
import { Parallax } from "./parallax";
import { Portrait } from "./portrait";
import styles from "./hero.module.css";

const NAME = "Rukon";

type Picture = { url: string; width: number; height: number };

// Runs as the hero text is parsed: numbers the tagline's words by line, then starts the text
// once the font is in (1.5s at most), so it is never seen changing font,
// and the loader lifts.
const startText = `(function(){var h=document.currentScript.parentElement;function n(){var l=-1,t=-1;h.querySelectorAll("p span").forEach(function(w){if(w.offsetTop!==t){l++;t=w.offsetTop}w.style.setProperty("--i",l)});h.offsetHeight}n();Promise.race([document.fonts.ready,new Promise(function(r){setTimeout(r,1500)})]).then(function(){n();return window.__lifted}).then(function(){document.documentElement.classList.add("fonts")})})()`;

/** Through the image optimizer: same origin, so WebGL may read it. */
const optimized = (url: string) => `/_next/image?url=${encodeURIComponent(url)}&w=1200&q=90`;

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
      ? {
          cartoon: { ...uploaded.cartoon, url: optimized(uploaded.cartoon.url) },
          photo: { ...uploaded.photo, url: optimized(uploaded.photo.url) },
        }
      : approved;
  preload(photo.url, { as: "image" });
  const card = projects.find((p) => p.featured) ?? projects.find((p) => picture(p.image));
  const cardImage = picture(card?.image);

  return (
    <header id="home" className={styles.hero}>
      <div className={`w ${styles.inner}`}>
        {/* Lines, name, tagline and ghost word do not wait for the bundle; see the timeline in the CSS. */}
        <div className={styles.grid} aria-hidden="true">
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
          <p className={`${styles.intro} text-small font-semibold uppercase`}>
            {home.intro.split(/\s+/).flatMap((word, i) => [
              <span key={i} suppressHydrationWarning>
                {word}
              </span>,
              " ",
            ])}
          </p>
        )}
        <p className={`${styles.who} text-small font-semibold`}>Muhammad Sheikh</p>
        <h1 className={styles.name}>{NAME}</h1>
        <script dangerouslySetInnerHTML={{ __html: startText }} />
        <Parallax />

        {/* The portrait and both cards start together, once their pictures are decoded. */}
        <div data-reveal="hero" className={styles.stage}>
          <Portrait
            className={styles.me}
            cartoon={cartoon.url}
            photo={photo.url}
            width={cartoon.width}
            height={cartoon.height}
            fallback={{
              cartoon: approved.cartoon.url,
              photo: approved.photo.url,
              width: approved.cartoon.width,
              height: approved.cartoon.height,
            }}
          />
          {card && (
            <a className={styles.polar} href="#work">
              <span
                className={styles.pic}
                style={{ "--c": card.tileColor || "var(--o)" } as CSSProperties}
              >
                {cardImage ? (
                  // lazy, so a phone, where the polaroid is hidden, never fetches it
                  <LazyPicture
                    src={cardImage.url}
                    width={cardImage.width}
                    height={cardImage.height}
                    sizes="400px"
                    alt={`${card.title} home page`}
                  />
                ) : (
                  <span className={`${styles.figure} text-label`}>
                    {card.figure ? (
                      <>
                        <b>{card.figure}</b>
                        {card.figureLabel}
                      </>
                    ) : (
                      <strong className="text-subtitle uppercase">{card.title}</strong>
                    )}
                  </span>
                )}
              </span>
              <span className={`${styles.cap} text-label`}>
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
                data-cartoon=""
                src={cartoon.url}
                width={cartoon.width}
                height={cartoon.height}
                unoptimized
                priority // same file as the portrait
                alt=""
              />
            </span>
            <span className={styles.text}>
              <small className="text-label">Let’s talk</small>
              <span>
                <b className="text-small font-semibold">{NAME}</b>
                <small className="text-label">Software engineer</small>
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
      </div>
    </header>
  );
}
