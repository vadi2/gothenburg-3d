// Where the aerial photo shows one roof of leaves, crowns grow until they meet: as wide as the way to the neighbours asks for.
import { REACH } from './by-walls.js';

const NEXT = 14;         // m, further apart than this trees leave each other alone
const OVERLAP = 0.58;    // of the way to the neighbour: a little over half, because crowns are not round
const WIDEST = 1.4;      // times as wide as a tree by itself, for its height
const TALLER = 1.12;     // and this much larger as a whole: only wider, they would look like acacias

/** Generator: pauses often. Widens the trees that are `closed`. Returns how many. */
export function* meet(trees) {
  // The trees sorted by the square of NEXT m they stand in, their places in one flat list: a Map of lists takes about seven times as long.
  let left = Infinity, top = Infinity, right = -Infinity, bottom = -Infinity, n = 0, wider = 0;
  for (const { x, z } of trees) { left = Math.min(left, x); right = Math.max(right, x); top = Math.min(top, z); bottom = Math.max(bottom, z); }
  const column = (x) => Math.floor((x - left) / NEXT) + 1, row = (z) => Math.floor((z - top) / NEXT) + 1; // 1: a free square all round
  const across = column(right) + 2, square = (t) => row(t.z) * across + column(t.x);
  const start = new Uint32Array((row(bottom) + 2) * across + 1), at = new Float64Array(trees.length * 2);
  yield;
  for (const t of trees) start[square(t)]++;
  for (let k = 1; k < start.length; k++) start[k] += start[k - 1];
  yield;
  for (const t of trees) { const i = --start[square(t)] * 2; at[i] = t.x; at[i + 1] = t.z; } // start: now where each square begins
  yield;
  for (const t of trees) {
    if (!t.closed || t.deep || t.pine || t.sunk) continue; // clipped, slim, or a bush: those keep the shape they were given
    if (!(++n % 1000)) yield;
    let first = NEXT ** 2, second = first; // the two nearest
    const k = square(t);
    for (let r = k - across; r <= k + across; r += across) for (let i = start[r - 1] * 2, end = start[r + 2] * 2; i < end; i += 2) { // three squares in a row lie next to each other
      const d = (at[i] - t.x) ** 2 + (at[i + 1] - t.z) ** 2;
      if (d >= second || (at[i] === t.x && at[i + 1] === t.z)) continue; // the tree itself
      if (d < first) { second = first; first = d; } else second = d;
    }
    if (first === NEXT ** 2) continue;
    const way = second === NEXT ** 2 ? Math.sqrt(first) : (Math.sqrt(first) + Math.sqrt(second)) / 2;
    const more = way * OVERLAP / (REACH[t.sp] * t.s * t.wide); // times as wide as it is now
    if (more <= 1) continue;
    const taller = t.given ? 1 : Math.min(TALLER, Math.sqrt(more)); // given: see heights.js
    t.s *= taller; t.wide = Math.max(t.wide, Math.min(WIDEST, t.wide * more / taller)); wider++;
  }
  return wider;
}
