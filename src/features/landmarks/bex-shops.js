// The row of shops on Doktor Bex gata, 1950 to 1951, by H Orlando, who drew the homes across the street as well: nine shops, a wide one and a narrow one by turns,
// down the slope. Each stands behind a pale frame with cut upper corners that leans out over the pavement, with a large window in it, a pale band for the name and a dark
// panel above; between two frames the wall stands back. After the photo in the city museum's conservation programme (volume 2, part 1, printed page 172) and the city's
// aerial photos of 2017 to 2023: the widths, the red sheet with one slope between two roofs, the vents. Guesses: the colours of the walls (the photo is
// black and white), the back, and which shop has its door on which side. No names on the bands.
import { paint } from '../../core/landmark-kit.js';
import { LIT, ROOM, UNLIT, edges, rect, wall } from './facade.js';

const WALL = paint('#8a7264', 'trim'), FRAME = paint('#dcd8cc', 0), PANEL = paint('#3d3a38', 0), PLINTH = paint('#8f8d87', 'granite'), RED = paint('#b8685f', 'copper'), EDGE = paint('#5b3530', 0);
const STONE = paint('#a8a59d', 'step'), DOOR = paint('#4a4038', 0), VENT = paint('#8d9194', 0), BOARD = paint('#cfcdc4', 0), AWNING = paint('#d9d2c0', 0);

const WIDTHS = [6.9, 5, 7, 4.8, 7, 4.9, 6.9, 4.9, 6], DEPTH = 15.6, TOP = 3.4, CUT = 0.62, LEAN = 0.85, GAP = 0.75; // metres; the frame leans LEAN from the ground to TOP, GAP between two
const SILL = 0.82, HEAD = 2.28, BAND = 2.52, T = 0.13; // window from, to, top of the band, half of the frame's thickness

// Origin in the north-west corner; +x along the street to the south, +z out over the pavement, y = 0 before the middle of the row.
export default [
  { name: 'Shop row, Doktor Bex gata', at: [484, 2902], origin: [474.1, 2876.3], heading: -84.3, door: [26, 0.6], fine: true, solids: [rect(0, 53.4, -15.6, -13.9)], build: row },
];

function row(p, f, drop) {
  const foot = -drop - 0.5;
  let x = 0;
  WIDTHS.forEach((w, i) => { shop(p, f, foot, x, x + w, i); x += w; });
}

