// Södra Hamngatan 45 at the corner of Fredsgatan, built in 1887, the nearest large house seen from Brunnsparken: orange brick, everything round the windows in cream, a red sheet roof with a dormer over every window.
// Heights, windows and shop fronts towards Södra Hamngatan from the architect's elevation of the restored block, Fredsgatan and the roofs from the same office's photos of 2025-2026
// (docs/reference/kvarteret-johanna.md, johanna-1, 4, 5 and 9), plan from the map. Shop signs are left out.
// Guesses: the shop fronts on Fredsgatan, the walls and the glass roof of the yard.
// Local frame: x along Södra Hamngatan from the cut corner to the east, z = 0 its front, growing up Fredsgatan to the south.
import { paint } from '../../core/landmark-kit.js';
import { wallOf } from './avenyn-parts.js';
import { at } from './facade.js';
import { front } from './haga-corners.js';
import { counter } from './haga-dragonen.js';
import { corbels } from './masonry.js';

const BRICK = paint('#b58f6b', 'brick'), CREAM = paint('#d6c8ab', 0), PLASTER = paint('#cdbf9f', 'ochre'), STONE = paint('#a8987c', 'granite'), JOINT = paint('#8d7a58', 0), SASH = paint('#4b2728', 0), FRAME = paint('#46403a', 0), WOOD = paint('#6a4426', 'wood');
const ROOF = paint('#8a534c', 'roofing'), SEAM = paint('#74443e', 0), DARK = paint('#4a2a28', 0), PIPE = paint('#8b7347', 0), GLAZED = paint('#aebcc0', 'pane');

const X0 = -2.53, X1 = 20.66, Z0 = 2.49, Z1 = 34.9; // the cut corner runs from (0, 0) to (X0, Z0)
const PLAN = [[X0, Z1], [X0, Z0], [0, 0], [X1, 0], [20.46, 14.55], [9.1, 14.55], [9.1, 27.7], [20.3, 27.7], [20.25, 35]].reverse();
const LEDGE = 4.25, EAVES = 15.1, BREAK = 17.9, RIDGE = 19.8, REAR = 21; // top of the ground floor, of the cornice, of the steep part of the roof, of the roof, of the one behind the yard
const N = [0, -1], W = [-1, 0], S = [0, 1], CUT = [-0.7014, -0.7128];
const NORTH = wallOf([X1, 0], [0, 0], N), CORNER = wallOf([0, 0], [X0, Z0], CUT), WEST = wallOf([X0, Z0], [X0, Z1], W);
const AXES = [2.3, 5.4, 8.65, 11.85, 15.05, 18.75], FREDS = [1.9, ...Array.from({ length: 8 }, (_, i) => 5.6 + 3.5 * i)]; // from the neighbour in the east; from the cut corner

export default [{
  name: 'Södra Hamngatan 45', at: [206, 64], origin: [194.4, 57.9], heading: 16.6, door: [10.3, -0.5], fine: true, build,
  shops: [counter(NORTH, [2.3, 6], 4.2, 3.35, 3.8, true), counter(NORTH, [11.9, 15.65, 19], 13.75, 3.35, 3.8, true), counter(WEST, [1.9, 5.6, 12.6], 9.1, 3.35, 3.8, true), counter(WEST, [19.6, 26.6], 23.1, 3.35, 3.8, true)],
}];

const PANE = { frame: CREAM, bar: SASH, fw: 0.2, out: 0.1, depth: 0.2, thick: 0.07, bars: [1, 0] };

function build(p, f, drop) {
  const g = f.fine ?? f;
  f.walls(PLAN, LEDGE, EAVES, BRICK); f.walls(PLAN, -drop, LEDGE, PLASTER);
  for (const [e, ts] of [[NORTH, AXES], [WEST, FREDS], [CORNER, []]]) floors(f, g, e, ts);
  corner(p, f, g); shopFronts(p, f, g);
  for (const [e, t] of [[NORTH, 0.2], [NORTH, 17.4], [WEST, 3.75], [WEST, 32.1]]) f.drain(e, t, p.ground(...at(e, t, 0.2)), EAVES - 0.4, { out: 0.08, hex: PIPE });
  roof(p, f);
}

