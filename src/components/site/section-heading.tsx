import type { CSSProperties } from "react";

export function Chip({ children }: { children: React.ReactNode }) {
  return (
    <span data-reveal="fade" className="chip">
      <svg className="star" viewBox="0 0 24 24" aria-hidden="true">
        <path
          d="M12 1v22M1 12h22M4.2 4.2l15.6 15.6M19.8 4.2 4.2 19.8"
          stroke="currentColor"
          strokeWidth="2.6"
        />
      </svg>
      {children}
    </span>
  );
}

const words = (text: string, from: number) =>
  text.split(" ").flatMap((word, i) => [
    <span key={i} className="word" style={{ "--i": from + i } as CSSProperties}>
      {word}
    </span>,
    " ",
  ]);

/** Two-tone heading: `title` in ink, then `muted` in grey, sharpening word by word. */
export function Heading({ title, muted }: { title: string; muted: string }) {
  return (
    <h2 data-reveal="words">
      {words(title, 0)}
      <em>{words(muted, title.split(" ").length)}</em>
    </h2>
  );
}

/** Chip in the left column, heading in the right one. */
export function SectionHeading({
  chip,
  ...heading
}: {
  chip: string;
  title: string;
  muted: string;
}) {
  return (
    <div className="head">
      <div>
        <Chip>{chip}</Chip>
      </div>
      <Heading {...heading} />
    </div>
  );
}
