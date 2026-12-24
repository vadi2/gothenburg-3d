// Skårs kyrka (1959, Johan Tuvert): a gable of brick under a steep roof of small slates that comes down almost to the ground, a low wing under verdigris
// copper along its north-west side, and a walled forecourt with the open bell tower of 1969. Outline from the map; what is where on it, off the city's
// aerial photo of 2025; heights off a photo of the gable (within half a metre or so). Which windows are where is partly a guess: docs/reference/skar.md.
import { paint } from '../../core/landmark-kit.js';
import { edges, rect } from './facade.js';

const BRICK = paint('#8a6656', 'brick'), LIGHT = paint('#9a6d5a', 'brick'), SLATE = paint('#3b3d41', 'slate'), GREEN = paint('#7fa393', 'copper'), PALE = paint('#8d9c95', 'copper');
const BROWN = paint('#5a4640', 0), PATINA = paint('#6f9685', 0), STEEL = paint('#e4e6e4', 0), DARK = paint('#2a2523', 0), CONCRETE = paint('#a3a196', 0), FLAGS = paint('#a59a8d', 'paving'), BELL = paint('#4b4a40', 0);

// x along the ridge to the north-east, z towards Sankt Sigfridsgatan
const NAVE = [-13.9, 12, -3.8, 6.1], AXIS = 1.15, EAVE = 2.2, RIDGE = 10.8;
const WING = [-31.2, 9.8, -12.2, -3.8], FOLD = -7.6; // the ridge of its low roof
const APSE = [12, 14.1, -0.1, 2.4];
const TOWER = rect(-25.4, -22.7, 3.3, 6), SIDE = rect(-25.4, -25, -3.8, 3.3), FRONT = rect(-22.7, -16.3, 3.3, 3.7); // the walls of the forecourt
const PLINTH = 0.8, BOX = [3.05, 5.3];
const SLIT = { frame: DARK, fw: 0.06, out: 0.02, depth: 0.2, bars: [0, 0], lit: 0.4 }, PANE = { ...SLIT, bars: [1, 0] };

export default [
  { name: 'Skårs kyrka', at: [2371, 1819], origin: [2380, 1819], heading: 37, door: [-15.6, -3.8], fine: true, open: true, solids: [rect(...NAVE), rect(...WING), rect(...APSE), TOWER, SIDE, FRONT], build },
];

function build(p, f, drop) {
  const foot = -drop - 1;
  nave(f, foot); wing(f, foot); forecourt(p, f, foot); bellTower(p, f, foot);
}

