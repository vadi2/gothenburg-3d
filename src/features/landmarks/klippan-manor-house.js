// Kungsladugården's manor house of 1868 in Klippan: one long low floor in cream-yellow upright boards, white surrounds round green-grey sashes, a plain
// saddle roof of orange tiles that moss has turned dark towards the garden, two broad black chimneys.
// Outline from the map; fronts, the south-east gable, roof and colours read off four photos in a heritage report and an aerial photo
// (docs/reference/klippan-manor.md), heights from the city's base map and the photos. Guesses: the north-west gable's porch, deck and stair in detail.
// Local frame: +z = the front to the garden, x along it towards the north-west, y = 0 on the ground at the garden door.
import { paint } from '../../core/landmark-kit.js';
import { awning } from './corner-turrets.js';
import { UNLIT, at, edges, joints, rect } from './facade.js';
import { saddle } from './klippan-houses.js';
import { framed } from './liseberg-manor.js';

const flat = (hex) => paint(hex, 0);
const BOARDS = flat('#d9cfae'), JOINT = flat('#c0b694'), WHITE = flat('#e6e5df'), SASH = flat('#6b7a6e'), DOOR = paint('#5f7a68', 'wood'), FOOT = paint('#6d6c69', 'rubble'), STEP = paint('#96938c', 'step');
const TILE = paint('#bf6a45', 'tile'), MOSSY = paint('#6e5a4b', 'tile'), BLACK = flat('#2b2d30'), SLATE = paint('#55565a', 'step'), IRON = flat('#2a2c2d'), WOOD = paint('#6a5747', 'wood'), METER = flat('#8a939a');

const X = 9.6, Z = 6.7, BASE = 0.6, EAVE = 4.8, TOP = 9.4; // walls, top of the stone foot, eaves, ridge
const BAYS = [-7.55, -5.1, -2.55, 2.55, 5.1, 7.55], SILL = BASE + 1.15, FLOOR = 1; // the garden door's sill
const PORCH = { x1: 12, z0: -5.7, z1: -2.3, top: 3.8 }, DECK = { x1: 15, z0: -6.4, z1: -1.9, y: 0.4 };

export default [
  { name: "Kungsladugården's manor house in Klippan", at: [-3354.3, 1902], origin: [-3354.3, 1902], heading: 137, door: [0, 8.8], fine: true, build: manor,
    solids: [rect(-1, 1, Z, 8.4), rect(-1.2, 1.2, -8, -Z), rect(X, DECK.x1, DECK.z0, DECK.z1), rect(13.6, DECK.x1, -8.4, DECK.z0)] },
];

const under = (z) => EAVE + (TOP - EAVE) * (1 - Math.abs(z) / Z); // underside of the roof over a point of the gable

function manor(p, f, drop) {
  const house = rect(-X, X, -Z, Z), [yard, porchEnd, garden, gable] = edges(house);
  f.band(house, -drop, BASE, 0.08, FOOT); f.walls(house, BASE, EAVE, BOARDS); f.band(house, BASE, BASE + 0.1, 0.1, WHITE);
  for (const e of [yard, garden]) {
    for (const x of BAYS) framed(f, e, Math.abs(x - e.a[0]), SILL, 1, 1.75, SASH, WHITE);
    for (const t of [0.15, e.len - 0.15]) f.drain(e, t, -drop, EAVE - 0.1, { out: 0.06, hex: WHITE });
  }
  saddle(p, f, -X, X, -Z, Z, EAVE, TOP, TILE, WHITE, BOARDS, { over: 0.5, verge: 0.5, front: MOSSY, gutter: WHITE });
  // The gables: two attic windows with a six-sided one on either side, below them a pair of windows off the middle.
  for (const [e, s] of [[gable, -1], [porchEnd, 1]]) {
    const along = (z) => Math.abs(z - e.a[1]);
    for (const z of [-1.9, 1.9]) framed(f, e, along(z), BASE + 4.35, 1, 1.7, SASH, WHITE);
    for (const z of [-4.35, 4.35]) six(f, s * X, s, BASE + 4.35, z);
    if (s < 0) for (const z of [-1.35, 0.35]) framed(f, e, along(z), SILL, 1, 1.75, SASH, WHITE); else for (const z of [0.2, 3.6]) framed(f, e, along(z), SILL, 1, 1.75, SASH, WHITE);
    f.fine.block(s * X, 0, s, 0, 0.16, TOP - 0.95, TOP - 0.7, 0.03, TILE);
    joints(f.fine, e, BASE + 0.1, (t) => under(e.a[1] + ((e.b[1] - e.a[1]) * t) / e.len) - 0.05, JOINT, f.holes(e), 0.22);
  }
  f.block(-X, 2.9, -1, 0, 0.75, BASE + 0.2, BASE + 1.35, 0.22, METER);
  for (const [x, z] of [[-5.3, -0.45], [5.6, -0.45]]) {
    p.box(1.3, 1.9, 0.85, BLACK, x, TOP - 0.15, z); p.box(1.6, 0.14, 1.1, BLACK, x, TOP + 0.85, z);
  }
  gardenDoor(p, f, drop); yardDoor(p, f, drop); northWest(p, f, drop);
  for (const e of [yard, garden]) joints(f.fine, e, BASE + 0.1, EAVE - 0.25, JOINT, f.holes(e), 0.22);
}

