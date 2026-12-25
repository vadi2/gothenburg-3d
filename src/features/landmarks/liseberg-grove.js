// The wooded slope in the north-west corner of Liseberg: the pink villa of 1923 by the entrance, a black hall-house (Kindstugan), a small post
// mill standing on the roof of a log house, and an old storehouse (loftbod).
// Outlines and eaves from the city's base map, fronts and colours read off the photos in a heritage report (docs/reference/liseberg-inside.md).
// Guesses: the villa's back, the hall-house's far gable and porch, how the hall-house's chimney looks, and everything about the storehouse but its place, size and eaves.
// Local frames: +x = north along the ridge, +z = east, down towards the park; y = 0 on the ground at the `door`.
import { paint } from '../../core/landmark-kit.js';
import { strip } from './botanical-yard.js';
import { awning } from './corner-turrets.js';
import { at, beam, edges, joints, rect, wall } from './facade.js';
import { saddle } from './klippan-houses.js';
import { edge } from './linne-row.js';
import { framed } from './liseberg-manor.js';

const flat = (hex) => paint(hex, 0);
const PINK = flat('#c9a197'), BATTEN = flat('#b58d83'), WHITE = flat('#e4e2dc'), PALE = flat('#c3cbbd'), GREEN = paint('#5f8a63', 'wood'), FOOT = flat('#85837f'), STEP = paint('#8f8c86', 'step');
const TILE = paint('#93503f', 'tile'), BLACK = flat('#2b2d30'), IRON = flat('#2f4a3c'), LEAF = flat('#4c6b38'), BLOOM = flat('#c98a9c');
const TAR = flat('#383d40'), SEAM = flat('#202427'), GREYGREEN = flat('#6a7a6d'), OLD_TILE = paint('#64463a', 'tile'), RUBBLE = paint('#77716a', 'rubble');
const LOW_ROOF = flat('#6b6f63'), LOG = flat('#3a2d27'), CHINK = flat('#1b1411'), PLANK = paint('#4a3a32', 'wood'), ROOF = flat('#83746a'), GAP = flat('#5f534b'), WEATHERED = flat('#857468');

const V = { x: 7.6, z: 4.15, eave: 4.2, top: 8.3, floor: 0.9 }, CROSS = { x: 0.2, w: 3.5, eave: 6.6, top: 7.8 }, LOW = rect(-5.1, 0.1, -V.z - 3.3, -V.z); // the villa and its wide cross gable
const HALL = { x: 7.7, z: 3, foot: 1.6, eave: 4.45, top: 6.6 };
const MILL = { x: 3.05, z: 2, eave: 2.4, top: 3.5 };
const LOFT = { x: -20.8, z: -5, a: 2.5, c: 2.5, eave: 10.1, top: 12.1 }; // not in the game's map: it is modelled with the hall-house, in that one's frame

const FENCE = [[7.6, 4.25], [6.6, 7.4], [1.9, 7.7]]; // round the bed at the villa's street corner

export default [
  { name: 'Pink villa by the park entrance', at: [1388, 1149], origin: [1388.08, 1148.2], heading: 102.65, door: [0.2, 5.6], fine: true, build: villa,
    open: true, unplanted: true, tall: 8, // open: the map's outlines lie 1.5 m too far south for all three houses
    solids: [rect(-V.x, V.x, -V.z, V.z), LOW, rect(-0.65, 1.05, V.z, 5.9)], fences: FENCE.slice(1).map((b, i) => strip(FENCE[i], b, 0.05)), hedges: [{ x: 5, z: 5.7, rot: Math.PI / 2, len: 5, kind: 'shrubs', luck: 0.6, h: 1.1, wide: 1.5 }, { x: -5, z: 5.9, rot: Math.PI / 2, len: 5, kind: 'shrubs', luck: 0.3, h: 1.4, wide: 1.7 }] },
  { name: 'Old hall-house in the park', at: [1381, 1190], origin: [1380.95, 1188.6], heading: 102.15, door: [8.7, 0], fine: true, build: hallHouse, open: true, unplanted: true, tall: 5,
    solids: [rect(-HALL.x, HALL.x, -HALL.z, HALL.z), rect(-9.3, -HALL.x, -0.6, 3), rect(LOFT.x - 3, LOFT.x + 3, LOFT.z - 2.5, LOFT.z + 2.8)] },
  { name: 'Post mill in the park', at: [1367.5, 1188], origin: [1367.68, 1186.5], heading: 100.15, door: [-2, 2.6], fine: true, build: mill, open: true, unplanted: true, tall: 9, solids: [rect(-MILL.x, MILL.x, -MILL.z, MILL.z)] },
];

