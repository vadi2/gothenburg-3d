// Exercishuset on Heden, the drill hall and gymnasium of 1867 by Architect Heilborn: one long hall of red brick between two gables with battlemented towers under grey sheet.
// After docs/reference/three-city-houses.md: the city's base map for the plan, every pilaster and the eaves (5.9 m over the ground), photographs of 2017 for the western gable, the wall to Parkgatan and
// its entrance. Guesses: the eastern gable (taken as the western one), the wall to Heden (taken as the one to Parkgatan, with the two turrets the air photo shows), the doors on the long sides.
// Local frame: x along the hall to the north-east, -z Parkgatan, z Heden. y = 0 lies 4 m over the sea, on the ground.
import { paint } from '../../core/landmark-kit.js';
import { arch } from './facade.js';
import { onto } from './corner-turrets.js';
import { DOWN, UP, belt, wallTo } from './lilla-torget.js';

const BRICK = paint('#a06a50', 'brick'), DEEP = paint('#8a5341', 'brick'), RING = paint('#a87055', 0), CORBEL = paint('#935a45', 0), BLIND = paint('#b0805f', 'brick'), FOOT = paint('#9b978d', 'granite');
const ZINC = paint('#8d979e', 0), SHEET = paint('#a3abae', 'roofing'), PIPE = paint('#4b5458', 0), FRAME = paint('#a9ab9a', 0), LEAF = paint('#4a5a55', 'wood'), DARK = paint('#4a4541', 0), LAMP = paint('#c9ccc9', 0);
const E = 25.35, Z = 9.2, BACK = 0.32, T = 1.1, EAVES = 6.05, STRING = 5.98, SLOPE = 0.49, MID = 2.64, SIDE = 5.3, TOP = 10.95, LOW = 8.4, RIDGE = EAVES + (Z + 0.35) * SLOPE;
const wall = (y) => ({ frame: FRAME, bar: FRAME, fw: 0.07, out: -0.02, depth: 0.16, thick: 0.028, lit: y });

/** Zinc coping `d` deep with a row of merlons over the front from u0 to u1 of the wall at (x, z). */
function battlement(f, x, z, n, u0, u1, y, d, pitch = 0.52) {
  const on = onto(x, z, n), g = f.fine, m = (u0 + u1) / 2, w = u1 - u0;
  const box = (h, u, wide, y0, y1, d0, d1, hex) => { const q = on(u, 0, d0); h.block(q[0], q[2], ...n, wide, y0, y1, d1 - d0, hex); h.back(q[0], q[2], ...n, wide, y0, y1, hex); };
  // Two courses of brick stepping out, dentils between them, the zinc on top.
  for (let k = 0, c = Math.round(w / 0.3); k < c; k++) { const q = on(u0 + (w * (k + 0.5)) / c, 0); g.block(q[0], q[2], ...n, 0.15, y - 0.3, y - 0.16, 0.1, CORBEL); }
  box(f, m, w + 0.24, y - 0.16, y, -d - 0.12, 0.14, DEEP); box(f, m, w + 0.44, y, y + 0.17, -d - 0.22, 0.24, ZINC);
  const c = Math.max(2, Math.round((w + 0.2) / pitch)), edge = (w + 0.44) / 2 - 0.13;
  for (let k = 0; k <= c; k++) box(f, m - edge + (2 * edge * k) / c, 0.26, y + 0.17, y + 0.42, 0.0, 0.24, ZINC);
  for (const s of [-1, 1]) for (let k = 1, r = Math.round((d + 0.2) / pitch); k <= r; k++) box(f, m + s * edge, 0.26, y + 0.17, y + 0.42, 0.0 - k * pitch, 0.24 - k * pitch, ZINC);
}