/** Six-sided attic window in a gable, flat on the boards. */
function six(f, x, s, y, z) {
  const P = (r, i, d) => { const a = ((i + 0.5) * Math.PI) / 3; return [x + s * d, y + Math.sin(a) * r, z + Math.cos(a) * r]; }, n = [s, 0, 0];
  for (const [r, d, hex] of [[0.47, 0.05, WHITE], [0.3, 0.06, SASH], [0.24, 0.07, UNLIT]]) for (let i = 0; i < 6; i++) f.tri(hex, [x + s * d, y, z], P(r, i, d), P(r, i + 1, d), n);
  for (let i = 0; i < 6; i++) f.quad(WHITE, P(0.47, i, 0), P(0.47, i + 1, 0), P(0.47, i + 1, 0.05), P(0.47, i, 0.05), [0, Math.sin(((i + 1) * Math.PI) / 3), Math.cos(((i + 1) * Math.PI) / 3)]);
}

const leaf = { frame: WHITE, fw: 0.14, out: 0.05, depth: 0.12, glass: DOOR, bars: [1, 1], panes: true, door: true };

/** Dark steps with an iron rail on both sides, a black sheet hood over the door. */
function gardenDoor(p, f, drop) {
  f.window(0, Z, 0, 1, FLOOR, 1.05, 2.5, leaf);
  for (let i = 0; i < 5; i++) p.block(-0.9, 0.9, -drop, FLOOR - i * 0.2, Z + (i ? 0.4 + i * 0.27 : 0), Z + 0.67 + i * 0.27, SLATE);
  for (const s of [-1, 1]) {
    const x = s * 0.93, top = Z + 0.6, foot = Z + 1.7;
    for (const [z, y] of [[Z + 0.08, FLOOR], [top, FLOOR], [foot, 0.1]]) p.box(0.05, 0.95, 0.05, IRON, x, y + 0.47, z);
    for (const h of [0.93, 0.5]) { p.limb([x, FLOOR + h, Z + 0.08], [x, FLOOR + h, top], 0.025, 0.025, IRON, 5); p.limb([x, FLOOR + h, top], [x, 0.1 + h, foot], 0.025, 0.025, IRON, 5); }
  }
  awning(f, [0, Z], [0, 1], 1.95, 3.75, 4.4, 0.9, BLACK);
}

