// Smålandsstugan in Slottsskogen and what stands round it: the cottage from Långaryd, its storehouse, the goats' shed, a shed for tools and the bell tower.
// Outlines from the map, where the tower's is that of its struts. Roofs, chimney, flagpole and well from the city's aerial photo of 2025; walls, windows and doors from
// photos of every side (looked at only). The heights are measured in those photos, the tower's also by its shadow. docs/reference/korsvagen-liseberg-orgryte.md.
// Guesses: the tool shed's walls, the inside of the bell tower. The fence is in park-fences.json. Local frames: x along the ridge.
import { paint } from '../../core/landmark-kit.js';
import { hash01 } from '../../core/geo.js';
import { along, board, DOWN, field, ledge, range, UP } from './boards.js';
import { beam, edges, rect } from './facade.js';
import { chimney, corners, FIELDSTONE, flagpole, gabled, logs, turfed, wallBoard } from './old-timber.js';
import { leaves } from './planters.js';
import { capitals } from './stroke-letters.js';

const TAR = paint('#46392f', 'battens'), TAR_BOARD = paint('#3b3028', 0), PLINTH = paint('#b5b0a4', 0), TILE = paint('#a8603f', 'tile'), LIME = paint('#dedbd2', 0), IRON = paint('#25272a', 0), SLATE = paint('#6b6d6e', 'step');
const BLUE = paint('#4a6a94', 0), PALE_BLUE = paint('#8ea6bb', 0), OLD_DOOR = paint('#4a4038', 'wood'), LATH = paint('#2c2520', 0);
const LOG = ['#5b4636', '#64503f', '#523f31', '#6b5644'].map((h) => paint(h, 0)), PLANK = paint('#55402f', 'wood'), GREY = paint('#8a8278', 'wood'), EAVES = paint('#77695a', 0);
const FALU = paint('#83402f', 0), FALU_DARK = paint('#5f2d22', 0), SHINGLE = paint('#6f3528', 0), HOLLOW = paint('#2a1a16', 0);
const WHITE = paint('#e4e3dc', 0), POLE = paint('#a89a83', 0), HOPS = ['#8a9a48', '#a3ad58', '#748840'].map((h) => paint(h, 0)), SHEETING = paint('#4c4a46', 0);

const JOINT = -1.6, HIGH = { x: [-8.5, JOINT], z: [-3.37, 3.37], eave: 4, ridge: 5.75 }, LOW = { x: [JOINT, 8.5], z: [-3.37, 3.37], eave: 2.2, ridge: 3.9 };
const ROWS = [-1.62, 0, 1.5], FEET = [...ROWS.flatMap((x) => [[x, 3.8, x, 1.55], [x, -3.8, x, -1.55]]), [4.2, -0.3, 2.05, -0.15], [-4.2, 0.1, -2.1, 0]], POSTS = ROWS.map((x) => [x, 0]); // the tower's struts: foot and head; its posts
const FLAG = [-3.4, 11.4], ARCH = [10.2, 5.4], WELL = [[4.3, -3.4], [5.6, 0.2]], HOP_POLES = [[-2.5, 3.5], [-0.9, 3.6], [2.6, 3.5], [3.5, 3.3]];
const peg = ([x, z], r = 0.12) => rect(x - r, x + r, z - r, z + r);