/** The three upper floors: a straight ledge over the first row, a gable over the second, the third without a frame. */
function floors(f, g, e, ts) {
  const F = front(f, e), G = front(g, e), m = e.len / 2;
  F.block(m, e.len, LEDGE - 0.12, LEDGE + 0.08, 0.28, CREAM); F.block(m, e.len, LEDGE - 0.75, LEDGE - 0.12, 0.06, CREAM); F.block(m, e.len, 4.88, 5, 0.12, CREAM);
  F.block(m, e.len, 14.42, 14.62, 0.1, CREAM); corbels(g, e, 14.62, CREAM, { pitch: 0.62, w: 0.22, h: 0.2, d: 0.26 }); F.block(m, e.len, 14.82, EAVES, 0.36, CREAM);
  for (const t of ts) {
    for (const [y, h] of [[5.1, 2.3], [9.1, 2.25]]) {
      F.window(t, y, 1.08, h, PANE); G.block(t, 1.02, y + h * 0.72, y + h * 0.72 + 0.07, 0.03, SASH); // the bar under the upper light
      G.block(t, 1.95, y - 0.2, y - 0.05, 0.22, CREAM); for (const s of [-1, 1]) G.block(t + s * 0.78, 0.2, y - 0.45, y - 0.2, 0.16, CREAM);
      F.block(t, 1.6, y + h + 0.1, y + h + 0.42, 0.13, CREAM); for (const s of [-1, 1]) G.block(t + s * 0.82, 0.2, y + h - 0.25, y + h + 0.42, 0.22, CREAM);
    }
    F.block(t, 2.05, 7.82, 8.02, 0.36, CREAM);
    f.pediment(...at(e, t), ...e.n, 1.75, 11.8, 0.62, 0.1, CREAM, CREAM, CREAM, 0.34);
    F.window(t, 13.05, 1.45, 1.15, { frame: SASH, bar: SASH, fw: 0.08, out: 0.03, depth: 0.16, bars: [1, 0] });
  }
}

/** The cut corner: the windows of two floors in one tall frame of pilasters under a gable. */
function corner(p, f, g) {
  const F = front(f, CORNER), G = front(g, CORNER), t = CORNER.len / 2;
  for (const [y, h, top] of [[5.1, 2.4, 8.75], [9.35, 2.3, 12.35]]) {
    F.window(t, y, 1.5, h, { ...PANE, frame: SASH, fw: 0.09, out: 0.24, proud: 0.2 }); G.block(t, 1.42, y + h * 0.7, y + h * 0.7 + 0.07, 0.05, SASH);
    for (const s of [-1, 1]) { F.block(t + s * 1.12, 0.52, y - 0.55, y + h + 0.15, 0.2, CREAM); F.block(t + s * 1.12, 0.4, y - 0.05, y + h - 0.2, 0.3, CREAM); G.block(t + s * 1.12, 0.6, y + h - 0.2, y + h + 0.12, 0.38, CREAM); G.block(t + s * 1.12, 0.6, y - 0.6, y - 0.05, 0.34, CREAM); }
    F.block(t, 2.8, y + h + 0.12, top - 0.2, 0.32, CREAM); F.block(t, 3.1, top - 0.2, top, 0.55, CREAM);
  }
  f.pediment(...at(CORNER, t), ...CORNER.n, 2.6, 12.35, 0.85, 0.1, CREAM, CREAM, paint('#8f9a98', 0), 0.55);
  F.window(t, 13.25, 1.6, 1.05, { frame: SASH, bar: SASH, fw: 0.08, out: 0.03, depth: 0.16, bars: [1, 0] });
  F.door(t, 2.75, 1.1, { frame: FRAME, bar: FRAME, glass: FRAME, bars: [0, 1], door: true, panes: true, depth: 0.5, fw: 0.08, out: 0.05 });
  f.pediment(...at(CORNER, t), ...CORNER.n, 1.4, 3, 0.45, 0.1, CREAM, CREAM, CREAM, 0.25);
}

/** Large panes between pillars of rough stone; the way in to the stairs under a round arch. */
function shopFronts(p, f, g) {
  const glass = { frame: FRAME, bar: FRAME, fw: 0.09, out: 0.04, depth: 0.32, bars: [0, 0], lit: 0.9 }, HEAD = 3.35;
  const sides = [
    [NORTH, [[2.3, 2.25], [6, 2.25], [11.9, 2.25], [15.65, 2.3], [19, 1.95]], [4.2, 13.75], 8.95, [0.57, 7.6, 10.3, 17.45, 20.3]],
    [WEST, [[1.9, 1.9], [5.6, 2.3], [12.6, 2.3], [19.6, 2.3], [26.6, 2.3], [30.1, 2.3]], [9.1, 23.1], 16.1, [0.45, 3.75, 7.35, 10.85, 14.35, 17.85, 21.35, 24.85, 28.35, 32.1]],
  ];
  for (const [e, panes, doors, gate, pillars] of sides) {
    const F = front(f, e), G = front(g, e), low = (t) => p.ground(...at(e, t, 0.4));
    for (const [t, w] of panes) { const y = low(t) + 0.35; F.window(t, y, w, HEAD - y, glass); }
    for (const t of doors) F.door(t, HEAD, 0.95, { ...glass, glass: FRAME, bars: [0, 2], door: true, panes: true, depth: 0.5 });
    F.door(gate, 3.45, 1.5, { frame: CREAM, bar: WOOD, glass: WOOD, arch: true, bars: [1, 1], door: true, panes: true, fw: 0.16, out: 0.08, depth: 0.4 });
    for (const t of pillars) for (let y = low(t) - 0.2, i = 0; y < 3.3; y += 0.46, i++) { const top = Math.min(y + 0.42, 3.42); (i < 2 ? F : G).block(t, i % 2 ? 0.62 : 0.74, y, top, i % 2 ? 0.1 : 0.16, STONE); }
    F.block(e.len / 2, e.len, 3.42, 3.52, 0.12, JOINT);
  }
}