/** Three low stone steps; a small saddle roof on white brackets, with a crossed truss in its gable. */
function yardDoor(p, f, drop) {
  const y = BASE + 0.05, H = 3.55, R = 4.2, W = 1.2, out = -Z - 1.05;
  f.window(0, -Z, 0, -1, y, 1.05, 2.45, leaf);
  for (let i = 0; i < 3; i++) p.block(-1.1, 1.1, -drop, y - i * 0.17, -Z - 0.6 - i * 0.32, -Z, STEP);
  for (const s of [-1, 1]) {
    const n = [s * (R - H), W, 0], q = (hex, d, dir) => f.quad(hex, [0, R + d, -Z], [0, R + d, out], [s * W, H + d, out], [s * W, H + d, -Z], dir);
    q(BLACK, 0.08, n); q(WHITE, 0, n.map((v) => -v));
    f.quad(BLACK, [s * W, H, out], [s * W, H, -Z], [s * W, H + 0.08, -Z], [s * W, H + 0.08, out], [s, 0, 0]);
    f.quad(WHITE, [0, R - 0.1, out], [s * W, H - 0.1, out], [s * W, H + 0.08, out], [0, R + 0.08, out], [0, 0, -1]);
    p.limb([s * (W - 0.15), H - 0.02, out + 0.1], [s * (W - 0.15), H - 0.95, -Z], 0.045, 0.045, WHITE, 4); p.limb([s * (W - 0.15), H, out + 0.1], [s * (W - 0.15), H, -Z], 0.045, 0.045, WHITE, 4);
    p.limb([s * (W - 0.15), H + 0.02, out + 0.06], [-s * 0.45, H + 0.36, out + 0.06], 0.03, 0.03, WHITE, 4);
  }
  p.limb([-W, H + 0.02, out + 0.06], [W, H + 0.02, out + 0.06], 0.04, 0.04, WHITE, 4);
}

/** The north-west end: a low boarded porch, and a wooden deck with rails and steps down towards the yard. */
function northWest(p, f, drop) {
  const { x1, z0, z1, top } = PORCH, ring = rect(X, x1, z0, z1), [south, west, north] = edges(ring), D = DECK;
  f.walls(ring, D.y, top, BOARDS); f.band(ring, D.y, D.y + 0.12, 0.05, WHITE);
  f.window(...at(west, west.len / 2), ...west.n, D.y + 0.05, 1, 2.2, leaf); framed(f, north, north.len / 2, SILL, 0.8, 1.4, SASH, WHITE);
  for (const e of [south, west, north]) joints(f.fine, e, D.y + 0.12, top - 0.1, JOINT, f.holes(e), 0.22);
  const a = [X, z0 - 0.25], b = [x1 + 0.3, z1 + 0.25], up = top + 0.35, P = (x, z, d) => [x, (x < x1 ? up : top) + d, z];
  f.quad(BLACK, P(a[0], a[1], 0.1), P(b[0], a[1], 0.1), P(b[0], b[1], 0.1), P(a[0], b[1], 0.1), [0, 1, 0]); f.quad(WHITE, P(a[0], a[1], 0), P(b[0], a[1], 0), P(b[0], b[1], 0), P(a[0], b[1], 0), [0, -1, 0]);
  f.quad(WHITE, P(b[0], a[1], -0.05), P(b[0], b[1], -0.05), P(b[0], b[1], 0.1), P(b[0], a[1], 0.1), [1, 0, 0]);
  for (const [z, s] of [[a[1], -1], [b[1], 1]]) f.quad(WHITE, P(a[0], z, -0.05), P(b[0], z, -0.05), P(b[0], z, 0.1), P(a[0], z, 0.1), [0, 0, s]);
  for (const [z, s] of [[z0, -1], [z1, 1]]) f.tri(BOARDS, [X, top, z], [x1, top, z], [X, up, z], [0, 0, s]);
  p.block(X, D.x1, -drop, D.y, D.z0, D.z1, WOOD);
  for (let i = 0; i < 3; i++) p.block(13.7, D.x1, -drop, D.y - 0.2 * (i + 1), D.z0 - 0.35 * (i + 1), D.z0 - 0.35 * i, WOOD);
  const rail = (u, v) => { // posts and three boards from one point of the deck to another
    const l = Math.hypot(v[0] - u[0], v[1] - u[1]), n = Math.max(1, Math.round(l / 1.4));
    for (let i = 0; i <= n; i++) p.box(0.08, 1, 0.08, WOOD, u[0] + ((v[0] - u[0]) * i) / n, D.y + 0.5, u[1] + ((v[1] - u[1]) * i) / n);
    for (const h of [0.35, 0.65, 0.98]) p.limb([u[0], D.y + h, u[1]], [v[0], D.y + h, v[1]], 0.04, 0.04, WOOD, 4);
  };
  const [o, s, n] = [D.x1 - 0.05, D.z0 + 0.05, D.z1 - 0.05]; rail([X + 0.1, n], [o, n]); rail([o, n], [o, s]); rail([X + 0.1, s], [13.65, s]);
}