// ---- the pink villa

const pane = (f, e, t, y, w, h) => framed(f, e, t, y, w, h, PALE, WHITE);
const along = (e, x, z) => Math.hypot(x - e.a[0], z - e.a[1]); // how far along its wall a point lies
const under = (eave, top, half, off) => top - ((top - eave) * Math.abs(off)) / half - 0.1; // just under a gable roof, `off` metres from below its ridge
const back = (y) => ((V.top - y) * V.z) / (V.top - V.eave); // where the roof towards the park has height y

function villa(p, f, drop, ground) {
  const { x: X, z: Z, eave, top, floor } = V, C = CROSS, x0 = C.x - C.w, x1 = C.x + C.w;
  const house = rect(-X, X, -Z, Z), [west, north, east, south] = edges(house), upper = { a: [x0, Z], b: [x1, Z], n: [0, 1], len: 2 * C.w };
  f.band(house, -drop, floor - 0.3, 0.06, FOOT); f.walls(house, floor - 0.3, eave, PINK);
  for (const s of [-1, 1]) f.tri(PINK, [s * X, eave, -Z], [s * X, eave, Z], [s * X, top, 0], [s, 0, 0]);
  // The cross gable stands flush with the wall below; its cheeks run back into the roof.
  wall(f, upper, eave, C.eave, PINK); f.tri(PINK, [x0, C.eave, Z], [x1, C.eave, Z], [C.x, C.top, Z], [0, 0, 1]);
  for (const [x, s] of [[x0, -1], [x1, 1]]) f.tri(PINK, [x, eave, Z], [x, C.eave, Z], [x, C.eave, back(C.eave)], [s, 0, 0]);
  villaRoof(p, f, x0, x1);
  // To the park: three windows over a door between two more, one wide window in either wing. The north gable has two windows below, the south one a single one, and an awning over the attic's.
  for (const u of [-2.2, 0, 2.2]) {
    pane(f, upper, C.w + u, eave + 0.75, 0.95, 1.35); flowers(f, C.x + u, eave + 0.55);
    if (u) pane(f, east, along(east, C.x + u, Z), floor + 0.85, 0.95, 1.55);
  }
  flowers(f, C.x + 2.2, floor + 0.65); ornament(f, C.x, C.top - 0.75);
  for (const x of [x0 - 2, x1 + 1.9]) pane(f, east, along(east, x, Z), floor + 0.85, 1.5, 1.55);
  for (const e of [north, south]) pane(f, e, Z, eave + 1.05, 1, 1.5);
  for (const z of [-1.6, 1.6]) pane(f, north, along(north, X, z), floor + 0.85, 1, 1.55);
  pane(f, south, along(south, -X, 0.7), floor + 1.4, 1.5, 1.1); awning(f, [-X, 0], [-1, 0], 1.25, eave + 2.4, eave + 2.75, 0.45, IRON);
  for (const x of [2.6, 5.4]) pane(f, west, along(west, x, -Z), floor + 1.5, 1, 1);
  f.walls(LOW, -drop, 3.75, PINK); f.band(LOW, 3.6, 3.85, 0.12, WHITE); f.quad(LOW_ROOF, ...LOW.map(([x, z]) => [x, 3.8, z]), [0, 1, 0]); // the low part on the uphill side
  villaDoor(p, f, drop); fence(p, f, ground);
  const battens = (e, y0, y1) => joints(f.fine, e, y0, y1, BATTEN, f.holes(e), 0.24), ends = (_, z) => under(eave, top, Z, z);
  battens(east, floor - 0.25, eave - 0.2); battens(west, floor - 0.25, eave - 0.2); battens(north, floor - 0.25, ends); battens(south, floor - 0.25, ends);
  battens(upper, eave, (x) => under(C.eave, C.top, C.w, x - C.x));
  for (const e of [east, west]) f.drains(e, 0.15, -drop, eave - 0.1, { out: 0.06, hex: WHITE });
  for (const x of [x0 + 0.12, x1 - 0.12]) f.drain(upper, x - x0, -drop, C.eave - 0.05, { out: 0.06, hex: WHITE });
  p.block(-1, 0.4, top - 0.7, top + 1.25, -0.4, 0.55, BLACK); p.block(-1.1, 0.5, top + 1.25, top + 1.38, -0.5, 0.65, BLACK);
}

