// The fronts of Pennygången, after the photo in the city museum's book: groups of one to six narrow panes in orange frames that fill
// the ochre band, white ones below, black downpipes, entrances as deep openings with a trellis beside them, and vents along the
// edge of the roof. One stairwell is a stretch of five bays that repeats; it begins at the downpipe beside the entrance.
// Towards the yard, after a photo of 2013 in Chalmers' report 222658: pale panels between white and green windows, dull red boards
// down to the ground, garden doors and no entrances.
import { LAMELLA, MODERN, PLAIN, F_RAISED, ENTRANCES, DOOR_SHIFT, HOME } from '../styles.js';

const LENGTH = 16.5; // m of the stretch the numbers below are given in
// Middle and number of panes. A single pane has a closed hatch beside it.
const ABOVE = [[1.6, 2], [4.5, 2], [6.8, 1], [9.95, 3], [13.1, 4], [15.2, 2]], BELOW = [[6.8, 4], [9.95, 3], [13.4, 6]], ALONE = [1.7, 3];
const YARD_ABOVE = [[1.6, 2], [4.2, 2, 1], [6.1, 2, 1], [8.7, 3], [12, 5], [15.2, 2]], YARD_BELOW = [[4.9, 1], [6.6, 3], [9.9, 2], [13.6, 5]], GARDEN_DOOR = 1.8;
export const END = 13.5; // m; a wall shorter than this can be the end of a house
const PANE = 0.6, WAY = [0.35, 3.1], DEEP = 1.5, HEAD = 2.5; // m
const [FROM, TO] = [0.27, 0.735]; // of a floor: the windows, as the band

/**
 * The walls of a long bent house that face its yard: of its two fronts, from one end wall to the other, the shorter one. With `steps`,
 * a part of a house that pipeline/split_blocks.py cut up: the front that begins at its first corner.
 */
export function yardWalls(r, steps) {
  const n = r.length / 2, len = Array.from({ length: n }, (_, i) => Math.hypot(r[(2 * i + 2) % (2 * n)] - r[2 * i], r[(2 * i + 3) % (2 * n)] - r[2 * i + 1]));
  const all = len.reduce((a, b) => a + b, 0), ends = len.flatMap((L, i) => (L < END ? [i] : []));
  if (steps) return Array.from({ length: ends[0] ?? 0 }, (_, i) => 2 * i);
  let best = Infinity, out = [];
  for (const a of ends) {
    const walls = [];
    for (let i = (a + 1) % n, sum = 0; i !== a; i = (i + 1) % n) {
      // The two fronts are about as long; where a short wall is only a step in a front, they are not.
      const other = all - sum - len[a] - len[i];
      if (ends.includes(i) && walls.length && sum <= other && other - sum < best) { best = other - sum; out = [...walls]; }
      walls.push(2 * i); sum += len[i];
    }
  }
  return out;
}

/** Where the entrances are: [from, to] as parts of a wall of `L` metres, for those that lie whole inside it. `door` counts from 1. */
export function entrancesOf(door, bays, L) {
  const out = [], bw = L / bays, unit = (bw * ENTRANCES) / LENGTH;
  for (let b = (door - 1) % ENTRANCES; b < bays - 1; b += ENTRANCES) {
    const s0 = (b * bw + WAY[0] * unit) / L, s1 = (b * bw + WAY[1] * unit) / L;
    if (s0 * L > 0.3 && s1 * L < L - 0.3) out.push([s0, s1, 0]);
  }
  return out;
}
export const headOf = (base) => base + HEAD;

