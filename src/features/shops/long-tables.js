// Long tables with a bench on either side, along the wall of a place to eat or drink: bare wood, or painted.
import { hash01 } from '../../core/geo.js';
import { LONG, SEAT, TOP } from './yard-cafes.js';

const PAINTS = ['#9c7a52', '#8f7350', '#b08f66', '#6a5442', '#2f5a86', '#3b5747', '#74352c'];
const FROM_WALL = 1.5, EVERY = 2.5; // metres: the middle of the tables, and from one to the next

/** Where they stand along a shopfront, clear of its door: [{ u, d, long: true }]. */
export function longTablesOf(s, door) {
  const hw = s.w / 2 - 0.1, free = s.house?.rise > 0.1 ? 1.15 : 0.7, out = []; // free: beside the middle of the door, more where steps lead up to it
  for (const [from, to] of [[-hw, door - free], [door + free, hw]]) {
    const n = Math.floor((to - from + EVERY - 2.1) / EVERY);
    for (let i = 0; i < n; i++) out.push({ u: (from + to) / 2 + (i - (n - 1) / 2) * EVERY, d: FROM_WALL, long: true });
  }
  return out;
}

/** Draws one at u, d into the Builder `t`, standing at height y. */
export function drawLongTable(t, s, { u, d, y }, { BOARD, WOOD }) {
  const paint = s.paint ?? PAINTS[Math.floor(hash01('lp' + s.seed) * PAINTS.length)], dark = '#' + t.c.set(paint).multiplyScalar(0.72).getHexString();
  const tone = (k) => '#' + t.c.set(paint).multiplyScalar(0.86 + 0.24 * hash01(k + u + ',' + s.seed)).getHexString();
  t.k = BOARD;
  for (let i = 0; i < 5; i++) t.box(u - 1.05, u + 1.05, y + TOP - 0.035, y + TOP, d - 0.36 + i * 0.145, d - 0.223 + i * 0.145, tone('t' + i), true);
  for (const e of [-1, 1]) for (let i = 0; i < 2; i++) t.box(u - 1, u + 1, y + SEAT - 0.035, y + SEAT, d + e * 0.62 - 0.15 + i * 0.153, d + e * 0.62 - 0.004 + i * 0.153, tone('b' + e + i), true);
  t.k = WOOD;
  for (const e of [-1, 1]) {
    const x = u + e * 0.82, post = (z, half, top) => t.box(x - 0.03, x + 0.03, y, y + top, z - half, z + half, dark, true);
    for (const f of [-1, 1]) {
      post(d + f * 0.27, 0.035, TOP - 0.035);
      for (const g of [-0.1, 0.1]) post(d + f * 0.62 + g, 0.025, SEAT - 0.035);
    }
  }
  t.k = 0;
}
