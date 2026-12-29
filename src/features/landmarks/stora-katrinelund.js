// Stora Katrinelund (1269,350), the white wooden manor by Ullevi: main house, two wings round a gravel yard, a granary on stone posts and a
// round cistern of brick between timbers. Read off ten photographs of 2007 in the national heritage board's archive (looked at only, see
// docs/reference/stora-katrinelund.md), the aerial photo of 2025 and the survey's outlines. Guesses: the wings' outer long sides, the
// southern end of the western wing's yard front, the manor's gables, which sides of the cistern have doors.
// Local frames: x east, z south, y = 0 at the ground floor. The three houses of the yard stand almost square to each other.
import { paint } from '../../core/landmark-kit.js';
import { edges, rect, threshold } from './facade.js';

const WHITE = paint('#d9dad5', 'battens'), TRIM = paint('#e4e4df', 0), RUBBLE = paint('#8a8378', 'rubble'), STONE = paint('#9b968c', 'granite');
const SASH = paint('#8d9b88', 0), SASH_WHITE = paint('#dfe0da', 0), DOOR = paint('#8794a3', 'wood'), GREEN = paint('#7d8f7c', 'wood'), DARK_GREEN = paint('#35493c', 'wood');
const SLATE = paint('#5d5c58', 'tile'), OLD_TILE = paint('#86604a', 'tile'), ORANGE = paint('#bd6a3c', 'tile'), PATINA = paint('#7fa494', 0), POT = paint('#97805f', 'brick'), IRON = paint('#26282a', 0);
const BRICK = paint('#b26c4e', 'brick'), TIMBER = paint('#c3c2ba', 0), FELT = paint('#4b4e50', 0), BLACK = paint('#2b2723', 'wood'), PANE = paint('#59646a', 'pane');

const UP = [0, 1, 0], N3 = ([x, z]) => [x, 0, z];
/** The point `t` metres along a wall of rect(), from its left end as seen from outside, `out` metres proud. */
const spot = (e, t, out = 0) => {
  const [nx, nz] = e.n, m = [(e.a[0] + e.b[0]) / 2, (e.a[1] + e.b[1]) / 2], u = t - e.len / 2;
  return [m[0] + nz * u + nx * out, m[1] - nx * u + nz * out];
};
const put = (f, e, t, y0, y1, w, d, hex) => f.block(...spot(e, t), ...e.n, w, y0, y1, d, hex);
/** Drainpipe at spot(e, t); f.drain() counts from the other end. */
const drain = (f, e, t, y0, y1, out) => f.drain(e, e.len - t, y0, y1, { out, hex: TRIM });
/** A sunk panel: the moulding round it. */
function panel(f, e, t, y, w, h) {
  for (const s of [-1, 1]) put(f, e, t + (s * w) / 2, y, y + h, 0.06, 0.05, TRIM);
  for (const v of [y, y + h]) put(f, e, t, v - 0.03, v + 0.03, w + 0.06, 0.05, TRIM);
}
/** A moulding along an arc, `r` wide and `ry` high from its middle, over `turn` radians from the right end. */
function arc(f, e, t, y, r, ry, turn, wide = 0.09, d = 0.05, hex = TRIM) {
  const n = 16, P = (a, k) => { const [x, z] = spot(e, t + Math.cos(a) * (r + k), d); return [x, y + Math.sin(a) * (ry + k), z]; };
  for (let i = 0; i < n; i++) { const a = (turn * i) / n, b = (turn * (i + 1)) / n; f.quad(hex, P(a, 0), P(b, 0), P(b, wide), P(a, wide), N3(e.n)); }
}
/** Casement with a moulded frame and a small cornice. */
const casement = (f, e, t, y, w, h, o = {}) => f.window(...spot(e, t), ...e.n, y, w, h, { frame: TRIM, bar: SASH, fw: 0.13, out: 0.06, bars: [1, 2], depth: 0.09, sill: 0.12, hood: 0.16, lit: 0.35, ...o });
/** Half-round window over a door or a window. */
const lunette = (f, e, t, y, w, o = {}) => f.window(...spot(e, t), ...e.n, y, w, w / 2 + 0.03, { arch: true, frame: TRIM, bar: SASH, fw: 0.09, out: 0.05, bars: [2, 0], depth: 0.08, lit: 0.2, ...o });
/** Boards along the verges of a gable, and their under edge. X = true: the ridge runs along x. */
function verges(f, x0, x1, z0, z1, y0, y1, over, hex) {
  const X = x1 - x0 > z1 - z0, [u0, u1, v0, v1] = X ? [x0, x1, z0, z1] : [z0, z1, x0, x1], m = (v0 + v1) / 2, P = (u, y, v) => (X ? [u, y, v] : [v, y, u]);
  for (const [u, s] of [[u0 - over - 0.02, -1], [u1 + over + 0.02, 1]]) for (const v of [v0 - over, v1 + over]) f.quad(hex, P(u, y0 - 0.2, v), P(u, y1 - 0.2, m), P(u, y1 + 0.05, m), P(u, y0 + 0.05, v), X ? [s, 0, 0] : [0, 0, s]); // and the board's other face, seen from below
  for (const [u, s] of [[u0 - over + 0.03, 1], [u1 + over - 0.03, -1]]) for (const v of [v0 - over, v1 + over]) f.quad(hex, P(u, y0 - 0.2, v), P(u, y1 - 0.2, m), P(u, y1 - 0.02, m), P(u, y0 - 0.02, v), X ? [s, 0, 0] : [0, 0, s]);
}
/** Gutter along an eave. */
const gutter = (f, a, b, n, y, hex) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); f.block((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, ...n, l, y - 0.12, y, 0.12, hex); };