/** A window under a round head with a ring of bricks standing on end round it. */
function round(f, x, z, n, y, w, h, o) {
  f.window(x, z, ...n, y, w, h, { ...wall(0.35), arch: true, bars: [1, 1], thick: 0.04, ...o });
  arch(f, RING, [x, z, ...n], y + h - w / 2, w / 2 + 0.05, 0.27, 0.05, 9);
}
/** Round window with a ring of brick round it or, `blind`, a disc of paler brick. */
function eye(p, f, x, z, n, y, r, blind) {
  const on = onto(x, z, n), R = (q, a) => on(Math.cos(a) * q, y + Math.sin(a) * q, 0.03), c = blind ? 12 : 18;
  if (blind) p.disc(r, BLIND, ...on(0, y, 0.015), ...n, 0.01);
  // Half a turn of the frame over straight sides: the ring hides the two corners below.
  else f.window(x, z, ...n, y - r, 2 * r, 2 * r, { arch: 2 * r, crown: (k) => 0.5 + 0.5 * Math.sqrt(1 - k * k), frame: FRAME, bar: FRAME, fw: 0.07, out: -0.01, bars: [1, 0], lit: 0.2, depth: 0.15, thick: 0.025, door: false });
  for (let k = 0; k < c; k++) { const a = (k / c) * 2 * Math.PI, b = ((k + 1) / c) * 2 * Math.PI; f.fine.quad(RING, R(r * 1.02, a), R(r * 1.02, b), R(r + 0.23, b), R(r + 0.23, a), [n[0], 0, n[1]]); }
}