export default [
  { name: 'Smålandsstugan', at: [-1070.1, 2340.7], origin: [-1070.1, 2340.7], heading: -57.7, door: [-2.9, 3.9], fine: true, build: cottage, fences: [peg(FLAG), rect(ARCH[0] - 0.05, ARCH[0] + 0.05, ARCH[1] - 0.55, ARCH[1] + 0.55)] },
  { name: 'Storehouse at Smålandsstugan', at: [-1083.7, 2339.5], origin: [-1083.7, 2339.5], heading: 27.6, door: [0.9, 3.2], fine: true, build: storehouse, fences: [...HOP_POLES.map((p) => peg(p, 0.08)), peg(WELL[0], 0.2), peg(WELL[1], 0.6)] },
  { name: 'Goat shed at Smålandsstugan', at: [-1063.3, 2329.3], origin: [-1063.35, 2329.35], heading: -59.7, door: [2.6, 0], fine: true, build: goatShed },
  { name: 'Tool shed at Smålandsstugan', at: [-1089.8, 2334.6], origin: [-1089.8, 2334.6], heading: -121, door: [2.6, 0], build: toolShed },
  { name: 'Bell tower in Slottsskogen', at: [-1072.9, 2312.5], origin: [-1073.65, 2312.8], heading: 14.4, door: [0, 0], open: true, tall: 16, fine: true, build: tower, solids: [...FEET.map(([x, z]) => peg([x, z], 0.4)), ...POSTS.map((p) => peg(p, 0.33))] },
];

/** A small window with a pale frame, `n` x `m` panes, and a dark board over and under it. */
function pane(f, x, z, nx, nz, y, w, h, bars, frame = PALE_BLUE, board = TAR_BOARD) {
  f.fine.window(x, z, nx, nz, y, w, h, { frame, fw: 0.05, out: 0.05, depth: 0.08, bars, thick: 0.014, lit: 0.6 });
  for (const v of [y - 0.13, y + h + 0.06]) f.fine.block(x, z, nx, nz, w + 0.26, v, v + 0.07, 0.1, board);
}
/** A door of boards: `y` = its foot, with a frame and a latch. */
function planks(f, x, z, nx, nz, y, w, h, hex, frame) {
  const P = wallBoard(x, z, nx, nz);
  ledge(f.fine, P, frame, -w / 2 - 0.09, w / 2 + 0.09, y, y + h + 0.09, 0.05); field(f.fine, P, hex, -w / 2, w / 2, y, y + h, 0.055);
  for (const t of range(4)) field(f.fine, P, LATH, -w / 2 + ((t + 1) * w) / 5 - 0.008, -w / 2 + ((t + 1) * w) / 5 + 0.008, y, y + h, 0.057);
  ledge(f.fine, P, IRON, w / 2 - 0.16, w / 2 - 0.1, y + h * 0.48, y + h * 0.58, 0.1, 0.05);
}

