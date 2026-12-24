// Where the aerial photo shows one roof of leaves, crowns grow until they meet: as wide as the way to the neighbours asks for.
import { REACH } from './by-walls.js';

const NEXT = 14;         // m, further apart than this trees leave each other alone
const OVERLAP = 0.58;    // of the way to the neighbour: a little over half, because crowns are not round
const WIDEST = 1.4;      // times as wide as a tree by itself, for its height
const TALLER = 1.12;     // and this much larger as a whole: only wider, they would look like acacias

/** Generator: pauses often. Widens the trees that are `closed`. Returns how many. */
export function* meet(trees) {
  const cell = (v) => Math.floor(v / NEXT) + 4096, squares = new Map();
  let n = 0, wider = 0;
  for (const t of trees) {
    if (!(++n % 4000)) yield;
    const k = cell(t.x) * 8192 + cell(t.z), there = squares.get(k);
    if (there) there.push(t); else squares.set(k, [t]);
  }
  for (const t of trees) {
    if (!t.closed || t.deep || t.pine || t.sunk) continue; // clipped, slim, or a bush: those keep the shape they were given
    if (!(++n % 1000)) yield;
    let first = NEXT ** 2, second = first; // the two nearest
    const cx = cell(t.x), cz = cell(t.z);
    for (let i = cx - 1; i <= cx + 1; i++) for (let j = cz - 1; j <= cz + 1; j++) for (const o of squares.get(i * 8192 + j) ?? []) {
      const d = (o.x - t.x) ** 2 + (o.z - t.z) ** 2;
      if (o === t || d >= second) continue;
      if (d < first) { second = first; first = d; } else second = d;
    }
    if (first === NEXT ** 2) continue;
    const way = second === NEXT ** 2 ? Math.sqrt(first) : (Math.sqrt(first) + Math.sqrt(second)) / 2;
    const more = way * OVERLAP / (REACH[t.sp] * t.s * t.wide); // times as wide as it is now
    if (more <= 1) continue;
    const taller = Math.min(TALLER, Math.sqrt(more));
    t.s *= taller; t.wide = Math.max(t.wide, Math.min(WIDEST, t.wide * more / taller)); wider++;
  }
  return wider;
}