/** One gable, seen from outside; u runs to the right of someone who faces out. */
function gable(p, f, drop, s) {
  const n = [s, 0], X = s * E, on = onto(X, 0, n), at = (u, y, d = 0) => on(u, y, d), P = (u, d = 0) => { const q = on(u, 0, d); return [q[0], q[2]]; }, g = f.fine;
  // Below the string course: the wall lies back between six pilasters.
  const PIL = [[-Z + 0.1, -8.2], [-6.18, -SIDE + 0.02], [-2.66, -1.78], [1.78, 2.66], [SIDE - 0.02, 6.18], [8.2, Z - 0.1]];
  wallTo(f, BRICK, P(-Z + 0.1, -BACK), P(Z - 0.1, -BACK), -drop, STRING - 0.3, n);
  for (const [a, b] of PIL) { const q = P((a + b) / 2, -BACK); f.block(...q, ...n, b - a, -drop, STRING - 0.3, BACK, BRICK); g.block(...q, ...n, b - a + 0.1, STRING - 0.55, STRING - 0.42, BACK + 0.05, DEEP); }
  belt(f, [P(Z - 0.1), P(-Z + 0.1)], STRING - 0.36, STRING - 0.2, 0.06, DEEP); belt(f, [P(Z - 0.1), P(-Z + 0.1)], STRING - 0.2, STRING - 0.08, 0.13, BRICK); belt(f, [P(Z - 0.1), P(-Z + 0.1)], STRING - 0.08, STRING, 0.24, ZINC);
  f.quad(BRICK, at(-Z + 0.1, STRING - 0.3, -BACK), at(Z - 0.1, STRING - 0.3, -BACK), at(Z - 0.1, STRING - 0.3), at(-Z + 0.1, STRING - 0.3), DOWN);
  for (const [a, b] of [[-8.2, -6.18], [-SIDE, -2.66], [-1.78, 1.78], [2.66, SIDE], [6.18, 8.2]]) {
    const w = b - a, m = (a + b) / 2, c = Math.round(w / 0.29), q = P(m, -BACK);
    f.block(...q, ...n, w, 5.12, STRING - 0.3, 0.14, BRICK); for (let k = 0; k < c; k++) g.block(...P(a + (w * (k + 0.5)) / c, -BACK), ...n, 0.15, 4.95, 5.12, 0.12, CORBEL);
    if (Math.abs(m) < 1) continue;
    round(f, ...q, n, 0.92, 0.92, 1.82, { sill: 0 }); f.block(...q, ...n, 1.4, 0.74, 0.86, 0.17, DARK);
    eye(p, f, ...q, n, 4.02, 0.45);
  }
  // The door under its fan, a zigzag of bricks and a small roof.
  const D = P(0, -BACK); f.door(...D, ...n, 3.68, 2.02, { frame: FRAME, bar: FRAME, fw: 0.05, out: -0.02, arch: true, glass: LEAF, bars: [1, 1], fan: true, lit: 0.3, depth: 0.3 });
  arch(f, RING, [...D, ...n], 2.68, 1.08, 0.3, 0.06, 14);
  for (const k of [-1.55, 1.55]) f.block(...P(k, -BACK), ...n, 0.2, 0, 4.5, 0.1, BRICK); f.block(...D, ...n, 3, 4.5, 4.62, 0.3, DEEP); f.block(...D, ...n, 3.1, 4.62, 4.68, 0.42, ZINC);
  for (let k = 0; k < 5; k++) for (const v of [-1, 1]) { const u = (k - 2) * 0.46, a = at(u + v * 0.23, 4.02, -BACK + 0.05), b = at(u, 4.3, -BACK + 0.05), up = (q) => [q[0], q[1] + 0.09, q[2]]; g.quad(CORBEL, a, b, up(b), up(a), [s, 0, 0]); }
  { const q = P(0, -BACK + 0.35); p.box(0.16, 0.3, 0.16, DARK, q[0], 4.3, q[1]); }
  // Above it: the middle tower, a slope on each side, a tower at each corner.
  wallTo(f, BRICK, P(-MID), P(MID), STRING, TOP, n); battlement(f, X, 0, n, -MID, MID, TOP, T);
  for (const k of [-0.88, 0.88]) round(f, ...P(k), n, STRING + 0.06, 0.9, 1.72);
  eye(p, f, ...P(0), n, 8.6, 0.46); arch(f, RING, [...P(0), ...n], 7.85, 1.7, 0.34, 0.06, 18); for (const k of [-1, 1]) g.block(...P(k * 1.75), ...n, 0.1, STRING, 7.85, 0.05, RING);
  for (const v of [-1, 1]) {
    const y0 = TOP - 1.7, y1 = y0 - (SIDE - MID) * SLOPE, d = -0.1;
    f.quad(BRICK, at(v * MID, STRING, d), at(v * SIDE, STRING, d), at(v * SIDE, y1, d), at(v * MID, y0, d), [s, 0, 0]);
    f.quad(ZINC, at(v * MID, y0, 0.16), at(v * SIDE, y1, 0.16), at(v * SIDE, y1, -T), at(v * MID, y0, -T), UP); f.quad(ZINC, at(v * MID, y0 - 0.17, 0.16), at(v * SIDE, y1 - 0.17, 0.16), at(v * SIDE, y1, 0.16), at(v * MID, y0, 0.16), [s, 0, 0]); f.quad(ZINC, at(v * MID, y0 - 0.17, 0.16), at(v * SIDE, y1 - 0.17, 0.16), at(v * SIDE, y1 - 0.17, d), at(v * MID, y0 - 0.17, d), DOWN);
    // The end of the roof, a little higher than the coping.
    f.quad(ZINC, at(v * MID, y0, -T), at(v * SIDE, y1, -T), at(v * SIDE, y1 + 0.2, -T), at(v * MID, y0 + 0.2, -T), [s, 0, 0]);
    for (let k = 0; k < 7; k++) { const u = MID + 0.2 + k * 0.36, y = y0 - 0.42 - (u - MID) * SLOPE; g.block(...P(v * u, d), ...n, 0.36, y, y + 0.17, 0.09, CORBEL); g.block(...P(v * (u + 0.08), d), ...n, 0.14, y - 0.14, y, 0.07, CORBEL); }
    for (const [u, h] of [[3.05, 1.72], [3.85, 1.4], [4.6, 1.0]]) for (const e of [-0.28, 0.28]) g.block(...P(v * (u + e), d), ...n, 0.07, STRING, STRING + h, 0.05, DEEP);
    // The corner tower with a blind half circle.
    const c = v * ((SIDE + Z) / 2 - 0.05), a = v * SIDE, b = v * (Z - 0.1);
    wallTo(f, BRICK, P(a), P(b), STRING, LOW, n); wallTo(f, BRICK, P(b), P(b, -T), -drop, LOW, [0, onto(0, 0, n)(v, 0)[2]]); wallTo(f, BRICK, P(a), P(a, -T), STRING, LOW, [0, -onto(0, 0, n)(v, 0)[2]]); wallTo(f, BRICK, P(a, -T), P(b, -T), STRING - 0.5, LOW, [-s, 0]); wallTo(f, BRICK, P(b, -T), P(v * (Z - 0.32), -T), -drop, STRING - 0.5, [-s, 0]);
    battlement(f, X, 0, n, Math.min(a, b), Math.max(a, b), LOW, T);
    f.window(...P(c), ...n, STRING + 0.05, 1.86, 0.95, { arch: true, door: false, glass: BLIND, frame: RING, fw: 0.05, out: 0.02, bars: [0, 0], depth: 0.2 }); arch(f, RING, [...P(c), ...n], STRING + 0.07, 0.98, 0.28, 0.05, 12);
    wallTo(f, BRICK, P(v * MID), P(v * MID, -T), STRING, TOP, [0, onto(0, 0, n)(v, 0)[2]]);
    p.disc(0.09, LAMP, ...at(v * 2.2, 7.5, 0), ...n, 0.05); p.disc(0.09, LAMP, ...at(v * 5.75, 6.75, 0), ...n, 0.05);
  }
  wallTo(f, BRICK, P(-MID, -T), P(MID, -T), STRING, TOP, [-s, 0]);
  for (const v of [-1, 1]) f.block(...P(v * (Z + 1.15) / 2), ...n, Z - 1.15, -drop, 0.24, 0.05, FOOT);
}

