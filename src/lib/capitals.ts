// Host Grotesk capitals at weight 800, A to Z, in 1/1000 em.
const CAPITALS = [
  674, 597, 705, 685, 539, 523, 733, 675, 234, 401, 630, 521, 855, 691, 760, 589, 789, 640, 607,
  587, 634, 710, 1012, 637, 642, 542,
];
/** In em at the display tracking, so the CSS can fit a line before any script runs. */
export const widthOf = (line: string) =>
  [...line.toUpperCase()].reduce(
    (sum, letter) =>
      sum + (letter === " " ? 307 : (CAPITALS[letter.charCodeAt(0) - 65] ?? 860)) / 1000 - 0.05,
    0
  );