/** Tiles on both slopes, the eaves broken where the cross gable stands, and that gable's own low roof. */
function villaRoof(p, f, x0, x1) {
  const { x: X, z: Z, eave, top } = V, k = (top - eave) / Z, a = -X - 0.45, b = X + 0.45, T = 0.15;
  const piece = (u, v, s, over) => {
    const z = s * (Z + over), y = eave - k * over, n = [0, 1, s * k];
    f.quad(TILE, [u, y + T, z], [v, y + T, z], [v, top + T, 0], [u, top + T, 0], n);
    if (!over) return;
    f.quad(WHITE, [u, y, z], [v, y, z], [v, top, 0], [u, top, 0], [0, -1, -s * k]); f.quad(WHITE, [u, y - 0.05, z], [v, y - 0.05, z], [v, y + T, z], [u, y + T, z], [0, 0, s]);
    p.limb([u, y + 0.06, z + s * 0.07], [v, y + 0.06, z + s * 0.07], 0.065, 0.065, WHITE, 6);
    for (const [x, d] of [[u, -1], [v, 1]]) { // a white board down the gable, a plain end against the cross gable
      const board = x === a || x === b, up = board ? 0.24 : T, down = board ? 0.16 : 0;
      for (const q of board ? [0, 1] : [0]) f.quad(WHITE, [x - d * q * 0.05, y - down, z], [x - d * q * 0.05, y + up, z], [x - d * q * 0.05, top + up, 0], [x - d * q * 0.05, top - down, 0], [q ? -d : d, 0, 0]);
    }
  };
  piece(a, b, -1, 0.4); piece(a, x0, 1, 0.4); piece(x0, x1, 1, 0); piece(x1, b, 1, 0.4);
  p.limb([a, top + T, 0], [b, top + T, 0], 0.11, 0.11, TILE, 6);
  const C = CROSS, c = (C.top - C.eave) / C.w, front = Z + 0.35, y = C.eave - c * 0.3, R = (d) => [C.x, C.top + d];
  for (const s of [-1, 1]) {
    const x = C.x + s * (C.w + 0.3), q = (hex, d, n) => f.quad(hex, [...R(d), back(C.top + d)], [...R(d), front], [x, y + d, front], [x, y + d, back(y + d)], n);
    q(TILE, T, [s * c, 1, 0]); q(WHITE, 0, [-s * c, -1, 0]);
    for (const [z, d] of [[front, 1], [front - 0.05, -1]]) f.quad(WHITE, [...R(-0.12), z], [...R(0.22), z], [x, y + 0.22, z], [x, y - 0.12, z], [0, 0, d]);
    f.quad(WHITE, [x, y, back(y)], [x, y, front], [x, y + T, front], [x, y + T, back(y)], [s, 0, 0]); p.limb([x + s * 0.06, y + 0.05, back(y)], [x + s * 0.06, y + 0.05, front], 0.06, 0.06, WHITE, 6);
  }
}