/** One long side, seen from outside; s = -1 to Parkgatan, 1 to Heden. */
function side(p, f, drop, s) {
  const n = [0, s], on = onto(0, s * (Z - 0.1), n), P = (u, d = 0) => { const q = on(u, 0, d); return [q[0], q[2]]; }, g = f.fine, L = E - T, B = -0.22, IN = 6.8, dirs = [Math.sign(on(1, 0)[0])];
  wallTo(f, BRICK, P(-L, B), P(L, B), -drop, EAVES, n); f.block(...P(0, B), ...n, 2 * L, -drop, 0.3, 0.3, FOOT);
  for (const v of [-1, 1]) {
    for (const u of [6.4, 9.92, 13.76, 17.63, 21.48]) { const own = u < 7; f.block(...P(v * u, B), ...n, 0.76, -drop, 5.3, own ? 0.5 : 0.22, BRICK); if (!own) p.disc(0.11, LAMP, ...on(v * u, 5.05, 0), ...n, 0.06); }
    for (const [a, b] of [[6.78, 9.54], [10.3, 13.38], [14.14, 17.25], [18.01, 21.1], [21.86, L]]) {
      const m = (v * (a + b)) / 2, w = b - a, c = Math.round(w / 0.29); for (let k = 0; k < c; k++) g.block(...P(v * (a + (w * (k + 0.5)) / c), B), ...n, 0.15, 5.12, 5.3, 0.12, CORBEL);
      if (b === L) continue;
      for (const k of [-0.79, 0.79]) round(f, ...P(m + k, B), n, 2.16, 0.94, 1.86); f.block(...P(m, B), ...n, 3.0, 2.02, 2.14, 0.15, DARK); eye(p, f, ...P(m, B), n, 4.55, 0.34, true);
    }
    // The bays beside the entrance have one window each and end in a post with a small gable.
    const m = v * 4.3; round(f, ...P(m, B), n, 2.16, 0.94, 1.86); f.block(...P(m, B), ...n, 1.4, 2.02, 2.14, 0.15, DARK); eye(p, f, ...P(m, B), n, 4.55, 0.34, true); for (let k = 0; k < 10; k++) g.block(...P(v * (2.75 + k * 0.33), B), ...n, 0.15, 5.12, 5.3, 0.12, CORBEL);
    f.block(...P(v * 4.4, B), ...n, 3.3, 5.3, EAVES, 0.3, BRICK);
    if (s < 0) { const q = P(v * 6.4, -0.5); f.block(...q, ...n, 0.8, 5.3, EAVES + 0.45, 0.8, BRICK); f.back(...q, ...n, 0.8, 5.3, EAVES + 0.45, BRICK); f.block(...P(v * 6.4, -0.55), ...n, 1.02, EAVES + 0.45, EAVES + 0.53, 0.96, ZINC); f.back(...P(v * 6.4, -0.55), ...n, 1.02, EAVES + 0.45, EAVES + 0.53, ZINC); const R = (u, y, d) => on(v * 6.4 + u, EAVES + y, d); f.tri(BRICK, R(-0.5, 0.53, 0.38), R(0.5, 0.53, 0.38), R(0, 0.8, 0.38), [0, 0, s]); for (const e of [-1, 1]) f.quad(ZINC, R(e * 0.52, 0.52, 0.42), R(0, 0.82, 0.42), R(0, 0.82, -0.6), R(e * 0.52, 0.52, -0.6), UP); f.tri(BRICK, R(-0.5, 0.53, -0.55), R(0.5, 0.53, -0.55), R(0, 0.8, -0.55), [0, 0, -s]); }
    // A turret on each side of the door.
    const t = v * 2.15, o = 0.5; f.block(...P(t, B), ...n, 0.95, -drop, 7.7, 0.22 + o, BRICK); { const q = P(t, -0.45); f.back(...q, ...n, 0.95, EAVES, 7.7, BRICK); for (const e of [-1, 1]) f.quad(BRICK, on(t + e * 0.475, EAVES - 0.2, -0.45), on(t + e * 0.475, EAVES - 0.2, B), on(t + e * 0.475, 7.7, B), on(t + e * 0.475, 7.7, -0.45), [e * dirs[0], 0, 0]); }
    belt(f, [P(t + 0.5, o), P(t - 0.5, o)], STRING - 0.12, STRING, 0.08, ZINC); battlement(f, ...P(0, o), n, t - 0.475, t + 0.475, 7.7, 0.95, 0.42);
    for (const u of [v * 7, v * (L - 0.15)]) f.drain({ a: P(u - 0.5, B), b: P(u + 0.5, B), n, len: 1 }, 0.5, 0, EAVES - 0.05, { hex: PIPE, out: 0.24 });
  }
  for (const v of [-1, 1]) f.block(...P(v * (L + 6.78) / 2, B), ...n, L - 6.78, 5.3, 5.86, 0.24, BRICK); f.block(...P(0, B), ...n, 2 * L, 5.86, EAVES, 0.32, DEEP);
  // The entrance, set forward between the turrets under a gable.
  const F = 0.3, y = 6.35; wallTo(f, BRICK, P(-1.7, F), P(1.7, F), -drop, y, n); f.tri(BRICK, on(-1.7, y, F), on(1.7, y, F), on(0, y + 1, F), [0, 0, s]);
  for (const e of [-1, 1]) { f.quad(ZINC, on(e * 1.72, y, F + 0.16), on(0, y + 1.03, F + 0.16), on(0, y + 1.03, -2.9), on(e * 1.72, y, -1.2), UP); f.quad(ZINC, on(e * 1.72, y - 0.14, F + 0.16), on(0, y + 0.89, F + 0.16), on(0, y + 1.03, F + 0.16), on(e * 1.72, y, F + 0.16), [0, 0, s]); }
  f.door(...P(0, F), ...n, 3.6, 1.9, { frame: FRAME, bar: FRAME, fw: 0.05, out: -0.02, arch: true, glass: LEAF, bars: [1, 1], fan: true, lit: 0.3, depth: 0.3 }); arch(f, RING, [...P(0, F), ...n], 2.65, 1.02, 0.3, 0.06, 14); eye(p, f, ...P(0, F), n, 5.0, 0.34, true); f.block(...P(0, F), ...n, 3.4, STRING - 0.1, STRING, 0.1, ZINC);
  // The eaves and the gutter.
  const X = L, e = 0.35; f.quad(DARK, on(-X, EAVES, B), on(X, EAVES, B), on(X, EAVES, e), on(-X, EAVES, e), DOWN);
  for (const v of [-1, 1]) for (const [a, b] of s < 0 ? [[2.65, 6.0], [6.8, X]] : [[2.65, X]]) { f.block(...P(v * (a + b) / 2, e - 0.02), ...n, b - a, EAVES - 0.02, EAVES + 0.13, 0.13, PIPE); f.back(...P(v * (a + b) / 2, e - 0.02), ...n, b - a, EAVES - 0.02, EAVES + 0.13, PIPE); }
}

