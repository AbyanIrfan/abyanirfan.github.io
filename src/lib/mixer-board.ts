/** Where the seven dots sit, and the pencil lines between them. Shared by the server and the browser. */
import type { Pair } from './mixer-judge';
import { stroke } from './sketch';

export const WIDTH = 360;
export const HEIGHT = 380;

/** Placed so that no line between two dots passes under a third. */
export const dots: [number, number][] = [
  [69, 66], [261, 98], [307, 161], [96, 196], // tech
  [50, 290], [208, 318], [281, 274], // energy
];

export const line = ([a, b]: Pair) => stroke(dots[a], dots[b], 2.2, a * 7 + b + 3, 34);

export const connected: Pair[] = [[0, 1], [1, 2], [2, 3], [4, 5], [5, 6]];
export const oneLine: Pair[] = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6]];
export const missingLink: Pair[] = [[0, 1], [2, 3], [4, 5], [5, 6]];
export const claudeSector: Pair[] = [[0, 1], [1, 2], [2, 3], [0, 3], [4, 5], [5, 6], [4, 6]];
export const claudeAny: Pair[] = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 0]];