/** A box of flowers under a window of the front to the park. */
function flowers(f, x, y) {
  const F = f.fine; F.block(x, V.z, 0, 1, 1, y - 0.2, y, 0.26, IRON);
  for (let i = 0; i < 5; i++) F.block(x - 0.4 + i * 0.2, V.z + 0.05, 0, 1, 0.19, y, y + 0.1 + (i % 3) * 0.05, 0.22, i % 2 ? LEAF : BLOOM);
}

/** The white ring in the cross gable. */
function ornament(f, x, y) {
  const P = (r, i, d) => [x + Math.cos((i * Math.PI) / 8) * r, y + Math.sin((i * Math.PI) / 8) * r * 1.2, V.z + d], F = f.fine;
  for (let i = 0; i < 16; i++) { F.quad(WHITE, P(0.2, i, 0.05), P(0.28, i, 0.05), P(0.28, i + 1, 0.05), P(0.2, i + 1, 0.05), [0, 0, 1]); F.quad(WHITE, P(0.28, i, 0), P(0.28, i + 1, 0), P(0.28, i + 1, 0.05), P(0.28, i, 0.05), [Math.cos((i * Math.PI) / 8), Math.sin((i * Math.PI) / 8), 0]); }
}

/** Green door under a white hood, stone steps with an iron rail on either side. */
function villaDoor(p, f, drop) {
  const x = CROSS.x, Z = V.z, y = V.floor;
  f.window(x, Z, 0, 1, y, 1, 2.05, { frame: WHITE, fw: 0.15, out: 0.06, depth: 0.12, glass: GREEN, bars: [1, 1], panes: true, door: true });
  p.block(x - 0.8, x + 0.8, y + 2.25, y + 2.36, Z, Z + 0.5, WHITE); for (const s of [-1, 1]) p.block(x + s * 0.62 - 0.05, x + s * 0.62 + 0.05, y + 1.95, y + 2.25, Z, Z + 0.3, WHITE);
  for (let i = 0; i < 5; i++) p.block(x - 0.85, x + 0.85, -drop, y - 0.02 - i * 0.18, Z, Z + 0.7 + i * 0.27, STEP);
  for (const s of [-1, 1]) {
    const q = x + s * 0.8, top = [q, y + 0.9, Z + 0.62], foot = [q, 0.95, Z + 1.7];
    for (const [z, h] of [[Z + 0.1, y], [Z + 0.62, y], [Z + 1.7, 0.02]]) p.limb([q, h, z], [q, h + 0.92, z], 0.02, 0.02, IRON, 4);
    p.limb([q, y + 0.9, Z + 0.1], top, 0.025, 0.025, IRON, 4); p.limb(top, foot, 0.025, 0.025, IRON, 4);
  }
}

/** Green steel fence, as high as a tall man, on the slope before the house. */
function fence(p, f, ground) {
  for (const [i, b] of FENCE.slice(1).entries()) {
    const a = FENCE[i], e = edge(a, b), n = Math.round(e.len / 0.14);
    for (let k = 0; k <= n; k++) { const [x, z] = at(e, (e.len * k) / n), y = ground(x, z), post = k === 0 || k === n || k === n >> 1; (post ? f : f.fine).block(x, z, ...e.n, post ? 0.08 : 0.025, y + (post ? -0.2 : 0.1), y + 1.95, post ? 0.08 : 0.025, IRON); }
    for (const h of [0.15, 1.85]) p.limb([a[0], ground(...a) + h, a[1]], [b[0], ground(...b) + h, b[1]], 0.03, 0.03, IRON, 4);
  }
}

// ---- the black hall-house

