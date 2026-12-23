/**
 * One MaxCut QAOA layer that gets rougher as `level` goes from 0 (ideal simulation)
 * through 1 (noisy simulation) to 2 (real device). Illustrative, not measured.
 */
import { random, shade } from './sketch';

export const labels = ['Ideal simulation', 'Noisy simulation', 'Real IBM device'];
export const wires = [34, 95, 156];
export const links = [
  { x: 128, from: 0, to: 1 },
  { x: 178, from: 1, to: 2 },
  { x: 228, from: 0, to: 2 },
];

const mix = (level: number, [a, b, c]: number[]) =>
  level <= 1 ? a + (b - a) * level : b + (c - b) * (level - 1);
const f = (n: number) => Math.round(n * 10) / 10;

const POINTS = 26;
const offsets = Array.from({ length: 6 }, (_, k) => {
  const r = random(31 + k * 17);
  return Array.from({ length: POINTS + 1 }, () => r() * 2 - 1);
});
const tilts = (() => {
  const r = random(97);
  return Array.from({ length: 9 }, () => r() * 2 - 1);
})();
const smudges = [
  [148, 0, 30, 24],
  [92, 2, 30, 26],
  [258, 1, 28, 24],
  [96, 1, 26, 24],
  [196, 2, 40, 28],
  [246, 0, 34, 28],
  [330, 1, 32, 28],
  [326, 0, 26, 24],
  [322, 2, 34, 26],
].map(([x, wire, w, h], i) => ({
  d: shade(x, wires[wire] - h / 2, w, h, 5, i + 3),
  start: i < 3 ? 0.1 + i * 0.2 : 1 + (i - 3) * 0.13,
}));

/** `phase` shakes the lines while the slider moves; 0 is the resting position. */
function line(k: number, x1: number, y1: number, x2: number, y2: number, level: number, phase: number) {
  if (level === 0 && phase === 0) return `M${x1} ${y1}L${x2} ${y2}`;
  const amp = mix(level, [0, 3, 6.5]);
  const n = x1 === x2 ? Math.round(Math.abs(y2 - y1) / 14) : POINTS;
  let d = `M${x1} ${y1}`;
  let px = x1;
  let py = y1;
  for (let i = 1; i < n; i++) {
    const off = offsets[k][i] * amp * Math.cos(phase * (1 + (i % 3)));
    const x = x1 + ((x2 - x1) * i) / n + (x1 === x2 ? off : 0);
    const y = y1 + ((y2 - y1) * i) / n + (x1 === x2 ? 0 : off);
    // Curve through the midpoints, so the line never overshoots its offsets.
    d += `Q${f(px)} ${f(py)} ${f((px + x) / 2)} ${f((py + y) / 2)}`;
    px = x;
    py = y;
  }
  return `${d}Q${f(px)} ${f(py)} ${x2} ${y2}`;
}

export function circuitAt(level: number, phase = 0) {
  const tilt = mix(level, [0, 3, 9]);
  return {
    wires: wires.map((y, i) => line(i, 4, y, 436, y, level, phase)),
    links: links.map((l, i) => line(i + 3, l.x, wires[l.from], l.x, wires[l.to], level, phase)),
    gates: [62, 298, 386].flatMap((x, g) =>
      wires.map((y, i) => `translate(${x} ${y}) rotate(${f(tilts[g * 3 + i] * tilt)})`),
    ),
    smudges: smudges.map((s) => ({
      d: s.d,
      drawn: Math.min(1, Math.max(0, (level - s.start) / 0.35)),
    })),
  };
}