export function dressPenny(t, d, { ax, ay, ux, uy, L, base, bottom, eaves, floors, bays, door, seed, col, cap, ways, ground, yard }) {
  if (L < 5) return;
  const fh = eaves / floors, nx = uy, nz = ux;
  const P = (u, y, out, a = 1, b = 1, l = 2, e = 9) => t.vert(ax + ux * u + nx * out, base + y, -ay - uy * u + nz * out, a, b, l, e);
  const flat = (u0, u1, y0, y1, out) => { t.setNormal(nx, 0, nz); P(u0, y0, out); P(u1, y0, out); P(u1, y1, out); P(u0, y1, out); t.quad(); };
  const side = (u, y0, y1, o0, o1, s) => { t.setNormal(ux * s, 0, -uy * s); const [a, b] = s > 0 ? [o1, o0] : [o0, o1]; P(u, y0, a); P(u, y0, b); P(u, y1, b); P(u, y1, a); t.quad(); };
  const level = (u0, u1, y, o0, o1, s) => { t.setNormal(0, s, 0); const [a, b] = s > 0 ? [o1, o0] : [o0, o1]; P(u0, y, a); P(u1, y, a); P(u1, y, b); P(u0, y, b); t.quad(); };
  const LAMPLIT = F_RAISED | (HOME << DOOR_SHIFT);
  const paint = (hex, flags = F_RAISED, own = seed) => { t.setColor(cap.set(hex)); t.setFac(PLAIN, own, 1, flags); };
  const luck = (c, f) => { const v = Math.sin((ax + ux * c) * 127.1 + (ay + uy * c) * 311.7 + f * 74.7) * 43758.5453; return Math.floor((v - Math.floor(v)) * 255); };
  const bar = (u0, u1, y0, y1, o0, o1) => { flat(u0, u1, y0, y1, o1); side(u0, y0, y1, o0, o1, -1); side(u1, y0, y1, o0, o1, 1); };
  t.setDepth(0);

  // The panes are the shader's: bays of an office drawn narrower, as the upper one of two floors as high as the window.
  const panes = (c, n, f, hex) => {
    const w = (n * PANE) / 2, y0 = (f + FROM) * fh + 0.03, y1 = (f + TO) * fh - 0.03, H = y1 - y0, to = n * 1.35, l = Math.max(2, n) * 1.35; // the shader wants at least two bays
    if (c - w < 0.25 || c + w > L - 0.25) return false;
    paint(hex); flat(c - w - 0.06, c + w + 0.06, y0 - 0.02, y1 + 0.03, 0.022);
    for (let i = 1; i < n; i++) flat(c - w + i * PANE - 0.035, c - w + i * PANE + 0.035, y0, y1, 0.04);
    t.setColor(cap.set(hex)); t.setFac(MODERN, luck(c, f), 2, LAMPLIT); t.setNormal(nx, 0, nz);
    P(c - w, y0, 0.03, 0, H, l, 2 * H); P(c + w, y0, 0.03, to, H, l, 2 * H); P(c + w, y1, 0.03, to, 2 * H, l, 2 * H); P(c - w, y1, 0.03, 0, 2 * H, l, 2 * H); t.quad();
    return true;
  };
  if (L < END) {
    for (let f = 0; f < floors; f++) for (const [k, n] of ALONE.entries()) panes((L * (k ? 0.72 : 0.27)), n, f, f ? d.frame : d.white);
    return;
  }
  if (yard) {
    const M = L / Math.max(1, Math.round(L / LENGTH)), k = M / LENGTH, glass = '#39444a';
    // Boards down to the ground, in strips of a stairwell.
    t.setColor(cap.set(d.boards)); t.setFac(LAMELLA | (15 << 4), seed, floors, F_RAISED); t.setNormal(nx, 0, nz);
    const y0 = bottom - base, y1 = fh * 0.86;
    P(0, y0, 0.012, 0, y0, L, eaves); P(L, y0, 0.012, L, y0, L, eaves); P(L, y1, 0.012, L, y1, L, eaves); P(0, y1, 0.012, 0, y1, L, eaves); t.quad();
    for (let s = 0; s < L - 0.5; s += M) {
      for (let f = 0; f < floors; f++) {
        for (const [c, n, green] of f ? YARD_ABOVE : YARD_BELOW) panes(s + c * k, n, f, green ? d.green : d.white);
        if (f) { paint(d.joint); for (const c of [0.5, 2.7, 3.3, 5.15, 7.1, 7.55, 9.9, 10.3, 13.75, 14.3]) flat(s + c * k - 0.015, s + c * k + 0.015, (f + 0.2) * fh, (f + 0.76) * fh, 0.008); }
      }
      // Out to the garden: a white door and the window beside it, where the ground is level with the floor.
      const c = s + GARDEN_DOOR * k, foot = ground(c / L);
      if (foot > -0.6 && foot < 0.3) {
        const y = Math.max(foot, 0) + 0.05, top = (TO * fh);
        paint(d.white); flat(c - 1.15, c + 1.15, y, top, 0.022);
        paint(glass, LAMPLIT, luck(c, 0)); flat(c - 1.05, c - 0.1, y + 0.12, top - 0.08, 0.034); flat(c + 0.1, c + 1.05, y + 0.12, top - 0.08, 0.034);
      } else panes(c, 3, 0, d.white);
      if (s > 0.2) { paint(d.pipe); bar(s - 0.045, s + 0.045, y0, eaves - 0.05, 0, 0.1); }
    }
    t.setNormal(nx, 0, nz); t.setColor(col);
    return;
  }
  // The lowest floor is clad in white sheet, but for the openings.
  let u = 0.1;
  t.setColor(cap.set(d.sheet)); t.setFac(LAMELLA | (15 << 4), seed, floors, 0); t.setNormal(nx, 0, nz);
  for (const [s0, s1] of [...ways, [1, 1]]) {
    const a = u, b = Math.min(s0 * L - 0.12, L - 0.1), y0 = 0.12, y1 = fh * 0.86;
    if (b > a) { P(a, y0, 0.012, a, y0, L, eaves); P(b, y0, 0.012, b, y0, L, eaves); P(b, y1, 0.012, b, y1, L, eaves); P(a, y1, 0.012, a, y1, L, eaves); t.quad(); }
    u = s1 * L + 0.12;
  }

  const M = door ? (L / bays) * ENTRANCES : L / Math.max(1, Math.round(L / LENGTH)), k = M / LENGTH, first = door ? ((door - 1) % ENTRANCES) * (L / bays) - M : 0;
  for (let s = first; s < L - 0.5; s += M) {
    for (let f = 0; f < floors; f++) {
      for (const [c, n] of f ? ABOVE : BELOW) {
        const m = s + c * k;
        if (!panes(m, n, f, f ? d.frame : d.white) || n > 1) continue;
        paint(d.hatch); flat(m + 0.4, Math.min(m + 1.2, L), (f + FROM) * fh + 0.08, (f + TO) * fh - 0.08, 0.02);
      }
      // No entrance under this end of the stretch: windows there as well.
      if (!f && !ways.some(([a]) => Math.abs(a * L - s - WAY[0] * k) < 1)) panes(s + 1.8 * k, 3, 0, d.white);
      if (f) { paint(d.seam); for (const c of [0.55, 2.9, 3.6, 5.6, 8.15, 8.75, 11.4, 14.45]) if (s + c * k > 0.2 && s + c * k < L - 0.2) flat(s + c * k - 0.015, s + c * k + 0.015, (f + 0.2) * fh, (f + 0.76) * fh, 0.008); }
    }
    if (s > 0.2) { paint(d.pipe); bar(s - 0.045, s + 0.045, bottom - base, eaves - 0.05, 0, 0.1); }
    for (const c of [3.4, 8.2, 13]) { // vents on the roof
      const a = s + c * k - 0.9, b = a + 1.5 + (c === 8.2 ? 1.2 : 0);
      if (a < 1.5 || b > L - 1.5) continue;
      paint(d.pipe); bar(a, b, eaves - 0.1, eaves + 0.5, -2, -1.1); level(a - 0.1, b + 0.1, eaves + 0.52, -2.1, -1, 1);
    }
  }
  for (const [s0, s1] of ways) {
    const a = s0 * L, b = s1 * L, foot = Math.min(0, bottom - base);
    const y = Math.min(0.45, Math.max(0.01, ground(s0) + 0.04, ground(s1) + 0.04)); // the floor, above the lawn
    t.setColor(col); t.setFac(LAMELLA | (15 << 4), seed, floors, 0); // the plinth under the opening
    t.setNormal(nx, 0, nz); P(a, foot, 0, a, 0.5, L, eaves); P(b, foot, 0, b, 0.5, L, eaves); P(b, 0, 0, b, 1, L, eaves); P(a, 0, 0, a, 1, L, eaves); t.quad();
    paint(d.sheet, LAMPLIT); side(a, 0, HEAD, -DEEP, 0, 1); side(b, 0, HEAD, -DEEP, 0, -1);
    paint('#55585a', LAMPLIT); level(a, b, HEAD, -DEEP, 0, -1); level(a, b, y, -DEEP, 0, 1);
    paint('#8b8c88', LAMPLIT); flat(a, b, 0, HEAD, -DEEP);
    paint('#cfcabb', LAMPLIT, 255); level((a + b) / 2 - 0.16, (a + b) / 2 + 0.16, HEAD - 0.05, -DEEP * 0.65, -DEEP * 0.4, -1); // the lamp in its ceiling
    paint('#23282a'); flat(a + 0.35, a + 1.45, y, 2.2, -DEEP + 0.03); // the door, with a pane beside it
    paint('#4a5a60', LAMPLIT); flat(a + 0.5, a + 1.15, y + 0.45, 2.05, -DEEP + 0.05); flat(a + 1.55, a + 2.05, y + 0.3, 2.2, -DEEP + 0.03);
    // Trellis with a climber, bare wood and dark leaves.
    const c = b + 0.75 * k;
    if (c + 0.45 > L) continue;
    paint('#4b5236'); flat(c - 0.36, c + 0.36, 0.1, HEAD + 0.25, 0.05);
    paint('#5f5140'); for (const o of [-0.4, -0.2, 0, 0.2, 0.4]) bar(c + o - 0.02, c + o + 0.02, 0, HEAD + 0.35, 0, 0.1);
    for (let y = 0.3; y < HEAD + 0.3; y += 0.38) flat(c - 0.42, c + 0.42, y, y + 0.035, 0.115);
  }
  t.setNormal(nx, 0, nz); t.setColor(col);
}