function hallHouse(p, f, drop, ground) {
  const { x: X, z: Z, foot, eave, top } = HALL, house = rect(-X, X, -Z, Z), walls = edges(house), [west, north, east, south] = walls;
  f.band(house, -drop, foot, 0.1, RUBBLE); f.walls(house, foot, eave, TAR); f.band(house, foot, foot + 0.1, 0.07, TAR);
  saddle(p, f, -X, X, -Z, Z, eave, top, OLD_TILE, TAR, TAR, { over: 0.45, verge: 0.4, gutter: TAR });
  const small = (e, t, y, w = 0.8, h = 1.05) => framed(f, e, t, y, w, h, GREYGREEN, TAR);
  small(north, 2, foot + 0.95); small(north, 4.1, foot + 0.95, 0.9, 1.15); small(south, 4.4, foot + 1.6, 0.8, 0.95);
  // Along the sides only where the slope leaves room for a window.
  for (const e of [west, east]) for (const x of [6, 2.2, -1.4, -4.6]) { const y = eave - 1.35; if (ground(x, e.n[1] * (Z + 0.3)) < y - 0.15) small(e, along(e, x, e.n[1] * Z), y, 0.8, 0.9); }
  // The porch at the uphill end: a low lean-to with its door towards the park.
  const a = -X - 1.6, ring = rect(a, -X, -0.6, 3); f.walls(ring, -drop, eave - 0.45, TAR); f.quad(OLD_TILE, [a - 0.25, eave - 0.5, -0.85], [a - 0.25, eave - 0.5, 3.05], [-X, eave + 0.1, 3.05], [-X, eave + 0.1, -0.85], [-0.3, 1, 0]);
  f.quad(TAR, [a - 0.25, eave - 0.56, -0.85], [a - 0.25, eave - 0.56, 3.05], [-X, eave + 0.04, 3.05], [-X, eave + 0.04, -0.85], [0.3, -1, 0]);
  for (const [z, s] of [[-0.6, -1], [3, 1]]) f.tri(TAR, [a, eave - 0.45, z], [-X, eave - 0.45, z], [-X, eave, z], [0, 0, s]);
  const sill = Math.max(ground(-X - 0.8, 3.2), 0.5); f.window(-X - 0.8, 3, 0, 1, sill, 0.9, Math.min(1.9, eave - 0.55 - sill), { frame: TAR, fw: 0.08, out: 0.04, depth: 0.08, glass: PLANK, planks: true, door: true });
  for (const e of walls) joints(f.fine, e, foot + 0.1, e === west || e === east ? eave - 0.2 : (_, z) => under(eave, top, Z, z), SEAM, f.holes(e), 0.3);
  p.block(-0.5, 0.3, top - 0.4, top + 0.75, -0.35, 0.35, RUBBLE); // a guess: only its foot shows in the photo
  loft(p, f, ground);
}

// ---- log houses: the post mill's and the storehouse

/** Seams between the logs of a wall, broken by the doors, and the crossed ends of the logs at its two corners. */
function logs(p, f, ring, y0, y1) {
  const step = 0.24;
  for (const [i, e] of edges(ring).entries()) {
    const holes = f.holes(e);
    for (let y = y0 + step; y < y1; y += step) {
      let runs = [[0, e.len]];
      for (const [m, w, v, h] of holes) if (y > v - 0.05 && y < v + h + 0.05) runs = runs.flatMap(([a, b]) => [[a, Math.min(b, m - w / 2)], [Math.max(a, m + w / 2), b]]);
      for (const [a, b] of runs) if (b > a) f.fine.block(...at(e, (a + b) / 2), ...e.n, b - a, y - 0.02, y + 0.02, 0.015, CHINK);
    }
    const d = [(e.b[0] - e.a[0]) / e.len, (e.b[1] - e.a[1]) / e.len]; // the ends stick out past both corners, every other course for walls that meet
    for (const [[x, z], s] of [[at(e, 0, -0.1), -1], [at(e, e.len, -0.1), 1]]) for (let y = y0 + (i % 2) * step + 0.02; y < y1 - 0.15; y += 2 * step) f.block(x, z, d[0] * s, d[1] * s, 0.2, y, y + step - 0.05, 0.28, LOG);
  }
}
const planks = { frame: LOG, fw: 0.1, out: 0.05, depth: 0.08, glass: PLANK, planks: true, door: true };
/** Dark gaps down a roof of boards. */
const roofBoards = (f, x0, x1, z, eave, top, mid = 0) => { const k = (top - eave) / z, l = Math.hypot(1, k); for (let x = x0 + 0.25; x < x1; x += 0.25) for (const s of [-1, 1]) { const P = (u, v) => [u, top + 0.175 - k * v, mid + s * v]; f.fine.quad(GAP, P(x, 0.1), P(x + 0.03, 0.1), P(x + 0.03, z + 0.3), P(x, z + 0.3), [0, 1 / l, (s * k) / l]); } };

