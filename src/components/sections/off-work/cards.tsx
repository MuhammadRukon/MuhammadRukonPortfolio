"use client";

import { useRef, useState, type CSSProperties, type ReactNode } from "react";
import { flushSync } from "react-dom";
import styles from "./off-work.module.css";

type Card = { title: string; drawing: ReactNode; src: string };

/** The video cards and the player they open. No video is requested until a card is clicked. */
export function Cards({ cards }: { cards: Card[] }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const pressedOutside = useRef(false);
  const [playing, setPlaying] = useState<Card>();
  const [state, setState] = useState<"loading" | "ready" | "failed">("loading");

  const isOpen = () => dialog.current !== null && "open" in dialog.current.dataset;

  const open = (card: Card, button: HTMLButtonElement) => {
    clearTimeout(timer.current);
    opener.current = button;
    // Render now so that play() is still part of the click, which allows sound.
    flushSync(() => {
      setPlaying(card);
      setState("loading");
    });
    dialog.current!.showModal();
    void dialog.current!.offsetWidth; // commit the closed state so the entrance can transition
    dialog.current!.dataset.open = "";
    // Refused autoplay: show the controls so the visitor can start it.
    video.current!.play().catch(() => setState((now) => (now === "loading" ? "ready" : now)));
  };

  // Sound stops at once; the dialog closes when the exit transition ends.
  const dismiss = () => {
    if (!isOpen()) return;
    delete dialog.current!.dataset.open;
    video.current?.pause();
    timer.current = setTimeout(() => dialog.current?.close(), 600);
  };

  return (
    <>
      <ul className={styles.fun}>
        {cards.map((card, i) => (
          <li key={card.title} data-reveal="rise" style={{ "--i": i } as CSSProperties}>
            <button
              type="button"
              className={styles.card}
              aria-haspopup="dialog"
              onClick={(event) => open(card, event.currentTarget)}
            >
              <span className={styles.shot}>
                {card.drawing}
                <i className={styles.play} aria-hidden="true">
                  <svg viewBox="0 0 24 24">
                    <path fill="currentColor" d="M7 4v16l13-8z" />
                  </svg>
                </i>
              </span>
              <b className={`${styles.name} text-small font-medium`}>{card.title}</b>
              <span className="sr-only">, play video</span>
            </button>
          </li>
        ))}
      </ul>
      <dialog
        ref={dialog}
        className={styles.player}
        aria-labelledby="player-title"
        onCancel={(event) => {
          event.preventDefault();
          dismiss();
        }}
        onPointerDown={(event) => {
          pressedOutside.current = event.target === event.currentTarget;
        }}
        // a drag that starts on the video's timeline and ends outside is not a click outside
        onClick={(event) => {
          if (pressedOutside.current && event.target === event.currentTarget) dismiss();
        }}
        onTransitionEnd={(event) => {
          if (event.target === event.currentTarget && !isOpen()) event.currentTarget.close();
        }}
        // also reached when the browser closes on a second Escape without asking
        onClose={() => {
          clearTimeout(timer.current);
          delete dialog.current!.dataset.open;
          video.current?.pause();
          video.current?.removeAttribute("src");
          video.current?.load(); // drop the download
          setPlaying(undefined);
          opener.current?.focus(); // Safari does not focus a clicked button by itself
        }}
      >
        <header className={styles.header}>
          <b id="player-title" className="text-subtitle">{playing?.title}</b>
          <button type="button" onClick={dismiss} aria-label="Close video">
            <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true">
              <path d="m3 3 18 18M21 3 3 21" stroke="currentColor" strokeWidth="2" />
            </svg>
          </button>
        </header>
        <div className={styles.screen} data-state={state}>
          {playing && (
            <video
              key={playing.src}
              ref={video}
              src={playing.src}
              aria-label={playing.title}
              controls
              playsInline
              onLoadedData={() => setState("ready")}
              onError={() => {
                if (isOpen()) setState("failed");
              }}
            />
          )}
          {state === "failed" && (
            <p role="alert" className="text-lead">This video could not be played. Close it and try again.</p>
          )}
        </div>
      </dialog>
    </>
  );
}