function cottage(p, f, drop, ground) {
  const foot = -drop - 0.3, [z0, z1] = HIGH.z;
  gabled(f, { ...HIGH, foot, wall: TAR, roof: TILE, verge: TAR_BOARD, over: 0.35, ends: [0.4, 0.15], thick: 0.12 });
  const turf = gabled(f, { ...LOW, foot, wall: TAR, roof: TAR_BOARD, verge: TAR_BOARD, over: 0.35, ends: [0, 0.45], thick: 0.2 });
  turfed(f, { ...turf, from: [JOINT + 0.02, turf.from[1]] }, 3, { tall: 0.42, dense: 9 });
  const [hx0, hx1] = HIGH.x, [lx0, lx1] = LOW.x;
  corners(f, rect(hx0, hx1, z0, z1), foot, HIGH.eave, 0.16, TAR_BOARD);
  for (const s of [-1, 1]) { const z = s > 0 ? z1 : z0; f.block((lx0 + lx1) / 2 - 0.4, z, 0, s, 0.17, foot, LOW.eave, 0.05, TAR_BOARD); f.block(lx1 - 0.08, z, 0, s, 0.16, foot, LOW.eave, 0.05, TAR_BOARD); }
  for (const z of [z0, z1]) f.block(lx1, z - Math.sign(z) * 0.08, 1, 0, 0.16, foot, LOW.eave, 0.05, TAR_BOARD);
  // The whitewashed foot: under the low half all round, under the high one only to the east.
  f.band(rect(lx0 + 0.02, lx1, z0, z1), foot, 0.02, 0.03, PLINTH); f.block((hx0 + hx1) / 2, z0, 0, -1, hx1 - hx0, foot, ground(-5, z0) + 0.22, 0.03, PLINTH);
  chimney(f, -0.85, -0.45, 3, 6.75, [0.78, 0.7], [0.5, 0.42], LIME, IRON);

  // Towards the yard: the old door, a window above and beside it, a small one in the low half.
  for (const x of [-7.05, -3.65]) pane(f, x, z1, 0, 1, 2.95, 0.55, 0.55, [2, 1]);
  pane(f, -7.05, z1, 0, 1, 1.05, 0.72, 0.62, [3, 2]); pane(f, 1.3, z1, 0, 1, 1.05, 0.6, 0.45, [2, 1]);
  planks(f, -2.75, z1, 0, 1, 0.16, 0.85, 1.85, OLD_DOOR, TAR_BOARD);
  const P = wallBoard(-2.75, z1, 0, 1); // laths laid crosswise over it
  for (const [a, b, s] of range(6).flatMap((i) => [[i * 0.3, 0, 1], [i * 0.3, 0, -1]])) { const y = 0.25 + a + b, q = (t) => P(t, y + s * t * 0.7 + (s > 0 ? 0.1 : 0.1), 0.062); f.fine.quad(LATH, q(-0.4), q(0.4), P(0.4, q(0.4)[1] + 0.03, 0.062), P(-0.4, q(-0.4)[1] + 0.03, 0.062), P.n); }
  p.steps(-2.75, z1, 0, 1, 1.3, 0.16, 0.6);
  // Behind: the blue door between two small windows, reached by slates.
  const step = ground(-3.6, z0 - 0.4) + 0.24;
  planks(f, -3.6, z0, 0, -1, step, 0.88, 1.8, BLUE, PALE_BLUE);
  p.box(1.5, 0.5, 0.75, SLATE, -3.6, step - 0.27, z0 - 0.37); p.box(1.2, 0.5, 0.5, SLATE, -3.5, step - 0.4, z0 - 0.95);
  for (const x of [-2.75, -4.5]) pane(f, x, z0, 0, -1, step + 0.85, 0.42, 0.45, [1, 1]);
  pane(f, -7, z0, 0, -1, step + 0.45, 0.55, 0.65, [1, 1]);
  for (const x of [-3.6, -7]) pane(f, x, z0, 0, -1, 2.95, 0.55, 0.72, [1, 1]);
  for (let i = 0; i < 6; i++) { const x = -2.4 + i * 0.95, z = z0 - 1.35 - 0.12 * (i % 2), y = ground(x, z); p.box(0.62, 0.1, 0.42, SLATE, x, y + 0.01, z); }
  pane(f, hx0, 1.05, -1, 0, 2.95, 0.72, 0.72, [2, 1]);
  for (const z of [-1.4, 1.4]) pane(f, lx1, z, 1, 0, 0.75, 1.02, 0.98, [4, 4], PALE_BLUE);
  yard(p, f, ground);
}

/** The flagpole on the lawn, and the sign by the gate: an arch of iron with the cottage's name. */
function yard(p, f, ground) {
  flagpole(p, ...FLAG, ground(...FLAG), 10.5, WHITE, IRON);
  const [x, z] = ARCH, y = ground(x, z) + 0.95, R = 0.62, at = (q, r) => [x, y + 0.35 + Math.sin(q) * r, z - Math.cos(q) * r], bar = (a, b, w, hex = IRON) => beam(p, a, b, w, hex);
  bar([x, y - 1.1, z], [x, y + 0.02, z], 0.05); bar([x, y, z - R], [x, y, z + R], 0.035, WHITE);
  for (let i = 0; i < 14; i++) { const q = -0.6 + (i * 4.34) / 14; bar(at(q, R), at(q + 4.34 / 14, R), 0.035); }
  for (const s of [-1, 1]) bar([x, y - 0.45, z], [x, y - 0.05, z + s * 0.5], 0.03);
  [...'SMÅLANDSSTUGAN'].forEach((c, i) => { // standing on the arch, one after the other, read from the path in the south
    const q = Math.PI + 0.35 - ((i + 0.5) * (Math.PI + 0.7)) / 14, o = at(q, R + 0.05), cs = Math.cos(q - Math.PI / 2), sn = Math.sin(q - Math.PI / 2);
    for (const s of [1]) capitals(f.fine, (u, v, d) => [x + s * d, o[1] + v * cs + u * sn, o[2] - u * cs + v * sn], c, 0.026, 0.012, IRON);
  });
  capitals(f.fine, (u, v, d) => [x + d, y + 0.05 + v, z - u], 'ÅR 1750', 0.03, 0.012, WHITE);
}

