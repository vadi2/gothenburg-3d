// The two rows at Doktor Fries torg, after the photos and the text in the city museum's book: smooth dark render without eaves, white
// windows, and balconies in pairs, let into the wall behind white parapets. The book shows one corner of one row and says how the
// rest goes; the stretch between two pairs, the windows in it and the street side are guesses.
import { LAMELLA, MODERN, PLAIN, F_RAISED, ENTRANCES, DOOR_SHIFT, HOME } from '../styles.js';
import { hash01 } from '../../core/geo.js';

const UNIT = 13.8, DEEP = 1.35; // m from one pair of balconies to the next, and how far they are let in
const LAMPLIT = F_RAISED | (HOME << DOOR_SHIFT);
export const CLOSED = LAMELLA | (15 << 4); // for the shader: a wall without windows

/** Does this wall have balconies? It is then drawn here from the ground to the roof, and the house draws no wall of its own. */
export const pairedWall = (L) => L > 20;

/** One wall: from (ax, ay) along the unit vector (ux, uy), `L` metres. `gates`: passages through the house, [from, to, .., height] with the first two as parts of L. */
export function dressRow(t, d, { ax, ay, ux, uy, L, base, bottom, eaves, floors, bays, door, seed, col, cap, gates, ground }) {
  const fh = eaves / floors, nx = uy, nz = ux;
  const P = (u, y, out, a = 1, b = 1, l = 2, e = 9) => t.vert(ax + ux * u + nx * out, base + y, -ay - uy * u + nz * out, a, b, l, e);
  const flat = (u0, u1, y0, y1, out) => { t.setNormal(nx, 0, nz); P(u0, y0, out); P(u1, y0, out); P(u1, y1, out); P(u0, y1, out); t.quad(); };
  const side = (u, y0, y1, o0, o1, s) => { t.setNormal(ux * s, 0, -uy * s); const [a, b] = s > 0 ? [o1, o0] : [o0, o1]; P(u, y0, a); P(u, y0, b); P(u, y1, b); P(u, y1, a); t.quad(); };
  const level = (u0, u1, y, o0, o1, s) => { t.setNormal(0, s, 0); const [a, b] = s > 0 ? [o1, o0] : [o0, o1]; P(u0, y, a); P(u1, y, a); P(u1, y, b); P(u0, y, b); t.quad(); };
  const paint = (hex, flags = F_RAISED, own = seed) => { t.setColor(cap.set(hex)); t.setFac(PLAIN, own, 1, flags); };
  const open = gates.map((o) => [o[0] * L, o[1] * L, o[3] - base]).sort((p, q) => p[0] - q[0]);
  const wall = (u0, u1, y0, y1) => {
    for (const [a, b, h] of open) {
      if (h <= y0 || a >= u1 - 0.01 || b <= u0 + 0.01) continue;
      if (a > u0) wall(u0, a, y0, y1);
      if (b < u1) wall(b, u1, y0, y1);
      if (h < y1) wall(Math.max(a, u0), Math.min(b, u1), h, y1);
      return;
    }
    t.setColor(col); t.setFac(CLOSED, seed, floors, 0); t.setNormal(nx, 0, nz);
    P(u0, y0, 0, u0, y0, L, eaves); P(u1, y0, 0, u1, y0, L, eaves); P(u1, y1, 0, u1, y1, L, eaves); P(u0, y1, 0, u0, y1, L, eaves); t.quad();
  };
  const luck = (u, f) => Math.floor(hash01((ax + ux * u) * 1.7 + (ay + uy * u) * 3.1 + f * 7.9) * 254);
  const low = (u) => ground(Math.min(1, Math.max(0, u / L)));
  const doors = []; // to the stairs of the homes, where the house has its steps
  if (door) for (let b = (door - 1) % ENTRANCES; b < bays; b += ENTRANCES) { const u = ((b + 0.5) * L) / bays; if (u > 1 && u < L - 1 && !gates.some((o) => u > o[0] * L - 1.2 && u < o[1] * L + 1.2)) doors.push([u, b === door - 1]); }
  t.setDepth(0);

  /** `n` panes beside each other in one white frame, w wide in all: one window of a home. */
  const window_ = (c, w, y0, y1, n, f, o = 0.02, frame = d.white) => {
    if (!f && doors.some(([u]) => Math.abs(u - c) < w / 2 + 1.1)) return;
    if (low(c) > y0 - 0.15 || open.some(([a, b, h]) => h > y0 - 0.2 && c + w / 2 > a - 0.2 && c - w / 2 < b + 0.2)) return;
    const H = y1 - y0, to = n * 1.35, l = Math.max(2, n) * 1.35;
    paint(frame); flat(c - w / 2 - 0.09, c + w / 2 + 0.09, y0 - 0.09, y1 + 0.09, o);
    t.setColor(cap.set(frame)); t.setFac(MODERN, luck(c, f), 2, LAMPLIT); t.setNormal(nx, 0, nz);
    P(c - w / 2, y0, o + 0.008, 0, H, l, 2 * H); P(c + w / 2, y0, o + 0.008, to, H, l, 2 * H); P(c + w / 2, y1, o + 0.008, to, 2 * H, l, 2 * H); P(c - w / 2, y1, o + 0.008, 0, 2 * H, l, 2 * H); t.quad();
    paint(frame); for (let i = 1; i < n; i++) { const u = c - w / 2 + (i * w) / n; flat(u - 0.035, u + 0.035, y0, y1, o + 0.016); }
  };

  for (const [u, main] of doors) {
    // Where the ground climbs the wall the door climbs with it, and where it falls too far for steps the door goes down to it.
    const g = low(u), down = !main && g < -0.65, o = down || g > 0.4 ? g : 0, y = down ? g + 0.04 : Math.max(0.02, g + 0.04);
    paint(d.white); flat(u - 0.95, u + 0.95, Math.min(y, o + 0.4), o + 2.5, 0.02);
    paint(d.door); flat(u - 0.85, u + 0.85, Math.min(y, o + 0.4), o + 2.4, 0.03);
    // The lamp hangs in the ceiling: the glass is brightest at the top.
    [['#333f44', 0.3, 0.95], ['#414f55', 1.03, 1.65], ['#4a5a60', 1.65, 2.25]].forEach(([hex, y0, y1]) => {
      const a = Math.max(y0 + o, y + 0.3); if (a > y1 + o - 0.05) return;
      paint(hex, LAMPLIT, 255); flat(u - 0.72, u + 0.1, a, y1 + o, 0.04); flat(u + 0.22, u + 0.72, a, y1 + o, 0.04);
    });
  }

  if (!pairedWall(L)) { // an end wall: a narrow and a wide window on each floor
    for (let f = 0; f < floors; f++) { const y = f * fh; window_(L * 0.24, 0.95, y + 1, y + 2.45, 1, f); window_(L * 0.7, 1.9, y + 1, y + 2.45, 2, f); }
    t.setNormal(nx, 0, nz); t.setColor(col);
    return;
  }

  const n = Math.max(1, Math.round(L / UNIT)), k = L / n / UNIT, foot = bottom - base;
  let u = 0;
  for (let i = 0; i < n; i++) {
    const s = (i * L) / n, a = s + 1.1 * k, b = s + 7.3 * k, m = (a + b) / 2, c = [s + 8.75 * k, s + 10.7 * k, s + 12.75 * k];
    wall(u, a, foot, eaves); u = b;
    wall(a, b, foot, fh);
    for (let f = 1; f < floors; f++) {
      const y = f * fh, top = y + Math.min(fh - 0.3, 2.6);
      wall(a, b, top, f < floors - 1 ? y + fh : eaves);
      // The room of two balconies: back, sides, floor, ceiling and the wall between them, then the parapet in the plane of the wall.
      paint(d.inside); flat(a, b, y, top, -DEEP); side(a, y, top, -DEEP, 0, 1); side(b, y, top, -DEEP, 0, -1);
      side(m - 0.08, y, top, -DEEP, 0, -1); side(m + 0.08, y, top, -DEEP, 0, 1); level(a, b, top, -DEEP, 0, -1);
      paint('#8d8b86'); level(a, b, y + 0.02, -DEEP, 0, 1);
      for (const [g, w] of [[(a + m) / 2, m - a], [(m + b) / 2, b - m]]) window_(g, w * 0.62, y + 0.12, y + 2.3, 3, f, -DEEP + 0.015);
      paint(d.white); flat(a, b, y - 0.12, y + 0.95, 0.03); level(a, b, y + 0.95, -0.07, 0.03, 1); level(a, b, y - 0.12, 0, 0.03, -1); flat(m - 0.08, m + 0.08, y + 0.95, top, 0.01);
      t.setNormal(-nx, 0, -nz); P(b, y, -0.07); P(a, y, -0.07); P(a, y + 0.95, -0.07); P(b, y + 0.95, -0.07); t.quad();
      paint(d.rail); flat(a, b, y + 1.06, y + 1.1, 0);
    }
    for (let f = 0; f < floors; f++) { const y = f * fh; window_(c[0], 0.95, y + 1, y + 2.45, 1, f); window_(c[1], 1.9, y + 1, y + 2.45, 2, f); window_(c[2], 0.95, y + 1, y + 2.45, 1, f); }
    window_(m - 1.6 * k, 1.9, 1, 2.45, 2, 0); window_(m + 1.6 * k, 1.9, 1, 2.45, 2, 0);
  }
  wall(u, L, foot, eaves);
  t.setNormal(nx, 0, nz); t.setColor(col);
}