/** One shop from x0 to x1. */
function shop(p, f, foot, x0, x1, i) {
  const last = i === WIDTHS.length - 1, a = x0 + 0.1, b = last ? x1 - 0.1 : x1 - GAP, y = Math.max(p.ground(a, 0.3), p.ground(b, 0.3)) + 0.04, m = (a + b) / 2, narrow = b - a < 5;
  const lean = (v) => LEAN * (v / TOP - 1); // where the frame stands at `v` metres above its own floor
  const at = (u, v, out = 0) => [u, y + v, lean(v) + out], out = [0, -0.24, 0.97];
  const flat = (hex, u0, u1, v0, v1, d) => f.quad(hex, at(u0, v0, d), at(u1, v0, d), at(u1, v1, d), at(u0, v1, d), out);
  const bar = (hex, u0, u1, v0, v1, d0, d1) => { // a leaning piece from d0 to d1 before the frame's own plane
    flat(hex, u0, u1, v0, v1, d1);
    for (const [u, s] of [[u0, -1], [u1, 1]]) f.quad(hex, at(u, v0, d0), at(u, v1, d0), at(u, v1, d1), at(u, v0, d1), [s, 0, 0]);
    f.quad(hex, at(u0, v1, d0), at(u1, v1, d0), at(u1, v1, d1), at(u0, v1, d1), [0, 1, 0]); f.quad(hex, at(u0, v0, d0), at(u1, v0, d0), at(u1, v0, d1), at(u0, v0, d1), [0, -1, 0]);
  };

  // ---- the frame, its upper corners cut, and the box behind it
  const line = [[a, foot - y], [a, TOP - CUT], [a + CUT, TOP], [b - CUT, TOP], [b, TOP - CUT], [b, foot - y]];
  const inner = [[a + 2 * T, foot - y], [a + 2 * T, TOP - CUT - 0.1], [a + CUT + 0.1, TOP - 2 * T], [b - CUT - 0.1, TOP - 2 * T], [b - 2 * T, TOP - CUT - 0.1], [b - 2 * T, foot - y]];
  for (let k = 0; k < 5; k++) {
    const [p0, p1, q0, q1] = [line[k], line[k + 1], inner[k], inner[k + 1]], n = [p0[1] - p1[1], p1[0] - p0[0]].map((v) => v / Math.hypot(p1[0] - p0[0], p1[1] - p0[1])), side = k === 0 ? [-1, 0, 0] : k === 4 ? [1, 0, 0] : [n[0], n[1], 0];
    f.quad(FRAME, at(...p0, 0.06), at(...p1, 0.06), at(...q1, 0.06), at(...q0, 0.06), out);
    f.quad(FRAME, at(...q0, 0.06), at(...q1, 0.06), at(...q1, -0.3), at(...q0, -0.3), side.map((v) => -v));
    f.quad(FRAME, at(...p0, 0.06), at(...p1, 0.06), at(...p1, -0.12), at(...p0, -0.12), side);
    const roof = k > 0 && k < 4, deep = ([u, v]) => [u, y + v, -DEPTH];
    f.quad(roof ? RED : WALL, at(...p0, -0.12), at(...p1, -0.12), deep(p1), deep(p0), side);
    if (roof) f.quad(EDGE, at(p0[0], p0[1] + 0.05, 0.1), at(p1[0], p1[1] + 0.05, 0.1), at(p1[0], p1[1] - 0.09, 0.1), at(p0[0], p0[1] - 0.09, 0.1), out), f.quad(RED, at(p0[0], p0[1] + 0.05, 0.1), at(p1[0], p1[1] + 0.05, 0.1), at(p1[0], p1[1] + 0.05, -0.2), at(p0[0], p0[1] + 0.05, -0.2), side);
  }

  // ---- what stands in it: plinth, window, door, the band for the name, a dark panel
  const l = a + 2 * T, r = b - 2 * T, D = 1.05, right = i % 4 !== 2, d0 = right ? r - D - 0.05 : l + 0.05, d1 = d0 + D, [g0, g1] = right ? [l, d0 - 0.09] : [d1 + 0.09, r];
  flat(PANEL, l, r, BAND, TOP - CUT - 0.1, -0.28); f.quad(PANEL, at(l, TOP - CUT - 0.1, -0.28), at(r, TOP - CUT - 0.1, -0.28), at(b - CUT - 0.1, TOP - 2 * T, -0.28), at(a + CUT + 0.1, TOP - 2 * T, -0.28), out);
  bar(FRAME, l, r, HEAD, BAND, -0.3, 0.0); bar(FRAME, g0, g1, SILL - 0.12, SILL, -0.3, 0.02);
  bar(PLINTH, g0, g1, foot - y, SILL - 0.12, -0.3, -0.12);
  const panes = Math.max(2, Math.round((g1 - g0) / 1.05)), step = (g1 - g0) / panes, glass = i % 3 === 1 ? ROOM : i % 4 === 3 ? UNLIT : LIT;
  flat(glass, g0, g1, SILL, HEAD, -0.2);
  for (let k = 0; k <= panes; k++) { const u = Math.min(g1 - 0.03, Math.max(g0 + 0.03, g0 + k * step)); bar(FRAME, u - 0.03, u + 0.03, SILL, HEAD, -0.2, -0.13); }
  // The door, upright in the lean of the frame, with a stone before it.
  bar(DOOR, d0 - 0.09, d0, foot - y, HEAD, -0.3, -0.05); bar(DOOR, d1, d1 + 0.09, foot - y, HEAD, -0.3, -0.05);
  flat(DOOR, d0, d1, foot - y, HEAD, -0.26); flat(glass, d0 + 0.13, d1 - 0.13, 0.28, HEAD - 0.14, -0.24); bar(VENT, right ? d0 + 0.16 : d1 - 0.2, right ? d0 + 0.2 : d1 - 0.16, 0.85, 1.25, -0.24, -0.17);
  p.block(d0 - 0.09, d1 + 0.09, foot, y, lean(0) - 0.35, lean(0) + 0.45, STONE);
  if (i === 3 || i === 4) { // awnings, as in the photo
    const e = 1.15, v = HEAD - 0.62, P = (u, h, z) => [u, y + h, lean(HEAD) + z];
    for (const n of [1, -1]) f.quad(AWNING, P(g0, HEAD, 0.05), P(g1, HEAD, 0.05), P(g1, v, e), P(g0, v, e), [0, 0.86 * n, 0.5 * n]);
    f.quad(AWNING, P(g0, v, e), P(g1, v, e), P(g1, v - 0.16, e), P(g0, v - 0.16, e), [0, 0, 1]);
  }

  // ---- the wall between this frame and the next, standing back, and the valley over it
  if (!last) {
    const z = -LEAN - 0.35, V = TOP - CUT - 0.05;
    wall(f, { a: [b, z], b: [x1 + 0.1, z], n: [0, 1], len: x1 + 0.1 - b }, foot, y + V, WALL);
    for (const [w, s] of [[z, 1], [-DEPTH, -1]]) f.quad(WALL, [b, y + V - 0.02, w], [x1 + 0.1, y + V - 0.02, w], [x1 - 0.12, y + V + 0.12, w], [b, y + V, w], [0, 0, s]); // up to the slope
    f.quad(RED, [b, y + V, z + 0.12], [x1 - 0.12, y + V + 0.12, z + 0.12], [x1 - 0.12, y + V + 0.12, -DEPTH], [b, y + V, -DEPTH], [0, 1, 0]);
    f.quad(EDGE, [x1 - 0.12, y + V - 0.1, z + 0.12], [x1 + 0.1, y + V - 0.1, z + 0.12], [x1 + 0.1, y + V - 0.1, -DEPTH], [x1 - 0.12, y + V - 0.1, -DEPTH], [0, 1, 0]);
    f.quad(RED, [x1 - 0.12, y + V + 0.12, z + 0.12], [x1 - 0.12, y + V - 0.1, z + 0.12], [x1 - 0.12, y + V - 0.1, -DEPTH], [x1 - 0.12, y + V + 0.12, -DEPTH], [1, 0, 0]);
  }
  if (i % 2 === 0) p.block(m + 1.2, m + 1.6, y + TOP, y + TOP + 0.5, -10.4, -10, VENT);

  // ---- the back: a wall with a door for goods and a high window; the ends
  const back = edges(rect(x0, last ? x1 : x1 + 0.1, -DEPTH, 0))[0];
  wall(f, back, foot, y + TOP - CUT, WALL); f.quad(WALL, [a, y + TOP - CUT, -DEPTH], [b, y + TOP - CUT, -DEPTH], [b - CUT, y + TOP, -DEPTH], [a + CUT, y + TOP, -DEPTH], [0, 0, -1]);
  const low = Math.max(foot, p.ground(m, -DEPTH - 0.4));
  if (low + 2.2 < y + TOP - CUT) { f.block(m - 0.9, -DEPTH, 0, -1, 1.1, low - 0.2, low + 2.1, 0.05, DOOR); if (!narrow) f.window(m + 1.2, -DEPTH, 0, -1, Math.max(low + 1.3, y + 1.5), 1.6, 0.7, { frame: FRAME, fw: 0.07, out: 0.04, bars: [1, 0], lit: 0.3 }); }
  if (last) for (const z of [-3.4, -6.6, -9.8, -13]) f.window(b, z, 1, 0, y + 1.35, 1.7, 0.85, { frame: FRAME, fw: 0.08, out: 0.04, bars: [1, 0], lit: 0.4 }); // four pale windows, seen from above in the south
  if (i) return;
  // Two show boards on the northern end wall, as in the photo; blank.
  const g = Math.max(p.ground(a - 0.4, -3.4), foot);
  if (g + 1.9 < y + 2.6) for (const [z, w] of [[-3, 1.5], [-5.4, 0.95]]) f.block(a, z, -1, 0, w, g + 1, g + 2.1, 0.06, BOARD);
}
