/** Build-time helpers for hand-drawn SVG paths. Seeded, so every build draws the same lines. */

type Point = [number, number];

export function random(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

const f = (n: number) => Math.round(n * 10) / 10;

/** A straight stroke that wanders by up to `amp` between its fixed ends. */
export function stroke([x1, y1]: Point, [x2, y2]: Point, amp: number, seed: number, step = 16) {
  if (amp === 0) return `M${f(x1)} ${f(y1)}L${f(x2)} ${f(y2)}`;
  const r = random(seed);
  const length = Math.hypot(x2 - x1, y2 - y1);
  const n = Math.max(2, Math.round(length / step));
  const nx = -(y2 - y1) / length;
  const ny = (x2 - x1) / length;
  const pts: Point[] = [];
  for (let i = 0; i <= n; i++) {
    const off = i === 0 || i === n ? 0 : (r() * 2 - 1) * amp;
    pts.push([x1 + ((x2 - x1) * i) / n + nx * off, y1 + ((y2 - y1) * i) / n + ny * off]);
  }
  let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
  for (let i = 1; i < n; i++) {
    const [ax, ay] = pts[i];
    const [bx, by] = pts[i + 1];
    d += `Q${f(ax)} ${f(ay)} ${f((ax + bx) / 2)} ${f((ay + by) / 2)}`;
  }
  return `${d}L${f(x2)} ${f(y2)}`;
}

/** Back-and-forth diagonal pencil shading inside a rectangle. */
export function shade(x: number, y: number, w: number, h: number, gap: number, seed: number) {
  const r = random(seed);
  const j = () => (r() - 0.5) * gap * 0.7;
  const pts: string[] = [];
  let flip = false;
  for (let t = gap; t < w + h; t += gap) {
    const a: Point = [x + Math.min(t, w), y + Math.max(0, t - w)];
    const b: Point = [x + Math.max(0, t - h), y + Math.min(t, h)];
    for (const [px, py] of flip ? [b, a] : [a, b]) pts.push(`${f(px + j())} ${f(py + j())}`);
    flip = !flip;
  }
  return `M${pts.join('L')}`;
}

/** The same shading inside a circle. */
export function shadeCircle(cx: number, cy: number, radius: number, gap: number, seed: number) {
  const r = random(seed);
  const j = () => (r() - 0.5) * gap * 0.6;
  const c = Math.SQRT1_2;
  const pts: string[] = [];
  let sign = 1;
  for (let d = -radius + gap / 2; d < radius; d += gap) {
    const half = Math.sqrt(radius * radius - d * d) * sign;
    for (const k of [half, -half]) pts.push(`${f(cx + d * c + k * c + j())} ${f(cy + d * c - k * c + j())}`);
    sign = -sign;
  }
  return `M${pts.join('L')}`;
}