function hall(p, f, drop) {
  for (const s of [-1, 1]) { gable(p, f, drop, s); side(p, f, drop, s); }
  const L = E - T, o = Z + 0.25;
  for (const s of [-1, 1]) f.quad(SHEET, [-L, EAVES, s * o], [L, EAVES, s * o], [L, RIDGE, 0], [-L, RIDGE, 0], [0, 1, s * SLOPE]);
  for (const s of [-1, 1]) for (const e of [-1, 1]) f.tri(ZINC, [e * L, EAVES, s * o], [e * L, EAVES, s * (Z - 0.4)], [e * L, EAVES + 0.65 * SLOPE, s * (Z - 0.4)], [e, 0, 0]);
  p.limb([-L, RIDGE, 0], [L, RIDGE, 0], 0.07, 0.07, ZINC, 5);
  // A fan near the eastern gable, two pipes by the western one.
  for (const [x, z, r, h] of [[20.6, -2.4, 0.62, 1.2], [-20, -1.6, 0.16, 0.8]]) { const y = RIDGE - Math.abs(z) * SLOPE; p.cyl(r * 0.8, r * 0.8, h, 12, ZINC, x, y + h / 2 - 0.3, z); p.cyl(r, r, h * 0.3, 12, ZINC, x, y + h * 0.75 - 0.1, z); }
}

export default [{ name: 'Exercishuset', at: [535, 472.5], origin: [535, 472.5], heading: 37, sea: 4, fine: true, solids: [[[-E, -Z], [E, -Z], [E, Z], [-E, Z]]], build: hall }];