// ---- The manor: two floors, five bays between pilasters, two windows in each.
const M = { x: 15.37, z: 5.06, eave: 7.1, ridge: 10.9 };
function manor(p, f, drop) {
  const ring = rect(-M.x, M.x, -M.z, M.z), [north, east, south, west] = edges(ring);
  f.walls(ring, 0, M.eave, WHITE); f.band(ring, -drop, 0, 0.06, RUBBLE); f.band(ring, 0, 0.16, 0.09, TRIM); f.band(ring, M.eave - 0.42, M.eave - 0.12, 0.1, TRIM); f.band(ring, M.eave - 0.12, M.eave, 0.24, TRIM);
  const at = (e, x) => e.len / 2 + (e === south ? x : -x);
  for (const e of [north, south]) for (const x of [-15.12, -9.2, -3, 3, 9.2, 15.12]) put(f, e, at(e, x), 0.16, M.eave - 0.42, 0.5, 0.12, TRIM);
  for (const e of [east, west]) for (const t of [0.25, e.len - 0.25]) put(f, e, t, 0.16, M.eave - 0.42, 0.5, 0.12, TRIM);
  // Towards the yard: narrow, wide, narrow over the door; at both ends a pair of plain doors' height at the ground.
  for (const [y, h] of [[0.75, 1.75], [3.9, 1.75]]) {
    for (const x of [-7.3, -5, 5, 7.3]) casement(f, south, at(south, x), y, 1.05, h);
    for (const x of [-1.85, 1.85]) casement(f, south, at(south, x), y, 0.62, h, { bars: [0, 2] });
  }
  casement(f, south, at(south, 0), 3.9, 1.05, 1.75);
  for (const x of [-13.1, -11, 11, 13.1]) casement(f, south, at(south, x), 3.9, 1.05, 1.75);
  const door = (x, w, y, h) => f.window(...spot(south, at(south, x)), ...south.n, y, w, h, { frame: TRIM, fw: 0.2, out: 0.09, glass: DOOR, bars: [1, 1], depth: 0.12, hood: 0.3 });
  door(0, 1.5, 0.05, 2.35);
  for (const [x, w] of [[-11.25, 1.4], [11.2, 1.9]]) { const g = Math.max(-0.5, p.ground(...spot(south, at(south, x), 0.5))) + 0.06; door(x, w, g, 2.35 - g); }
  for (const s of [-1, 1]) f.fine.quad(IRON, ...[[-0.07, 1.75], [0.07, 1.75], [0.07, 2.05], [-0.07, 2.05]].map(([u, v]) => { const [x, z] = spot(south, at(south, s * 1.15) + u, 0.16); return [x, v, z]; }), N3(south.n)); // lamps
  p.box(1.9, 1, 0.8, STONE, 0, -0.49, M.z + 0.3); p.box(2.6, 1, 1.3, STONE, 0, -0.67, M.z + 0.4);
  // Towards the avenue: five pairs, the western one wider.
  for (const [y, h] of [[0.75, 1.75], [3.9, 1.75]]) for (const [x, w] of [[-13.2, 1.4], [-11.05, 1.4], [-7.25, 1.02], [-4.95, 1.02], [-1.15, 1.02], [1.15, 1.02], [4.95, 1.02], [7.25, 1.02], [11, 1.02], [13.2, 1.02]]) casement(f, north, at(north, x), y, w, h);
  for (const e of [east, west]) for (const t of [2.9, e.len - 2.9]) { casement(f, e, t, 3.9, 1.02, 1.75); casement(f, e, t, 0.75, 1.02, 1.75); }
  f.hip(-M.x, M.x, -M.z, M.z, M.eave, M.ridge, SLATE, { over: 0.42, end: 0, wall: WHITE });
  for (const e of [east, west]) casement(f, e, e.len / 2, 7.75, 0.9, 1.3, { hood: 0.1 });
  verges(f, -M.x, M.x, -M.z, M.z, M.eave - 0.3, M.ridge, 0.44, PATINA);
  for (const s of [-1, 1]) gutter(f, [-M.x - 0.42, s * (M.z + 0.42)], [M.x + 0.42, s * (M.z + 0.42)], [0, s], M.eave - 0.02, PATINA);
  f.block(0, 0, 0, 1, 2 * M.x + 0.8, M.ridge - 0.04, M.ridge + 0.08, 0.14, PATINA); f.block(0, 0, 0, -1, 2 * M.x + 0.8, M.ridge - 0.04, M.ridge + 0.08, 0.14, PATINA);
  for (const [x, w, h] of [[-8.8, 0.8, 1.05], [-3.1, 1.05, 1.35], [3, 1.05, 1.35], [8.9, 0.8, 1.05]]) f.chimney(x, 0, M.ridge - 0.8, M.ridge + h, w, 0.8, POT);
  const pitch = (M.ridge - M.eave) / (M.z + 0.42);
  for (const [x, z] of [[-9, 2.4], [9.2, 2.6], [-8.9, -2.6], [6.4, -2]]) { const y = M.ridge - Math.abs(z) * pitch; p.box(0.7, 0.12, 0.8, PATINA, x, y + 0.04, z); } // hatches
  for (const e of [north, south]) for (const x of [-9.75, 9.75]) drain(f, e, at(e, x), p.ground(...spot(e, at(e, x), 0.2)) - 0.05, M.eave - 0.1, 0.1);
  yard(p, f);
}