/** Steep sheet towards both streets, a flatter slope to the ridge, and down again to the yard; behind the yard one more wing with a plant room. */
function roof(p, f) {
  const O = 0.42, K = 1.5, R = 6; // the eaves' overhang; how far in the steep part ends, and the ridge
  const line = (d) => { const k = d * 0.4142; return [[X1, d], [Math.min(3.47, k), d], [X0 + d, Math.max(6, Z0 + k)], [X0 + d, Z1]]; }; // the eaves moved in by d
  const low = line(-O).map(([x, z], i) => (i === 1 ? [-O * 0.42, -O] : i === 2 ? [X0 - O, Z0 - O * 0.42] : [x, z])), mid = line(K).map(([x, z], i) => (i === 2 ? [x, Z0 + K * 0.42] : [x, z])), top = [[X1, R], [X0 + R, R], [X0 + R, R], [X0 + R, Z1]];
  const strip = (a, y0, b, y1) => { for (let i = 0; i < 3; i++) { const n = [N, CUT, W][i]; f.quad(ROOF, V(a[i], y0), V(a[i + 1], y0), V(b[i + 1], y1), V(b[i], y1), [n[0], 1, n[1]]); } };
  strip(low, EAVES, mid, BREAK); strip(mid, BREAK, top, RIDGE);
  for (let i = 0; i < 3; i++) f.quad(SEAM, V(low[i], EAVES - 0.1), V(low[i + 1], EAVES - 0.1), V(low[i + 1], EAVES + 0.06), V(low[i], EAVES + 0.06), [[...N], [...CUT], [...W]].map(([a, b]) => [a, 0, b])[i]);
  // Down to the yard.
  const YARD = 16;
  f.quad(ROOF, V([X1, R], RIDGE), V([X0 + R, R], RIDGE), V([9.1, 14.6], YARD), V([20.46, 14.6], YARD), [0, 1, 1]);
  f.quad(ROOF, V([X0 + R, R], RIDGE), V([X0 + R, Z1], RIDGE), V([9.15, Z1], YARD), V([9.15, 14.55], YARD), [1, 1, 0]);
  for (const [a, b, n] of [[[20.46, 14.55], [9.1, 14.55], [0, 0, 1]], [[9.1, 14.55], [9.1, 27.7], [1, 0, 0]]]) f.quad(BRICK, V(a, EAVES), V(b, EAVES), V(b, YARD), V(a, YARD), n);
  // The wing behind the yard, its roof against the higher houses.
  f.quad(ROOF, V([X0 + R, 27.4], EAVES), V([20.3, 27.4], EAVES), V([20.3, 29.2], BREAK + 0.4), V([X0 + R, 29.2], BREAK + 0.4), [0, 1, -1]);
  f.quad(ROOF, V([X0 + R, 29.2], BREAK + 0.4), V([20.3, 29.2], BREAK + 0.4), V([20.3, Z1], REAR), V([X0 + R, Z1], REAR), [0, 1, -1]);
  f.quad(ROOF, V([X0, Z1], EAVES), V([X0 + K, Z1], BREAK), V([X0 + R, Z1], RIDGE), V([X0 + R, Z1], EAVES), S3); f.quad(ROOF, V([X0 + R, Z1], EAVES), V([20.3, Z1], EAVES), V([20.3, Z1], REAR), V([X0 + R, Z1], REAR), S3);
  f.tri(ROOF, V([X0 + R, 29.2], BREAK + 0.4), V([X0 + R, Z1], REAR), V([X0 + R, Z1], RIDGE), [-1, 0, 0]);
  p.block(9.2, 17.4, 18, 22.6, 30.6, 34.8, ROOF); f.block(13.3, 30.6, ...N, 6.4, 20.3, 22.1, 0.05, DARK);
  p.block(9.1, 20.4, 7.6, 7.8, 14.55, 27.7, GLAZED); // glass over the yard
  // Dormers.
  for (const [e, ts] of [[NORTH, AXES], [CORNER, [CORNER.len / 2]], [WEST, FREDS]]) for (const t of ts) { const [x, z] = at(e, t, -0.12); f.dormer(x, z, ...e.n, 15.55, 1.5, 1.75, 1.4, ROOF, ROOF, { frame: SEAM, bar: SASH, bars: [1, 0], rise: 0.35, sill: 0.2, trim: 0.5, fw: 0.06, depth: 0 }); }
  for (const x of [11.5, 14.6, 17.7]) f.dormer(x, 28, ...N, 15.6, 1.4, 1.7, 1.4, ROOF, ROOF, { frame: SEAM, bar: SASH, bars: [1, 0], rise: 0.35, sill: 0.2, trim: 0.4, fw: 0.06, depth: 0 });
}
const V = ([x, z], y) => [x, y, z], S3 = [0, 0, 1];