function storehouse(p, f, drop, ground) {
  const x = [-3.17, 3.17], z = [-2.2, 2.2], floor = 0.42, eave = 2.55, ring = rect(...x, ...z);
  const roof = gabled(f, { x, z, foot: floor, eave, ridge: 3.75, wall: LOG[2], roof: EAVES, verge: EAVES, over: 0.55, ends: [0.55, 0.55], thick: 0.18 });
  logs(f, ring, floor, eave - 0.02, 5, LOG);
  turfed(f, roof, 8, { tall: 0.16, dense: 9 });
  for (const s of [-1, 1]) for (const k of range(2)) { const a = 1.62 - k * 0.8, y = eave + 0.03 + k * 0.42; f.block(s * x[1], 0, s, 0, 2 * a, y, y + 0.39, 0.06, LOG[k + 1]); } // the gables, of shorter logs
  for (const [a, c] of [[-1, -1], [1, -1], [1, 1], [-1, 1], [0, 1], [0, -1]]) { const u = a * 2.85, v = c * 1.95, y = ground(u, v); f.walls(rect(u - 0.5, u + 0.5, v - 0.4, v + 0.4), y - 0.4, floor, FIELDSTONE); } // it stands on heaps of stone
  f.walls(rect(-2.9, 2.9, -1.95, 1.95), -drop - 0.4, floor, HOLLOW); f.quad(HOLLOW, ...ring.map(([a, c]) => [a, floor, c]), DOWN);
  const P = board([0, z[1]], [1, 0], [0, 1]), y0 = floor + 0.12, y1 = 2.28; // two doors beside each other between broad posts, the right one with a rounded head
  for (const [a, b] of [[-0.45, 1.98]]) ledge(f, P, LOG[1], a, b, floor, y0, 0.16);
  for (const t of [-0.45, 0.72, 1.82]) ledge(f, P, LOG[3], t, t + 0.17, floor, y1 + 0.08, 0.15);
  ledge(f, P, LOG[1], -0.45, 1.99, y1, y1 + 0.17, 0.15);
  for (const [a, b] of [[-0.28, 0.72], [0.89, 1.82]]) { field(f, P, PLANK, a, b, y0, y1, 0.1); for (const k of [1, 2, 3]) field(f.fine, P, HOLLOW, a + ((b - a) * k) / 4 - 0.008, a + ((b - a) * k) / 4 + 0.008, y0, y1, 0.105); }
  for (const [t, s] of [[0.89, 1], [1.82, -1]]) f.tri(LOG[3], P(t, y1, 0.12), P(t + s * 0.3, y1, 0.12), P(t, y1 - 0.3, 0.12), P.n);
  for (const y of [y0 + 0.35, y1 - 0.4]) ledge(f.fine, P, IRON, 0.95, 1.55, y, y + 0.05, 0.115, 0.1);
  for (const k of range(4)) { const y = floor - 0.02 - k * 0.12, c = z[1] + 0.25 + k * 0.3; if (y > ground(0.8, c) - 0.05) { p.box(2.4 + k * 0.15, 0.06, 0.29, GREY, 0.8, y, c + 0.1); } } // steps of broad planks
  // Poles for hops, and the well: a forked post with a long pole that lifts the bucket.
  HOP_POLES.forEach(([a, c], i) => { const y = ground(a, c), tall = 4.2 + 0.4 * hash01(i); p.cyl(0.02, 0.035, tall + 0.4, 6, POLE, a, y + tall / 2 - 0.2, c); leaves(f, i === 1 ? 20 : 95, [a, y + 0.1, c], i === 1 ? 0.7 : tall * 0.86, () => 0.12, 0.13, HOPS, i * 50); });
  const [[a, c], [u, v]] = WELL, y = ground(a, c), w = ground(u, v), l = Math.hypot(u - a, v - c), dir = [(u - a) / l, (v - c) / l], tip = [u, w + 4.5, v], top = y + 2.5, rise = (tip[1] - top) / l;
  beam(p, [a, y - 0.3, c], [a, top + 0.15, c], 0.2, LOG[3]); beam(p, [a, top - 0.35, c], [a - dir[1] * 0.25, top + 0.3, c + dir[0] * 0.25], 0.13, LOG[3]);
  beam(p, [a - dir[0] * 1.9, top - rise * 1.9, c - dir[1] * 1.9], tip, 0.12, POLE); beam(p, tip, [u, w + 0.5, v], 0.04, POLE);
  f.walls(rect(u - 0.55, u + 0.55, v - 0.5, v + 0.5), w - 0.3, w + 0.42, GREY); f.quad(PLANK, [u - 0.62, w + 0.62, v - 0.55], [u + 0.62, w + 0.62, v - 0.55], [u + 0.62, w + 0.42, v + 0.55], [u - 0.62, w + 0.42, v + 0.55], UP);
}