/** What stands in the yard: flagpole, and the stone walls of the two terraces towards the park with steps between them. World metres. */
const [OX, OZ] = [1265.2, 337.52], TURN = (7 * Math.PI) / 180;
const local = ([x, z]) => [(x - OX) * Math.cos(TURN) - (z - OZ) * Math.sin(TURN), (x - OX) * Math.sin(TURN) + (z - OZ) * Math.cos(TURN)];
const WALLS = [[[1261.7, 377.3], [1268.2, 376.6]], [[1271.6, 376.2], [1278.7, 375.4]], [[1265.6, 384], [1273.2, 383]]];
const STAIR = [[1269.9, 376.3], 2.6], POLE = [1268.5, 363];
function yard(p, f) {
  const [x, z] = local(POLE), g = p.ground(x, z);
  p.limb([x, g - 0.2, z], [x, g + 12.5, z], 0.085, 0.045, TRIM, 8); p.ball(0.1, PATINA, x, g + 12.55, z);
  for (const [a, b] of WALLS.map((w) => w.map(local))) {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(l / 0.9), u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], N = [u[1], -u[0]]; // N: down the slope, north
    const P = (i) => [a[0] + (u[0] * l * (i + 0.5)) / n, a[1] + (u[1] * l * (i + 0.5)) / n], levels = Array.from({ length: n }, (_, i) => p.ground(P(i)[0] - N[0] * 0.5, P(i)[1] - N[1] * 0.5)), top = Math.max(...levels) + 0.14;
    for (let i = 0; i < n; i++) { const q = P(i), w = l / n; for (const s of [-1, 1]) { f.block(...q, N[0] * s, N[1] * s, w, p.ground(...q) - 0.7, top - 0.16, 0.22, RUBBLE); f.block(...q, N[0] * s, N[1] * s, w - 0.03, top - 0.16, top + ((i * 5) % 3) * 0.012, 0.3, STONE); } }
    for (const [q, s] of [[a, -1], [b, 1]]) f.block(...q, u[0] * s, u[1] * s, 0.44, p.ground(...q) - 0.7, top - 0.16, 0.01, RUBBLE);
  }
  const [sx, sz] = local(STAIR[0]); for (let i = 0; i < 4; i++) { const q = [sx, sz + 0.75 - i * 0.42]; p.box(STAIR[1], 0.5, 0.44, STONE, q[0], p.ground(q[0], q[1]) - 0.19, q[1]); }
}
const SOLID = WALLS.map((w) => { const [a, b] = w.map(local); return [[a[0], a[1] - 0.25], [b[0], b[1] - 0.25], [b[0], b[1] + 0.25], [a[0], a[1] + 0.25]]; }).concat([local(POLE)].map(([x, z]) => rect(x - 0.15, x + 0.15, z - 0.15, z + 0.15)));