function nave(f, foot) {
  const [x0, x1, z0, z1] = NAVE, ring = rect(...NAVE), front = edges(ring)[2], over = 0.12;
  f.walls(ring, foot, EAVE, BRICK);
  for (const [x, s] of [[x0, -1], [x1, 1]]) {
    f.tri(BRICK, [x, EAVE, z0], [x, EAVE, z1], [x, RIDGE, AXIS], [s, 0, 0]);
    for (const z of [z0, z1]) { // the edge of the roof: brown sheet
      const out = x + s * over, side = Math.sign(z - AXIS), low = 0.42;
      f.quad(BROWN, [out, EAVE - low, z], [out, EAVE + 0.1, z + side * 0.08], [out, RIDGE + 0.14, AXIS], [out, RIDGE - low, AXIS], [s, 0, 0]);
      f.quad(BROWN, [out, EAVE - low, z], [x, EAVE - low, z], [x, RIDGE - low, AXIS], [out, RIDGE - low, AXIS], [0, -1, 0]);
    }
  }
  for (const [z, side] of [[z0, -1], [z1, 1]]) {
    const a = x0 - over, b = x1 + over, lip = z + side * 0.08;
    f.quad(SLATE, [a, EAVE + 0.1, lip], [b, EAVE + 0.1, lip], [b, RIDGE + 0.14, AXIS], [a, RIDGE + 0.14, AXIS], [0, 1, side]);
  }
  for (const s of [-1, 1]) f.quad(PATINA, [x0 - over, RIDGE - 0.12, AXIS + s * 0.17], [x1 + over, RIDGE - 0.12, AXIS + s * 0.17], [x1 + over, RIDGE + 0.2, AXIS], [x0 - over, RIDGE + 0.2, AXIS], [0, 1, s]);
  f.block((x0 + x1) / 2, z1, ...front.n, x1 - x0 + 0.2, EAVE - 0.15, EAVE + 0.1, 0.16, PATINA);
  f.row(front, 10, 1, 1.5, 0.85, { ...PANE, margin: 2.2 });

  const apse = rect(...APSE), top = 3.6;
  f.walls(apse, foot, top, BRICK); f.band(apse, top - 0.2, top, 0.1, PATINA);
  f.quad(GREEN, [APSE[0], top + 0.5, APSE[2]], [APSE[0], top + 0.5, APSE[3]], [APSE[1] + 0.1, top, APSE[3]], [APSE[1] + 0.1, top, APSE[2]], [0, 1, 0]);

  // The copper figure on the gable: a cross over a body of upright strips, with wings of small leaves to both sides.
  const strip = (z, y0, y1, w, d = 0.14) => f.block(x0, z, -1, 0, w, y0, y1, d, PATINA);
  strip(AXIS, 4.9, 5.6, 0.12); strip(AXIS, 5.15, 5.27, 0.75);
  const strips = [[0, 2.7, 4.1, 0.17], [0.2, 2.8, 4.15, 0.15], [0.12, 4.15, 4.8, 0.2], [0.45, 3.9, 4.55, 0.13], [0.6, 3.5, 3.85, 0.11], [0.72, 3.1, 3.45, 0.1]]; // from the middle, bottom, top, width
  for (const [z, y0, y1, w] of strips) for (const s of z ? [-1, 1] : [1]) strip(AXIS + s * z, y0, y1, w, 0.1 + z * 0.1);
}

function wing(f, foot) {
  const [x0, x1, z0, z1] = WING, ring = rect(...WING), [back, right, front, left] = edges(ring), court = 2.05, wood = 2.6, top = 3.1, lip = 0.35;
  f.walls(ring, foot, court, LIGHT);
  f.quad(LIGHT, [x0, court, z0], [x1, court, z0], [x1, wood, z0], [x0, wood, z0], [0, 0, -1]);
  for (const [x, s] of [[x0, -1], [x1, 1]]) {
    f.tri(LIGHT, [x, court, z0], [x, wood, z0], [x, top, FOLD], [s, 0, 0]); f.tri(LIGHT, [x, court, z0], [x, court, z1], [x, top, FOLD], [s, 0, 0]);
    for (const [z, y] of [[z0 - lip, wood], [z1 + lip, court]]) f.quad(PATINA, [x + s * 0.1, y - 0.12, z], [x + s * 0.1, y + 0.1, z], [x + s * 0.1, top + 0.1, FOLD], [x + s * 0.1, top - 0.12, FOLD], [s, 0, 0]);
  }
  const roof = (a, b, z, y, hex) => f.quad(hex, [a, y + 0.1, z], [b, y + 0.1, z], [b, top + 0.1, FOLD], [a, top + 0.1, FOLD], [0, 1, 0]);
  roof(x0 - 0.1, x1 + 0.1, z0 - lip, wood, GREEN);
  roof(x0 - 0.1, NAVE[0] - 0.12, z1 + lip, court, PALE); roof(NAVE[0] - 0.12, x1 + 0.1, z1, court + 0.05, PALE); // beside the nave it ends at the slates
  f.block((x0 + x1) / 2, z0, ...back.n, x1 - x0 + 0.2, wood - 0.12, wood + 0.1, lip, PATINA);
  f.block((x0 + NAVE[0]) / 2, z1, ...front.n, NAVE[0] - x0, court - 0.12, court + 0.1, lip, PATINA);

  f.row({ ...front, b: [-18, z1], a: [x0, z1], len: -18 - x0 }, 9, 0.75, 0.9, 0.85, SLIT); // under the eaves towards the forecourt
  f.window(-15.7, z1, 0, 1, -0.35, 2.6, 2.2, { ...PANE, bars: [2, 0], lit: 1 }); // the entrance, all glass, beside the gable
  f.row(back, 12, 1.45, 1.2, 0.9, { ...PANE, margin: 1.5 }); // high up: the ground rises over a metre on that side
  f.row(left, 2, 0.6, 1.3, 1.2, { ...PANE, margin: 1 }); f.row(right, 1, 0.9, 1.2, 1.1, PANE);
}