/** x points south, to the gable with the door; the lean-to is on the east side. */
function goatShed(p, f, drop, ground) {
  const foot = -drop - 0.5, x = [-2.37, 2.37], z = [-1.57, 1.57], eave = 1.75, ridge = 2.85, out = [-3.02, -1.57], low = 1.25;
  gabled(f, { x, z, foot, eave, ridge, wall: TAR, roof: SHEETING, verge: TAR_BOARD, over: 0.3, ends: [0.3, 0.4], thick: 0.08 });
  corners(f, rect(...x, ...z), foot, eave, 0.13, TAR_BOARD);
  const lean = rect(-1.07, 2.15, ...out), up = 2.02, roofAt = (c) => low + ((c - out[0]) / (out[1] - out[0])) * (up - low);
  for (const e of edges(lean)) f.quad(TAR, [e.a[0], foot, e.a[1]], [e.b[0], foot, e.b[1]], [e.b[0], roofAt(e.b[1]), e.b[1]], [e.a[0], roofAt(e.a[1]), e.a[1]], [e.n[0], 0, e.n[1]]);
  const a = -1.3, b = 2.4, c0 = out[0] - 0.3, c1 = -1.35, lid = (d) => [[a, roofAt(c0) + d, c0], [b, roofAt(c0) + d, c0], [b, roofAt(c1) + d, c1], [a, roofAt(c1) + d, c1]], over = lid(0.1), under = lid(0);
  f.quad(SHEETING, ...over, UP); f.quad(TAR_BOARD, ...under, DOWN);
  for (const [i, k, n] of [[0, 1, [0, 0, -1]], [1, 2, [1, 0, 0]], [3, 0, [-1, 0, 0]]]) f.quad(TAR_BOARD, under[i], under[k], over[k], over[i], n);
  for (let i = 0; i < 16; i++) { const t = x[0] - 0.25 + i * 0.335; for (const s of [-1, 1]) if (s > 0 || t < a || t > b) f.fine.quad(TAR_BOARD, [t, eave + 0.09 - 0.21, s * 1.87], [t + 0.04, eave + 0.09 - 0.21, s * 1.87], [t + 0.04, ridge + 0.09, 0], [t, ridge + 0.09, 0], UP); } // strips over the joints of the roof
  for (let i = 0; i < 11; i++) { const t = a + 0.1 + i * 0.335; f.fine.quad(TAR_BOARD, [t, roofAt(c0) + 0.115, c0], [t + 0.04, roofAt(c0) + 0.115, c0], [t + 0.04, roofAt(c1) + 0.115, c1], [t, roofAt(c1) + 0.115, c1], UP); }
  const y = ground(2.6, 0.1) + 0.12;
  planks(f, x[1], 0.1, 1, 0, y, 0.8, 1.2, OLD_DOOR, TAR_BOARD); pane(f, x[1], 0.1, 1, 0, y + 1.42, 0.62, 0.42, [1, 1], TAR_BOARD); pane(f, 2.15, -2.2, 1, 0, y + 0.72, 0.62, 0.42, [2, 0], TAR_BOARD);
}