// ---- A wing: one floor, gable with a pediment towards the avenue, windows and half-round lights towards the yard. s = 1: yard in the west.
const W = { x: 3.65, z: 7.85, eave: 3.45, ridge: 5.8 };
/** Towards the yard, metres from the northern gable. 'w' window under a sunk panel, 'l' window under a half-round light, 'h' the light alone, 'b' over a blind door, 'd' door under a light, 'p' wide panels. */
const EAST_BAYS = [[1.5, 'w'], [3, 'l'], [4.35, 'w'], [5.8, 'd'], [7.05, 'h'], [8.55, 'w'], [10.2, 'l'], [12.3, 'p']];
const WEST_BAYS = [[1.2, 'w'], [2.55, 'l'], [3.7, 'w'], [4.9, 'l'], [6.2, 'b'], [7.6, 'w'], [9.2, 'd'], [11.1, 'w']];
const wing = (s, bays, pipe) => (p, f, drop) => {
  const ring = rect(-W.x, W.x, -W.z, W.z), E = edges(ring), [north, , south] = E, yard = E[s > 0 ? 3 : 1], back = E[s > 0 ? 1 : 3];
  f.walls(ring, 0, W.eave, WHITE); f.band(ring, -drop, 0, 0.05, RUBBLE); f.band(ring, 0, 0.14, 0.08, TRIM); f.band(ring, W.eave - 0.22, W.eave, 0.14, TRIM);
  for (const e of E) for (const t of [0.12, e.len - 0.12]) put(f, e, t, 0.14, W.eave - 0.22, 0.24, 0.06, TRIM);
  const at = (q) => (s > 0 ? q : yard.len - q); // metres from the northern gable
  const small = { bars: [1, 3], hood: 0, fw: 0.09 };
  for (const [q, kind] of bays) {
    const t = at(q);
    if (kind === 'w' || kind === 'l') casement(f, yard, t, 0.55, 0.95, 1.6, small);
    if (kind === 'w') panel(f, yard, t, 2.42, 0.95, 0.55);
    else if (kind === 'p') { panel(f, yard, t, 2.42, 1.9, 0.55); panel(f, yard, t, 0.75, 1.9, 1.35); for (const u of [-0.57, -0.19, 0.19, 0.57]) for (const [y, h] of [[2.42, 0.55], [0.75, 1.35]]) put(f, yard, t + u, y, y + h, 0.05, 0.04, TRIM); } else lunette(f, yard, t, 2.45, 0.98);
    if (kind === 'b') panel(f, yard, t, 0.2, 0.9, 1.95);
    if (kind !== 'd') continue;
    f.window(...spot(yard, t), ...yard.n, 0.04, 0.98, 2.1, { frame: TRIM, fw: 0.1, out: 0.05, glass: GREEN, bars: [0, 2], door: true, depth: 0.1 });
    p.steps(...spot(yard, t), ...yard.n, 1.5, 0.02, 0.9);
  }
  drain(f, yard, at(pipe), -0.8, W.eave - 0.05, 0.08);
  // The northern gable: a window in a blind arch between sunk rounds.
  casement(f, north, north.len / 2, 0.65, 0.95, 1.5, small);
  arc(f, north, north.len / 2, 2.0, 0.95, 0.95, Math.PI); for (const u of [-1, 1]) { put(f, north, north.len / 2 + u * 0.995, 0.14, 2.0, 0.09, 0.05, TRIM); arc(f, north, north.len / 2 + u * 2.35, 2.35, 0.36, 0.36, 2 * Math.PI, 0.07); panel(f, north, north.len / 2 + u * 2.35, 0.6, 1.2, 1.1); }
  for (const u of [-1.35, 0, 1.35]) casement(f, south, south.len / 2 + u, 0.95, 0.95, 1.75, small);
  lunette(f, south, south.len / 2, W.eave + 0.75, 0.9);
  for (const t of [2.4, 5.2, 10.4, 13.2]) casement(f, back, t, 0.65, 0.95, 1.5, small);
  f.hip(-W.x, W.x, -W.z, W.z, W.eave, W.ridge, OLD_TILE, { over: 0.35, end: 0, wall: WHITE });
  verges(f, -W.x, W.x, -W.z, W.z, W.eave - 0.2, W.ridge, 0.37, TRIM);
  // The pediment's foot runs across in the north, where an oval light sits over it; in the south it only turns the corners.
  put(f, north, north.len / 2, W.eave - 0.06, W.eave + 0.1, north.len + 0.7, 0.36, TRIM); for (const t of [0.1, south.len - 0.1]) put(f, south, t, W.eave - 0.06, W.eave + 0.1, 0.9, 0.36, TRIM);
  const n = 14, P = (i, d) => { const a = (i / n) * 2 * Math.PI, [x, z] = spot(north, north.len / 2 + Math.cos(a) * 0.36, d); return [x, W.eave + 1.02 + Math.sin(a) * 0.52, z]; }, [mx, mz] = spot(north, north.len / 2, 0.03);
  for (let i = 0; i < n; i++) f.tri(PANE, [mx, W.eave + 1.02, mz], P(i, 0.03), P(i + 1, 0.03), N3(north.n));
  arc(f, north, north.len / 2, W.eave + 1.02, 0.36, 0.52, 2 * Math.PI, 0.1, 0.06);
  for (const u of [-1, 1]) gutter(f, [u * (W.x + 0.35), -W.z - 0.35], [u * (W.x + 0.35), W.z + 0.35], [u, 0], W.eave - 0.02, TRIM);
  p.limb([0, W.ridge, -W.z - 0.35], [0, W.ridge, W.z + 0.35], 0.11, 0.11, OLD_TILE, 6);
  f.chimney(0, -0.6, W.ridge - 0.7, W.ridge + 0.75, 0.75, 0.6, POT);
  for (const z of [1.5, 5.2]) { p.limb([s * -0.5, W.ridge - 0.7, z], [s * -0.5, W.ridge + 0.55, z], 0.13, 0.13, IRON, 8); p.limb([s * -0.5, W.ridge + 0.5, z], [s * -0.5, W.ridge + 0.66, z], 0.2, 0.2, IRON, 8); }
};

