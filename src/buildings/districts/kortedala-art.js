// Pieces of front for Kortedala (T68), drawn with the pens of wall-art.js after two photos in a book (docs/reference/kortedala.md): the Forum house and the western shops on
// the square, and the seven towers of Kalendervägen. What the photos do not show is a guess, and the document says so.
import { DOOR_SHIFT, F_RAISED, HOME, MODERN } from '../styles.js';
import { hash01 } from '../../core/geo.js';

const FRAME = '#eceeec', SLOT = '#8f9594';
/** Of a tower, in metres: from one floor to the next, from the eaves to the middle of the highest window, from the lowest one down to the ground at least. */
const STOREY = 2.62, HIGHEST = 1.65, LOWEST = 1.3, DEEP = 1.15; // DEEP: how far a balcony stands out
const DOOR = { from: 0.7, wide: 2.6, high: 2.35 }; // from the inner corner

/** Lights up in the evening like a home: the pattern of the shader's own windows, as on the stacks of balconies (balcony-stacks.js). */
function lamplit({ t, at, ux, uy, nx, ny, paint, flat }, { ax, ay }, u, y, w, h) {
  const a = u - w / 2, b = u + w / 2, y0 = y - h / 2, y1 = y + h / 2, W = Math.max(1, Math.round(w / 1.1)) * 1.35, l = Math.max(2.7, W);
  paint(FRAME); flat(a - 0.09, b + 0.09, y0 - 0.09, y1 + 0.09, 0.03);
  paint('#3a4144'); t.setFac(MODERN, Math.floor(hash01((ax + ux * u) * 1.7 + (ay + uy * u) * 3.1 + y * 7.9) * 254), 2, F_RAISED | (HOME << DOOR_SHIFT)); t.setNormal(nx, 0, -ny);
  at(a, y0, 0.05, 0, h, l, 2 * h); at(b, y0, 0.05, W, h, l, 2 * h); at(b, y1, 0.05, W, 2 * h, l, 2 * h); at(a, y1, 0.05, 0, 2 * h, l, 2 * h); t.quad();
}