function mill(p, f, drop, ground) {
  const { x: X, z: Z, eave, top } = MILL, house = rect(-X, X, -Z, Z);
  f.band(house, -drop, 0, 0.08, RUBBLE); f.walls(house, 0, eave, LOG);
  saddle(p, f, -X, X, -Z, Z, eave, top, ROOF, ROOF, LOG, { over: 0.4, verge: 0.35, gutter: ROOF }); roofBoards(f, -X - 0.3, X + 0.3, Z, eave, top);
  for (const s of [-1, 1]) { const y = Math.max(ground(-2.6, s * Z), ground(-1.4, s * Z), 0) + 0.08; f.window(-2, s * Z, 0, s, y, 1.15, 1.9 - y, planks); } // a door on either side
  logs(p, f, house, 0, eave);
  for (const s of [-1, 1]) for (let y = 0.26; y < eave - 0.2; y += 0.48) f.block(-1.1, s * Z, 0, s, 0.2, y, y + 0.19, 0.18, LOG); // ends of the wall between the two rooms
  postMill(p, f, ground);
}

const TURN = 0.35, AHEAD = [Math.cos(TURN), -Math.sin(TURN)], SIDE = [Math.sin(TURN), Math.cos(TURN)]; // the way the sails look, and across it
/** A narrow boarded body with a rounded top, on beams across the ridge; four lattice sails and ropes to the ground. */
function postMill(p, f, ground) {
  const c = 1.55, P = (u, v, y) => [c + AHEAD[0] * u + SIDE[0] * v, y, AHEAD[1] * u + SIDE[1] * v], G = (u, v) => { const q = P(u, v, 0); return [q[0], q[2]]; };
  const y0 = MILL.top + 0.55, y1 = y0 + 3.4, L = 0.95, W = 0.72, body = [G(-L, -W), G(L, -W), G(L, W), G(-L, W)];
  f.walls(body, y0, y1, WEATHERED); f.quad(PLANK, ...body.map(([x, z]) => [x, y0, z]), [0, -1, 0]);
  for (const e of edges(body)) joints(f.fine, e, y0, y1, GAP, [], 0.2);
  for (const v of [-0.4, 0.4]) beam(p, P(-1.1, v, y0 - 0.1), P(1.1, v, y0 - 0.1), 0.2, PLANK);
  for (const u of [-0.6, 0.6]) { beam(p, P(u, -0.75, y0 - 0.28), P(u, 0.75, y0 - 0.28), 0.18, PLANK); for (const v of [-0.6, 0.6]) beam(p, P(u, v, MILL.eave + 0.5), P(u, v, y0 - 0.2), 0.16, PLANK); }
  const n = 8, R = W + 0.12, arc = (i, u) => P(u, -Math.cos((i * Math.PI) / n) * R, y1 + Math.sin((i * Math.PI) / n) * R * 0.95), l = L + 0.14, dir = (q) => [q * AHEAD[0], 0, q * AHEAD[1]];
  for (let i = 0; i < n; i++) {
    const m = ((i + 0.5) * Math.PI) / n; f.quad(PLANK, arc(i, -l), arc(i, l), arc(i + 1, l), arc(i + 1, -l), [-Math.cos(m) * SIDE[0], Math.sin(m), -Math.cos(m) * SIDE[1]]);
    for (const s of [-1, 1]) f.tri(PLANK, P(s * l, 0, y1), arc(i, s * l), arc(i + 1, s * l), dir(s));
  }
  for (const s of [-1, 1]) for (const h of [0.2, 0.4, 0.6]) { const v = Math.sqrt(1 - (h / R / 0.95) ** 2) * R; f.fine.quad(CHINK, P(s * (l + 0.01), -v, y1 + h), P(s * (l + 0.01), v, y1 + h), P(s * (l + 0.01), v, y1 + h + 0.03), P(s * (l + 0.01), -v, y1 + h + 0.03), dir(s)); }
  f.quad(PLANK, P(-l, -R, y1), P(l, -R, y1), P(l, R, y1), P(-l, R, y1), [0, -1, 0]);
  // Sails: one pair nearly upright, one nearly level, each a stock with rungs and a lath on either side.
  const hub = y1 - 0.15, u = l + 0.35; beam(p, P(L - 0.2, 0, hub), P(u + 0.15, 0, hub), 0.24, PLANK);
  for (let k = 0; k < 4; k++) {
    const a = 0.12 + (k * Math.PI) / 2, D = [Math.sin(a), Math.cos(a)], S = [D[1], -D[0]], Q = (r, w) => P(u, D[0] * r + S[0] * w, hub + D[1] * r + S[1] * w);
    beam(p, Q(0, 0), Q(3.3, 0), 0.13, WEATHERED); for (const w of [-0.28, 0.45]) beam(p, Q(0.9, w), Q(3.25, w), 0.045, WEATHERED);
    for (let r = 0.95; r < 3.3; r += 0.38) beam(p, Q(r, -0.3), Q(r, 0.48), 0.04, WEATHERED);
  }
  for (const [a, b] of [[-2.6, -4], [-2.6, 3], [2.2, -3.4], [2.2, 3.4]]) { const g = G(a, b); p.limb(P(a > 0 ? L : -L, Math.sign(b) * W, y1 - 0.3), [g[0], ground(...g) - 0.1, g[1]], 0.012, 0.012, GAP, 3); }
}