// ---- The granary: a white box on stone posts, door and stair towards the path in the west.
const G = { x: 4.75, z: 5.78, eave: 3.75, ridge: 7.05 };
function granary(p, f, drop, ground) {
  const ring = rect(-G.x, G.x, -G.z, G.z), [north, east, south, west] = edges(ring);
  f.walls(ring, -0.12, G.eave, WHITE); f.quad(BLACK, ...ring.map(([x, z]) => [x, -0.12, z]), [0, -1, 0]);
  f.block(0, 0, 0, 1, 2 * G.x - 0.4, -0.34, -0.12, G.z - 0.2, BLACK); f.block(0, 0, 0, -1, 2 * G.x - 0.4, -0.34, -0.12, G.z - 0.2, BLACK);
  for (const x of [-4.35, 0, 4.35]) for (const z of [-5.35, -1.8, 1.8, 5.35]) { const g = ground(x, z) - 0.4; if (g < -0.3) p.box(0.7, -0.12 - g, 0.7, STONE, x, (g - 0.12) / 2, z); }
  for (const e of [north, east, south, west]) for (const t of [0.1, e.len - 0.1]) put(f, e, t, -0.12, G.eave, 0.2, 0.05, WHITE);
  const pane = { frame: TRIM, bar: SASH_WHITE, hood: 0.06, sill: 0.06, fw: 0.08, lit: 0.15 };
  for (const e of [north, south]) {
    for (const u of [-1.85, 1.85]) casement(f, e, e.len / 2 + u, 1.1, 1, 0.95, { ...pane, bars: [2, 2] });
    lunette(f, e, e.len / 2, 4.2, 1.25, { bar: SASH_WHITE, bars: [0, 0] });
    for (let i = 0; i <= 5; i++) { // its glass is set like a fan
      const a = (Math.PI * (i + 0.5)) / 6, P = (r, k) => { const [x, z] = spot(e, e.len / 2 + Math.cos(a) * r - Math.sin(a) * k, -0.04); return [x, 4.22 + Math.sin(a) * r + Math.cos(a) * k, z]; };
      f.fine.quad(SASH_WHITE, P(0.12, -0.022), P(0.62, -0.022), P(0.62, 0.022), P(0.12, 0.022), N3(e.n));
    }
  }
  for (const [e, ts] of [[east, [1.9, 9.6]], [west, [2, 9.6]]]) for (const t of ts) { casement(f, e, t, 1.1, 1, 0.95, { ...pane, bars: [2, 2] }); casement(f, e, t, 2.7, 1, 0.5, { ...pane, bars: [2, 0], hood: 0 }); }
  for (const [e, t] of [[east, 3.8], [east, 7.7], [west, 3.8], [west, 7.9]]) put(f, e, t, -0.12, G.eave, 0.3, 0.14, WHITE);
  // Door, stair along the wall and a small roof on brackets.
  const t = west.len / 2, D = spot(west, t), n = west.n, top = 0.05;
  f.window(...D, ...n, top, 1.3, 2.05, { frame: TRIM, fw: 0.1, out: 0.05, glass: DARK_GREEN, bars: [1, 1], depth: 0.1 });
  p.box(1.25, 0.12, 1.9, BLACK, D[0] - 0.62, top - 0.06, D[1]);
  let y = top, z = D[1] - 0.95; const X = D[0] - 1.2, rail = [[X, top + 0.95, D[1] + 0.95], [X, top + 0.95, z]];
  while (y - 0.19 > ground(D[0] - 0.62, z - 0.27) && z > -G.z - 3) { y -= 0.19; p.box(1.1, 0.06, 0.32, BLACK, D[0] - 0.62, y - 0.03, z - 0.14); z -= 0.27; }
  rail.push([X, y + 0.95, z]);
  for (let i = 0; i < 2; i++) for (const k of [0, 0.45]) p.limb([rail[i][0], rail[i][1] - k, rail[i][2]], [rail[i + 1][0], rail[i + 1][1] - k, rail[i + 1][2]], 0.045, 0.045, BLACK, 5);
  for (const q of rail) p.limb([q[0], ground(q[0], q[2]) - 0.2, q[2]], [q[0], q[1], q[2]], 0.055, 0.055, BLACK, 5);
  for (const u of [-1, 1]) p.limb([D[0], 2.3, D[1] + u * 0.95], [D[0] - 1.1, 2.75, D[1] + u * 0.95], 0.05, 0.05, TRIM, 5);
  f.quad(ORANGE, [D[0], 3.15, D[1] - 1.15], [D[0], 3.15, D[1] + 1.15], [D[0] - 1.35, 2.78, D[1] + 1.15], [D[0] - 1.35, 2.78, D[1] - 1.15], UP);
  f.quad(TRIM, [D[0], 3.1, D[1] - 1.15], [D[0], 3.1, D[1] + 1.15], [D[0] - 1.35, 2.72, D[1] + 1.15], [D[0] - 1.35, 2.72, D[1] - 1.15], [0, -1, 0]);
  f.block(D[0] - 1.25, D[1], -1, 0, 2.3, 2.68, 2.8, 0.1, TRIM);
  f.hip(-G.x, G.x, -G.z, G.z, G.eave, G.ridge, ORANGE, { over: 0.45, end: 0, wall: WHITE });
  verges(f, -G.x, G.x, -G.z, G.z, G.eave - 0.3, G.ridge, 0.47, TRIM);
  p.limb([0, G.ridge, -G.z - 0.45], [0, G.ridge, G.z + 0.45], 0.12, 0.12, ORANGE, 6);
  for (const u of [-1, 1]) gutter(f, [u * (G.x + 0.45), -G.z - 0.45], [u * (G.x + 0.45), G.z + 0.45], [u, 0], G.eave - 0.05, TRIM);
  for (const [e, q] of [[east, 0.35], [west, west.len - 0.35]]) drain(f, e, q, ground(...spot(e, q, 0.2)) - 0.05, G.eave - 0.1, 0.06); // both in the south
}