function toolShed(p, f, drop) {
  const foot = -drop - 0.4, x = [-2.3, 2.3], z = [-2.05, 2.05];
  gabled(f, { x, z, foot, eave: 1.9, ridge: 2.65, wall: TAR, roof: SHEETING, verge: TAR_BOARD, over: 0.25, ends: [0.2, 0.3], thick: 0.08 });
  corners(f, rect(...x, ...z), foot, 1.9, 0.13, TAR_BOARD);
  for (const s of [-1, 1]) f.block(x[1], s * 0.52, 1, 0, 1, 0.08, 1.85, 0.05, OLD_DOOR);
}

/** Struts lean on three posts from both sides, and one at each end; the bells hang under the hood. x points east, the rows of struts run north and south. */
function tower(p, f, drop, ground) {
  const EAVES = 10.4, HEAD = 10.9, BREAK = 12.75, HALF = 2.95, NECK = 1.98;
  const slab = (hex, line, [x0, y0, z0], [x1, y1, z1], a, b) => { // a boxed strut: `a` across, `b` deep
    const along = Math.abs(x1 - x0) < Math.abs(z1 - z0), [u, v] = along ? [a / 2, b / 2] : [b / 2, a / 2], ring = (x, y, z) => [[x - u, y, z - v], [x + u, y, z - v], [x + u, y, z + v], [x - u, y, z + v]], lo = ring(x0, y0, z0), hi = ring(x1, y1, z1);
    [[0, 0, -1], [1, 0, 0], [0, 0, 1], [-1, 0, 0]].forEach((n, i) => {
      const k = (i + 1) % 4, wide = i % 2 ? 2 * v : 2 * u, q = (list, t) => list[i].map((c, j) => c + (list[k][j] - c) * t + n[j] * 0.004);
      f.quad(hex, lo[i], lo[k], hi[k], hi[i], n);
      for (const t of wide > 0.5 ? [0.25, 0.5, 0.75] : [0.5]) f.fine.quad(line, q(lo, t - 0.007 / wide), q(lo, t + 0.007 / wide), q(hi, t + 0.007 / wide), q(hi, t - 0.007 / wide), n);
    });
  };
  for (const [x, z, u, v] of FEET) { slab(FALU, FALU_DARK, [x, ground(x, z) - 0.3, z], [u, HEAD, v], 0.7, 0.52); f.walls(rect(x - 0.48, x + 0.48, z - 0.42, z + 0.42), ground(x, z) - 0.6, ground(x, z) + 0.12, FIELDSTONE); }
  for (const [x, z] of POSTS) { // clad with shingles, row on row
    const y = ground(x, z) - 0.3; f.walls(rect(x - 0.24, x + 0.24, z - 0.24, z + 0.24), y, HEAD, SHINGLE);
    for (let v = y + 0.3; v < HEAD - 0.3; v += 0.27) f.fine.band(rect(x - 0.24, x + 0.24, z - 0.24, z + 0.24), v, v + 0.035, 0.025, FALU_DARK);
  }
  for (const x of ROWS) for (const [y, half] of [[7.2, 2.3], [3.6, 2.95]]) p.box(0.14, 0.24, 2 * half, FALU_DARK, x + 0.34, y, 0);
  p.box(3.9, 0.26, 0.2, FALU_DARK, 0, 7.5, 0.35); p.box(4.2, 0.3, 0.3, FALU_DARK, 0, HEAD - 0.4, 1.2); p.box(4.2, 0.3, 0.3, FALU_DARK, 0, HEAD - 0.4, -1.2);
  for (const s of [-1, 1]) for (const t of [-1.7, 0, 1.7]) { beam(p, [t, 9.1, s * 1.75], [t * 1.25, EAVES + 0.1, s * 2.7], 0.13, FALU); beam(p, [s * 1.95, 9.1, t * 0.8], [s * 2.7, EAVES + 0.1, t * 1.25], 0.13, FALU); }
  // The hood: a skirt of boards with a strip over every joint, dark inside, a low cap that sweeps up to the ball, and the cock.
  const square = (r) => rect(-r, r, -r, r), sides = [[0, -1], [1, 0], [0, 1], [-1, 0]];
  f.slope(square(HALF), square(NECK), EAVES, BREAK, FALU); f.walls(square(HALF), EAVES - 0.07, EAVES, FALU_DARK);
  for (const [nx, nz] of sides) {
    const P = (t, r, y, d) => [-nz * t + nx * (r + d), y, nx * t + nz * (r + d)];
    f.quad(HOLLOW, P(-HALF, HALF, EAVES, -0.06), P(HALF, HALF, EAVES, -0.06), P(NECK, NECK, BREAK, -0.06), P(-NECK, NECK, BREAK, -0.06), [-nx, -0.5, -nz]);
    for (let i = 0; i <= 18; i++) { const t = i / 9 - 1; f.fine.quad(i % 9 ? FALU_DARK : FALU, P(t * HALF - 0.028, HALF, EAVES - 0.05, 0.025), P(t * HALF + 0.028, HALF, EAVES - 0.05, 0.025), P(t * NECK + 0.028, NECK, BREAK, 0.025), P(t * NECK - 0.028, NECK, BREAK, 0.025), [nx, 0.4, nz]); }
  }
  f.quad(HOLLOW, ...square(NECK).map(([a, c]) => [a, BREAK - 0.05, c]), DOWN);
  const SWEEP = [[NECK + 0.16, BREAK - 0.05], [1.45, 13.12], [0.95, 13.45], [0.55, 13.82], [0.28, 14.22], [0.1, 14.7]];
  f.walls(square(SWEEP[0][0]), BREAK - 0.12, BREAK - 0.05, FALU_DARK); f.quad(FALU_DARK, ...square(SWEEP[0][0]).map(([a, c]) => [a, BREAK - 0.12, c]), DOWN);
  SWEEP.slice(1).forEach(([r, y], i) => { f.slope(square(SWEEP[i][0]), square(r), SWEEP[i][1], y, FALU); f.fine.band(square(r), y - 0.02, y + 0.02, 0.012, FALU_DARK); });
  p.ball(0.2, IRON, 0, 14.85, 0); p.cyl(0.02, 0.025, 1.4, 6, IRON, 0, 15.6, 0); p.box(0.7, 0.03, 0.03, IRON, 0, 15.75, 0);
  const cock = [[-0.3, 0.05], [-0.42, 0.42], [-0.2, 0.5], [-0.12, 0.2], [0.1, 0.22], [0.16, 0.5], [0.3, 0.5], [0.4, 0.4], [0.28, 0.36], [0.24, 0.1], [0.05, -0.05], [-0.15, -0.05]];
  for (const s of [-1, 1]) for (let i = 0; i < cock.length; i++) { const [a, b] = cock[i], [c, d] = cock[(i + 1) % cock.length]; f.tri(IRON, [a, 16.35 + b, s * 0.01], [c, 16.35 + d, s * 0.01], [0.02, 16.35 + 0.1, s * 0.01], [0, 0, s]); }
}