export const KORTEDALA = {
  /**
   * One wall of a tower. Its plan has twelve corners: four wings, and between them walls that stand back. A wing's front has a stack of small balconies between two rows of
   * windows, a wall that stands back a small window beside the inner corner and a row of windows, the short sides nothing. `rail`: the balconies' colour, `wall`: that of the sheet by the ground. `hall`: the wall
   * of more than 6 m that faces this way and stands back has the way in, beside the inner corner.
   */
  kortStar(pens, { rail, hall, wall: white }, wall) {
    const { paint, flat, pane, box, nx, ny } = pens, { L, eaves, turns, ground } = wall, wing = turns[0] && turns[1];
    paint(white); flat(0, L, wall.foot, 0.8, 0.015); // the sheet goes down to the ground, where the shader has a foot of stone
    if (!wing && L < 5) return;
    const inner = (m) => (turns[0] ? L - m : m); // m from the inner corner
    const windows = [], small = [], stacks = [];
    if (!wing) { small.push(inner(0.75)); windows.push(inner(Math.min(2.5, L - 1.3))); }
    else if (L < 11) { stacks.push(L * 0.62); windows.push(L * 0.3, L * 0.84); }
    else { stacks.push(L * 0.42); windows.push(L * 0.18, L * 0.6, L * 0.86); small.push(L * 0.73); }
    const way = !wing && L > 6 && nx * hall[0] + ny * hall[1] > 0.9, foot = Math.min(ground(0), ground(1));
    for (let y = eaves - HIGHEST; y - LOWEST > Math.max(ground(0), ground(1)); y -= STOREY) {
      if (way && y - STOREY - LOWEST <= foot) break; // the hall takes the lowest floor
      for (const u of windows) lamplit(pens, wall, u, y, 1.35, 1.3);
      for (const u of small) lamplit(pens, wall, u, y, 0.65, 0.65);
      for (const u of stacks) {
        const a = u - 0.88, b = u + 0.88, floor = y - 1.5;
        paint(SLOT); flat(a, b, floor, floor + STOREY, 0.02);
        paint(FRAME); flat(a + 0.25, a + 1.15, floor + 0.05, floor + 2.15, 0.035); pane(a + 0.35, a + 1.05, floor + 0.15, floor + 2.05, 0.045);
        paint('#c9cbc8'); box(a, b, floor - 0.14, floor, DEEP);
        paint(rail); flat(a, b, floor - 0.1, floor + 0.98, DEEP + 0.03);
        for (const [q, s] of [[a, -1], [b, 1]]) box(Math.min(q, q - s * 0.05), Math.max(q, q - s * 0.05), floor - 0.1, floor + 0.98, DEEP + 0.02);
        flat(b, a, floor - 0.1, floor + 0.98, DEEP - 0.03); // its back, seen from the door
      }
    }
    if (way) {
      const y = Math.max(foot, ground(inner(DOOR.from + DOOR.wide / 2) / L)), a = Math.min(inner(DOOR.from), inner(DOOR.from + DOOR.wide)), b = a + DOOR.wide, n = 3;
      paint('#4d5a60'); flat(a, b, foot - 0.2, y + DOOR.high, 0.03);
      for (let i = 0; i < n; i++) pane(a + (i * DOOR.wide) / n + 0.07, a + ((i + 1) * DOOR.wide) / n - 0.07, y + (i === 1 ? 0.08 : 0.4), y + DOOR.high - 0.1, 0.05);
      paint('#d5d8d6'); box(a - 0.35, b + 0.35, y + DOOR.high + 0.05, y + DOOR.high + 0.23, 1.6);
    }
  },
  /**
   * The front of the Forum house: a white ground floor of pillars and glass, a ledge, a white upper floor with groups of tall windows, and with `copper` a high band of green
   * sheet above it, with a clock at the part `clock` of its length: marks and hands without a face. `awning`: [from, to, colour], in m;
   * `doors`: which group of the ground floor, from the left and from 0, is the way in.
   */
  kortForum({ paint, flat, quad, pane, box }, { copper, clock, awning, doors }, { L, eaves, foot }) {
    const LEDGE = 3.5, n = Math.max(1, Math.round(L / 3.8)), w = L / n, head = copper ? eaves - 3.2 : eaves;
    paint('#e6e8e4'); flat(0, L, foot, eaves, 0.03);
    for (let i = 0; i < n; i++) {
      const u = i * w, a = u + 0.75, b = u + w - 0.3, way = i === doors;
      paint('#59696b'); flat(u + 0.28, u + 0.62, LEDGE + 0.15, head - 0.2, 0.05); // the narrow panel beside each window
      paint('#3f4a4c'); flat(a - 0.07, b + 0.07, LEDGE + 0.3, head - 0.15, 0.05);
      for (let q = 0; q < 2; q++) pane(a + ((b - a) * q) / 2 + 0.03, a + ((b - a) * (q + 1)) / 2 - 0.03, LEDGE + 0.37, head - 0.22, 0.07);
      paint(way ? '#5a8473' : '#333b3e'); flat(u + 0.35, u + w - 0.1, foot, 3.0, 0.05);
      for (let q = 0; q < 2; q++) { const c = u + 0.35 + ((w - 0.45) * q) / 2; pane(c + (way ? 0.22 : 0.06), c + (w - 0.45) / 2 - (way ? 0.22 : 0.06), way ? 0.3 : 0.45, way ? 2.2 : 2.9, 0.07); }
      paint('#eceeea'); box(u - (i ? 0.1 : 0), u + 0.35, foot, LEDGE - 0.15, 0.3);
    }
    paint('#eceeea'); box(0, L, LEDGE - 0.15, LEDGE + 0.12, 0.55);
    if (awning) { const [a, b, hex] = awning; paint(hex); quad([[a, 2.55], [b, 2.55], [b, 2.8], [a, 2.8]], 1.5); box(a, b, 2.8, 2.95, 1.5); }
    if (!copper) return;
    paint(copper); box(0, L, head, eaves + 0.1, 0.4);
    paint('#5d8271'); for (let u = 0.6; u < L; u += 0.6) box(u - 0.02, u + 0.02, head, eaves + 0.1, 0.44, 0.4); // upright seams
    paint('#8aa79a'); box(0, L, eaves + 0.02, eaves + 0.14, 0.46);
    if (!clock) return;
    const cu = L * clock, cy = (head + eaves) / 2 + 0.05, R = 1.1;
    const bar = (turn, r0, r1, half) => { const s = Math.sin(turn), c = Math.cos(turn), p = (r, k) => [cu + s * r + c * k, cy + c * r - s * k]; quad([p(r0, half), p(r1, half), p(r1, -half), p(r0, -half)], 0.5); };
    paint('#f2f3f0'); for (let i = 0; i < 12; i++) bar((i * Math.PI) / 6, i % 3 ? R - 0.22 : R - 0.34, R, 0.05);
    bar(-0.3 * Math.PI, -0.12, 0.62, 0.06); bar(0.72 * Math.PI, -0.15, 0.9, 0.04);
  },
  /** The copper band alone, for the other sides of the Forum house. */
  kortCopper({ paint, box }, { copper }, { L, eaves }) {
    paint(copper); box(0, L, eaves - 3.2, eaves + 0.1, 0.4);
    paint('#8aa79a'); box(0, L, eaves + 0.02, eaves + 0.14, 0.46);
  },
  /**
   * The upper floor of a shop on the square: a plain wall with `set` tall narrow windows in each part of `every` metres, and pilasters between the parts, or rain pipes with
   * `pipe`. `fascia`: over the canopy of `shop` runs a long green board. The canopy hangs 2.8 m high.
   */
  kortShop({ paint, plaster, flat, pane, box }, { wall, set, every, fascia, pipe }, { L, eaves }) {
    if (eaves < 6) return; // the low shop has no upper floor
    const BOARD = 3.75, n = Math.max(1, Math.round(L / every)), w = L / n, pier = pipe ? 0.9 : 0.55, y0 = BOARD + 0.75, y1 = eaves - 0.75, one = (w - pier) / set;
    plaster(wall); flat(0, L, 2.7, eaves, 0.03);
    for (let i = 0; i < n; i++) {
      const u = i * w + pier / 2;
      paint('#f0f1ee'); flat(u - 0.04, u + w - pier + 0.04, y0 - 0.1, y1 + 0.1, 0.045);
      for (let q = 0; q < set; q++) pane(u + q * one + 0.07, u + (q + 1) * one - 0.07, y0, y1, 0.06);
      if (!i) continue;
      paint(pipe ? '#8b9290' : '#e4e3dc'); if (pipe) box(i * w - 0.05, i * w + 0.05, BOARD, eaves - 0.1, 0.12); else box(i * w - 0.16, i * w + 0.16, BOARD, eaves - 0.3, 0.14);
    }
    paint('#f0f1ee'); box(0, L, eaves - 0.3, eaves + 0.02, 0.3);
    if (fascia) { paint(fascia); box(-0.4, L + 0.4, 2.82, BOARD, 1.56); }
  },
};
