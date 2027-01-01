const POINTS = 200;

const smooth = (x: number) => {
  const k = Math.min(1, Math.max(0, x));
  return k * k * (3 - 2 * k);
};

/**
 * Outline of liquid that has poured `p` (0 to 1) of the way out of a button at `from`, as a CSS
 * `path()`. It spreads in uneven lobes that run furthest downwards and comes to rest against a
 * vertical line at `edge`, which ripples less and less until it is straight at 1.
 */
export function pour(
  p: number,
  seconds: number,
  from: { x: number; y: number },
  edge: number,
  height: number
) {
  // at 1 even the shallowest lobe has passed the far corner
  const reach = Math.hypot(from.x - edge, height) * 2.1 * p ** 1.7;
  const calm = 1 - smooth((p - 0.55) / 0.45);
  const soft = 1 + 90 * calm;

  const points = Array.from({ length: POINTS }, (_, i) => {
    const a = (i / POINTS) * Math.PI * 2;
    const lobes =
      0.15 * Math.sin(a * 4 + 0.6 + seconds * 0.7) +
      0.12 * Math.sin(a * 7 - 1.1 - seconds * 1.1) +
      0.06 * Math.sin(a * 12 + 2.4 + seconds * 1.6);
    const r =
      reach *
      (0.72 + 0.18 * Math.sin(a) + lobes * smooth(p * 2.2) * (0.35 + 0.65 * calm));
    const y = from.y + r * Math.sin(a);
    const wall =
      edge +
      calm *
        (26 * Math.sin(y / 95 + seconds * 2.4) + 12 * Math.sin(y / 41 - seconds * 3.1));
    // a soft maximum: the liquid flattens against the line instead of being cut off by it
    const past = (from.x + r * Math.cos(a) - wall) / soft;
    const x = wall + soft * (past > 30 ? past : Math.log1p(Math.exp(past)));
    return [x, y] as const;
  });

  // smooth curve through the middle of each pair of points
  const at = (i: number) => points[i % POINTS];
  const half = (i: number) => {
    const [a, b] = [at(i), at(i + 1)];
    return `${((a[0] + b[0]) / 2).toFixed(1)} ${((a[1] + b[1]) / 2).toFixed(1)}`;
  };
  let path = `M${half(0)}`;
  for (let i = 1; i <= POINTS; i++) {
    path += `Q${at(i)[0].toFixed(1)} ${at(i)[1].toFixed(1)} ${half(i)}`;
  }
  return `path("${path}Z")`;
}
