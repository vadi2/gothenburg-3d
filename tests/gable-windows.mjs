// Windows high in the gables hang on the wall, look outwards and do not cover each other, also where the outline takes a gable in steps. On made-up houses, without a browser.
// Usage: node tests/gable-windows.mjs
// run-all: 1 s
import { atticWindows } from '../src/buildings/gables.js';

const WIDTH = 1.3, PROUD = 0.2; // m: a window with its frame; the most that an edge of it may stand off the wall
const box = { cx: 0, cy: 0, ax: 1, ay: 0, hl: 6, hw: 4 };
const under = (x, y) => (4 - Math.abs(y)) * 0.95; // a ridge along x
const HOUSES = [
  ['a plain gable: a pair at both ends', [-6, -4, 6, -4, 6, 4, -6, 4], [box], 4],
  ['steps at both ends, off the middle: one window each', [-6, -4, 6, -4, 6, 0.4, 4.5, 0.4, 4.5, 4, -4.5, 4, -4.5, 0.4, -6, 0.4], [box], 2],
  ['the same the other way round', [-4.5, -4, 4.5, -4, 4.5, -0.4, 6, -0.4, 6, 4, -6, 4, -6, -0.4, -4.5, -0.4], [box], 2],
  ['a step whose wall is not square to the ridge', [-6, -4, 6, -4, 6, 0.4, 4.5, 0.4, 4.2, 4, -6, 4], [box], 3],
  ['walls that are not square to the ridge', [-6, -4, 5.8, -4, 6.2, 4, -6, 4], [box], 4],
  ['two parts that end in the same wall', [-6, -4, 6, -4, 6, 4, -6, 4], [box, { ...box, cy: 0.5 }], 4],
];

let failed = 0;
const check = (what, ok, more = '') => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}${ok ? '' : `: ${more}`}`); if (!ok) failed++; };

/** How far a point stands before the wall behind or in front of it, looking along (dx, dy); less than 0 is inside the wall. */
function standsOff(ring, x, y, dx, dy) {
  let nearest = Infinity;
  for (let i = 0; i < ring.length; i += 2) {
    const ax = ring[i], ay = ring[i + 1], ex = ring[(i + 2) % ring.length] - ax, ey = ring[(i + 3) % ring.length] - ay, across = ex * dy - ey * dx;
    const t = ((x - ax) * dy - (y - ay) * dx) / across;
    if (!(t >= 0 && t <= 1)) continue;
    const off = (x - ax - ex * t) * dx + (y - ay - ey * t) * dy;
    if (Math.abs(off) < Math.abs(nearest)) nearest = off;
  }
  return nearest;
}

for (const [what, ring, boxes, count] of HOUSES) {
  const windows = atticWindows(ring, boxes, under);
  check(what, windows.length === count, `${windows.length} windows, not ${count}`);
  const edges = windows.flatMap(([x, y, dx, dy]) => [-0.6, 0.6].map((s) => standsOff(ring, x - dy * s, y + dx * s, dx, dy)));
  check('  on the wall', edges.every((off) => off > 0 && off < PROUD), edges.map((off) => off.toFixed(2)).join(' '));
  check('  outwards', windows.every(([x, , dx]) => x * dx > 0));
  check('  beside each other', windows.every(([x, y], i) => windows.every(([x1, y1], k) => k === i || Math.hypot(x - x1, y - y1) >= WIDTH)));
}
process.exit(failed ? 1 : 0);