function forecourt(p, f, foot) {
  for (const [ring, top] of [[SIDE, 0.55], [FRONT, 0.35]]) { f.walls(ring, foot, top, LIGHT); f.band(ring, top - 0.02, top + 0.06, 0.05, BROWN); p.prism(ring, top, top + 0.06, BROWN, BROWN); }
  // Paving that follows the ground, in pieces of about two metres
  const [x0, x1, z0, z1] = [-25, NAVE[0], WING[3], 3.3], n = 6, m = 4, at = (i, j) => { const x = x0 + ((x1 - x0) * i) / n, z = z0 + ((z1 - z0) * j) / m; return [x, p.ground(x, z) + 0.05, z]; };
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) f.quad(FLAGS, at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1), [0, 1, 0]);
  p.bare([x0, z0], [x1, z0], [x1, z1], [x0, z1]);
}

function bellTower(p, f, foot) {
  const [[x0, z0], , [x1, z1]] = TOWER, [y0, y1] = BOX, mx = (x0 + x1) / 2, mz = (z0 + z1) / 2, low = -0.6;
  const base = rect(x0 + 0.02, x1 - 0.02, z0 + 0.02, z1 - 0.02);
  f.walls(base, foot, low, CONCRETE); f.walls(base, low, PLINTH, LIGHT); f.band(base, PLINTH - 0.12, PLINTH + 0.04, 0.06, PATINA); p.prism(base, PLINTH, PLINTH + 0.04, PATINA, PATINA);
  for (const x of [x0 + 0.42, x1 - 0.42]) for (const z of [z0 + 0.42, z1 - 0.42]) { // white posts of two sheets, one across the other
    p.block(x - 0.24, x + 0.24, PLINTH, y1 - 0.1, z - 0.05, z + 0.05, STEEL); p.block(x - 0.05, x + 0.05, PLINTH, y1 - 0.1, z - 0.24, z + 0.24, STEEL);
  }
  const box = rect(x0 - 0.08, x1 + 0.08, z0 - 0.08, z1 + 0.08);
  p.prism(p.grow(box, 0.05), y1 - 0.1, y1 + 0.05, BROWN, BROWN);
  for (const e of edges(box)) {
    const n = 15, P = (t) => [e.a[0] + (e.b[0] - e.a[0]) * t, e.a[1] + (e.b[1] - e.a[1]) * t];
    const dx = Math.abs(e.n[0]) * 0.04, dz = Math.abs(e.n[1]) * 0.04; // sheets stand on edge
    for (let i = 0; i <= n; i++) {
      const [x, z] = P(i / n), k = i % n ? 0.025 : 0.05;
      p.block(x - k - dx, x + k + dx, y0, y1 - 0.1, z - k - dz, z + k + dz, i % 4 === 1 ? BROWN : PATINA);
    }
    for (const y of [y0 + 0.2, y0 + 1.45]) { const [a, b] = [P(0), P(1)]; p.block(Math.min(a[0], b[0]) - 0.02, Math.max(a[0], b[0]) + 0.02, y, y + 0.07, Math.min(a[1], b[1]) - 0.02, Math.max(a[1], b[1]) + 0.02, STEEL); }
  }
  p.cyl(0.28, 0.5, 0.8, 16, BELL, mx, y0 + 1, mz); p.cyl(0.14, 0.28, 0.2, 16, BELL, mx, y0 + 1.5, mz);
  p.block(x0 + 0.3, x1 - 0.3, y0 + 1.6, y0 + 1.75, mz - 0.08, mz + 0.08, STEEL);
}