/** The storehouse: logs below, an upper floor of upright boards that juts out over them, a door to each floor towards the park. */
function loft(p, f, ground) {
  const { x, z, a, c, eave, top } = LOFT, J = 0.35, foot = ground(x, z + c) + 0.25, floor = eave - 2.35, low = rect(x - a, x + a, z - c, z + c), high = rect(x - a - J, x + a + J, z - c, z + c + J);
  f.band(low, Math.min(...low.map((v) => ground(...v))) - 0.3, foot, 0.08, RUBBLE); f.walls(low, foot, floor, LOG); f.walls(high, floor, eave, PLANK); f.quad(LOG, ...high.map(([u, v]) => [u, floor, v]), [0, -1, 0]);
  saddle(p, f, x - a - J, x + a + J, z - c, z + c + J, eave, top, ROOF, ROOF, PLANK, { over: 0.4, verge: 0.35, gutter: ROOF }); roofBoards(f, x - a - J - 0.3, x + a + J + 0.3, c + J / 2, eave, top, z + J / 2);
  f.window(x - 1, z + c, 0, 1, foot + 0.05, 1.1, Math.min(1.8, floor - foot - 0.2), planks); f.window(x + 1.2, z + c + J, 0, 1, floor + 0.15, 0.95, 1.75, planks); logs(p, f, low, foot, floor);
  for (const e of edges(high)) joints(f.fine, e, floor, eave - 0.1, CHINK, f.holes(e), 0.24);
}