// ---- The cistern: a ring of fourteen timber-framed panels under a low roof of felt.
const R = 5.35, SIDES = 14, ROUND = Array.from({ length: SIDES }, (_, i) => { const a = ((i + 0.5) / SIDES) * 2 * Math.PI; return [Math.sin(a) * R, Math.cos(a) * R]; });
function cistern(p, f, drop, ground) {
  const H = 3.3, ring = ROUND;
  f.walls(ring, 0, H, BRICK); f.band(ring, -drop, 0, 0.14, RUBBLE);
  const E = edges(ring), soil = E.map((e) => ground(...spot(e, e.len / 2, 0.6))), n = E.length;
  // Two doors with a crossed panel between them, on the side of the granary, where the ground comes nearest to the sill.
  const cost = (i) => [i, (i + 2) % n].reduce((s, k) => s + Math.abs(soil[k]) + (soil[k] > 0.22 ? 9 : 0) + (E[k].n[0] < 0.2 ? 9 : 0), 0), first = E.map((_, i) => i).sort((a, b) => cost(a) - cost(b))[0];
  E.forEach((e, i) => {
    const w = e.len, q = (i - first + n) % n, beam = (y, h) => put(f, e, w / 2, y, y + h, w, 0.05, TIMBER);
    beam(0, 0.2); beam(H - 0.22, 0.22);
    for (const t of [0.09, w - 0.09]) put(f, e, t, 0.2, H - 0.22, 0.18, 0.055, TIMBER);
    if (q === 0 || q === 2) { const sill = Math.max(0.2, threshold(p, ...spot(e, w / 2 + 0.25), ...e.n, 1.25)), head = Math.max(2.4, sill + 2); f.window(...spot(e, w / 2 + 0.25), ...e.n, sill, 1.25, head - sill, { frame: TIMBER, fw: 0.12, out: 0.06, glass: GREEN, bars: [1, 0], depth: 0.08, planks: true }); put(f, e, w / 2, head + 0.15, head + 0.31, w, 0.05, TIMBER); for (let k = 0, top = 0.17; k < 8; k++, top -= 0.18) { const d = 0.5 + k * 0.35, low = ground(...spot(e, w / 2 + 0.25, d)); if (low > top - 0.03) break; put(f, e, w / 2 + 0.25, low - 0.4, top, 1.4, d, STONE); } return; }
    beam(1.18, 0.16);
    if (q % 3 === 1) for (const s of [-1, 1]) { // a cross of braces
      const P = (u, y) => { const [x, z] = spot(e, w / 2 + u, 0.05); return [x, y, z]; }, k = w / 2 - 0.2;
      f.quad(TIMBER, P(-s * k - 0.09, 0.2), P(-s * k + 0.09, 0.2), P(s * k + 0.09, H - 0.22), P(s * k - 0.09, H - 0.22), N3(e.n));
    } else put(f, e, w / 2, 0.2, H - 0.22, 0.16, 0.05, TIMBER);
  });
  const lip = p.grow(ring, 0.55), top = [0, H + 0.95, 0];
  edges(lip).forEach(({ a, b, n }) => {
    f.tri(FELT, [a[0], H, a[1]], [b[0], H, b[1]], top, [n[0] * 0.2, 1, n[1] * 0.2]);
    f.quad(BLACK, [a[0], H - 0.16, a[1]], [b[0], H - 0.16, b[1]], [b[0], H, b[1]], [a[0], H, a[1]], N3(n));
    f.quad(BLACK, [a[0], H - 0.16, a[1]], [b[0], H - 0.16, b[1]], [b[0] * 0.88, H - 0.02, b[1] * 0.88], [a[0] * 0.88, H - 0.02, a[1] * 0.88], [0, -1, 0]);
  });
}

// y = 0 above the sea, m: read off the ground at the doors and how many steps lead up to them. (The game's 0 lies 2 m above the sea.)
export default [
  { name: 'Stora Katrinelund', at: [1265.2, 337.5], origin: [1265.2, 337.52], heading: 7, sea: 8.3, gates: false, fine: true, build: manor, solids: SOLID },
  { name: 'Stora Katrinelund, western wing', at: [1257, 370.5], origin: [1257.05, 370.55], heading: 6.8, sea: 9.3, gates: false, fine: true, build: wing(-1, WEST_BAYS, 12.6) },
  { name: 'Stora Katrinelund, eastern wing', at: [1281.3, 367.4], origin: [1281.33, 367.4], heading: 6.4, sea: 9.0, gates: false, fine: true, build: wing(1, EAST_BAYS, 6.45) },
  { name: 'Stora Katrinelund, granary', at: [1257, 410], origin: [1257, 409.98], heading: 3.4, sea: 13.1, gates: false, fine: true, build: granary, solids: [rect(-6.05, -4.75, -3.6, 1)] },
  { name: 'Stora Katrinelund, cistern', at: [1240, 416], origin: [1240.1, 416], heading: 0, sea: 11.4, gates: false, fine: true, build: cistern },
];
