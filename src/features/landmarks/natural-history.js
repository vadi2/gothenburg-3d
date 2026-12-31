// Göteborgs naturhistoriska museum on the oak hill over Linnéplatsen: a red brick castle round a closed yard, 1916 to 1923, by Ernst Torulf, with a flat-roofed wing of 1977 in the south.
// Plan and eaves from the city's base map, roofs from its aerial photo of 2025, the tower's dome, lantern and spire measured in photos in the city's reports on Linnéplatsen
// (2024 and 2025), as are the gateway and the long side of the gallery. Along x runs west (-) to east (+), -z is north; heights over the gravel at the gateway.
// Guesses: the windows towards the yard and on the north and west sides, the heights of the lower ridges, the west side of the new wing.
import { paint } from '../../core/landmark-kit.js';
import { at, edges, lid, rect } from './facade.js';

const BRICK = paint('#ad7561', 'brick'), FRIEZE = paint('#9c6655', 'brick'), NEW_BRICK = paint('#ad7d63', 'brick'), TILE = paint('#b8785c', 'tile'), LOW_TILE = paint('#a46a53', 'tile'), HIGH_TILE = paint('#bb773f', 'tile'), ROCK = paint('#77706a', 'rubble'), STONE = paint('#a9a498', 'step');
const COPPER = paint('#86a595', 'copper'), DARK = paint('#3b3a37', 0), BOARDS = paint('#5d483b', 'wood'), WHITE = paint('#e2dfd6', 0), OAK = paint('#c4933c', 'wood'), GILT = paint('#c9a03a', 'gold'), FELT = paint('#c9cbc8', 0), SHEET = paint('#b9bcb9', 'copper'), BLACK = paint('#2e2f2f', 0), BOULDER = paint('#a8a196', 'step'), WHALE = paint('#45494b', 0), VOID = paint('#17191b', 0), VENTS = paint('#8f9492', 0);

const HALL = [[-18, -21.5], [9.7, -21.5], [8.9, 33.4], [-19, 33.4]], RAISED = [[-11, -13], [2.5, -13], [1.9, 27], [-11.9, 27]]; // the gallery, and the part of its roof that stands up
const EAVES = 8.2, HALL_EAVES = 9.8;
const TOWER = [-3.85, -21.85], TOWER_TOP = 19.4;
const ROTUNDA = [[-21.8, -37.9], [-15.1, -37.8], [-11.4, -33.6], [-11.4, -25.9], [-15.6, -21.8], [-22.2, -21.9], [-26.7, -26.7], [-26.6, -33.3]];
const STONE_AT = [16.4, 36.2], STONE_R = [2, 1.1], CANOPY = rect(9.6, 13.6, 31.8, 39.6), POSTS = [[13.2, 32.4], [13.2, 39]];
const WING = [[-19, 33.4], [8.9, 33.4], [10.2, 33.7], [10, 39.8], [8.6, 40.8], [8.1, 70.6], [-8.1, 69.9], [-10.2, 69.6], [-19.5, 69.4]], WING_TOP = 6.2;

export default [
  { name: 'Göteborgs naturhistoriska museum', at: [-1036, 1919], origin: [-1036, 1919], heading: -8.5, door: [12.9, -6.5], fine: true, build,
    solids: [rect(STONE_AT[0] - STONE_R[0], STONE_AT[0] + STONE_R[0], STONE_AT[1] - STONE_R[1], STONE_AT[1] + STONE_R[1]), ...POSTS.map(([x, z]) => rect(x - 0.1, x + 0.1, z - 0.1, z + 0.1))] },
];

const middle = ([ax, az], [bx, bz]) => [(ax + bx) / 2, (az + bz) / 2];
const towards = ([ax, az], [bx, bz], d) => { const k = d / Math.hypot(bx - ax, bz - az); return [ax + (bx - ax) * k, az + (bz - az) * k]; };
const up = ([x, z], y) => [x, y, z];

/** Boards under the eaves, from the wall out to the lip of the roof. */
function soffit(p, f, ring, y, over = 0.45) {
  const lip = p.grow(ring, over);
  ring.forEach((a, i) => { const j = (i + 1) % ring.length; f.quad(BOARDS, up(a, y), up(ring[j], y), up(lip[j], y), up(lip[i], y), [0, -1, 0]); });
}

/** Hipped roof over four corners; the ridge runs from the first side to the third and stops `end` metres short of them. */
function hipped(p, f, ring, y0, y1, end, over = 0.45, tile = TILE) {
  soffit(p, f, ring, y0, over);
  const [a, b, c, d] = p.grow(ring, over), m = middle(a, b), n = middle(c, d), r = up(towards(m, n, end + over), y1), s = up(towards(n, m, end + over), y1);
  f.quad(tile, up(b, y0), up(c, y0), s, r, [0, 1, 0]); f.quad(tile, up(d, y0), up(a, y0), r, s, [0, 1, 0]);
  f.tri(tile, up(a, y0), up(b, y0), r, [0, 1, 0]); f.tri(tile, up(c, y0), up(d, y0), s, [0, 1, 0]);
}

/** Walls on a rough stone foot, with a brick frieze under the eaves; `rim` = its upper edge. */
function shell(f, ring, drop, y, foot = 0.8, rim = y) {
  f.band(ring, -drop, foot, 0.12, ROCK); f.walls(ring, -drop, y, BRICK); f.band(ring, rim - 0.55, rim - 0.4, 0.1, FRIEZE); f.band(ring, rim - 0.4, rim, 0.24, BRICK);
}

/** White casements in two floors. */
const sash = { frame: WHITE, fw: 0.08, out: 0.02, depth: 0.16, bars: [1, 2], lit: 0.3 };
const floors = (f, e, n, ys, w, h, o = {}) => { for (const y of ys) f.row(e, n, y, w, h, { ...sash, ...o }); };

/** Distance along a wall to the middle of the pier after the `k`th of `n` windows, for a drainpipe. */
const pier = (e, n, k) => (e.len / n) * k;

/** Something turned on a lathe with eight or sixteen flat sides, sides towards the compass points: `profile` = [radius, height] from the bottom up. */
function turned(f, [cx, cz], profile, y, hex, sides = 8) {
  const P = (i, [r, h]) => { const q = ((i + 0.5) * 2 * Math.PI) / sides; return [cx + Math.cos(q) * r, y + h, cz + Math.sin(q) * r]; };
  for (let k = 1; k < profile.length; k++) for (let i = 0; i < sides; i++) {
    const a = profile[k - 1], b = profile[k], q = ((i + 1) * 2 * Math.PI) / sides, rise = b[1] - a[1];
    f.quad(hex, P(i, a), P(i + 1, a), P(i + 1, b), P(i, b), [Math.cos(q) * rise, a[0] - b[0], Math.sin(q) * rise]);
  }
}

function build(p, f, drop, ground) {
  gallery(p, f, drop); gateway(p, f, drop); castle(p, f, drop); rotunda(p, f, drop); tower(p, f); newWing(p, f, drop, ground);
}

/** The long gallery: two floors of windows under a low tiled roof, whose middle stands up as a boarded box with a band of windows. */
function gallery(p, f, drop) {
  const [, east, south, west] = edges(HALL), long = { a: at(east, 14.5), b: east.b, n: east.n, len: east.len - 14.5 }, raised = edges(RAISED);
  shell(f, HALL, drop, HALL_EAVES);
  floors(f, long, 8, [2.5, 6.2], 1.3, 2); floors(f, west, 10, [2.5, 6.2], 1.3, 2); f.window(...at(south, 3.7), ...south.n, 6.9, 5.6, 2.3, { ...sash, bars: [3, 0] }); // the wide window looks out over the new wing
  { const [x, z] = at(long, long.len - 2.5); f.block(x, z, ...long.n, 1.9, 4.65, 4.9, 0.25, STONE); f.block(x, z, ...long.n, 0.8, 4.9, 5.7, 0.2, STONE); } // carved stone over the southernmost window
  soffit(p, f, HALL, HALL_EAVES); f.slope(p.grow(HALL, 0.45), RAISED, HALL_EAVES, 12.7, LOW_TILE); // on the aerial photos of three years the raised roof is a yellower tile than the slopes below it
  f.walls(RAISED, 12.5, 15.1, BOARDS); hipped(p, f, RAISED, 15.1, 17.4, 6.4, 0.5, HIGH_TILE);
  for (const [e, n] of [[raised[1], 13], [raised[3], 13], [raised[2], 4], [raised[0], 4]]) floors(f, e, n, [13.15], 1.9, 1.4, { bars: [1, 0], frame: WHITE });
  for (const [e, ts] of [[east, [1, 4, 7].map((k) => 14.5 + pier(long, 8, k))], [west, [1, 5, 8].map((k) => pier(west, 10, k))]]) for (const t of ts) f.drain(e, t, -drop, HALL_EAVES - 0.1, { out: 0.26 });
  for (const [x, z] of [[-7.6, 1], [-1.6, 1], [-8, 12], [-2, 12]]) p.box(0.9, 0.7, 0.7, FELT, x, 16.5, z);
}

/** The low part with the old main door, and the house with the steep gable east of it. */
function gateway(p, f, drop) {
  const x0 = 9.6, x1 = 16.2, z0 = -21, z1 = -7.9, front = edges(rect(x0, x1, z0, z1))[2], back = edges(rect(x0, x1, z0, z1))[0], E = 7.1;
  f.band(rect(x0, x1, z0, z1), -drop, 0.5, 0.12, ROCK);
  f.quad(BRICK, [x0, -drop, z1], [x1, -drop, z1], [x1, E, z1], [x0, E, z1], [0, 0, 1]); f.quad(BRICK, [x0, -drop, z0], [x1, -drop, z0], [x1, 6.6, z0], [x0, 6.6, z0], [0, 0, -1]);
  f.block((x0 + x1) / 2, z1, 0, 1, x1 - x0, E - 0.35, E, 0.24, FRIEZE);
  const inside = 2.4, Q = (za, ya, zb, yb, dir) => f.quad(TILE, [inside, ya, za], [x1, ya, za], [x1, yb, zb], [inside, yb, zb], dir); // the ridge runs on into the roof of the gallery
  Q(z1 + 0.4, E, z1 - 0.7, 9.9, [0, 0.4, 1]); Q(z1 - 0.7, 9.9, -12.4, 12.8, [0, 1, 0.5]); Q(z0 - 0.4, 6.5, -12.4, 12.8, [0, 1, -0.5]); // steep, then flatter; one long slope to the yard
  f.quad(BOARDS, [x0, E, z1], [x1, E, z1], [x1, E, z1 + 0.4], [x0, E, z1 + 0.4], [0, -1, 0]); f.quad(BRICK, [x1, E, z1 + 0.4], [x1, 9.9, z1 - 0.7], [x1, 11.05, -10.05], [x1, E, -10.05], [1, 0, 0]); // what stands over the roof of the next house
  ovalWindow(f, 12.9, 8.75, z1 + 0.12); doorway(p, f, ...at(front, front.len / 2));
  floors(f, back, 2, [2.2], 1.2, 1.8);

  // The house with the gable, ridge at right angles to the wing behind it.
  const box = rect(x1, 30.4, z0, z1), [, east, south, west] = edges(box), m = (z0 + z1) / 2, top = 16.9, k = (top - EAVES) / (z1 - m);
  shell(f, box, drop, EAVES, 0.8, 7.85);
  for (const e of [east, west]) f.tri(BRICK, [e.a[0], EAVES, z0], [e.a[0], EAVES, z1], [e.a[0], top - 0.05, m], [e.n[0], 0, 0]);
  for (const [z, s] of [[z1, 1], [z0, -1]]) {
    const a = [x1 - 0.2, 30.7], lip = z + s * 0.4, low = EAVES - 0.4 * k;
    f.quad(TILE, [a[0], low, lip], [a[1], low, lip], [a[1], top, m], [a[0], top, m], [0, 1, s]);
    for (const [x, o] of [[a[1], 1], [a[0], -1]]) f.quad(COPPER, [x, low, lip], [x, top, m], [x, top - 0.28, m], [x, low - 0.2, lip], [o, 0, 0]); // the edge of the gable
    f.quad(BOARDS, [a[0], low, lip], [a[1], low, lip], [a[1], low, z], [a[0], low, z], [0, -1, 0]);
  }
  floors(f, south, 4, [1.5, 5.1], 2, 1.6, { bars: [2, 1] }); floors(f, east, 3, [1.5, 5.1], 1.6, 1.7, { bars: [2, 1] }); floors(f, east, 2, [9.2], 1.1, 1.5); f.window(30.4, m, 1, 0, 12.6, 0.6, 1.5, { ...sash, bars: [0, 1] });
  f.drain(south, 0.35, -drop, EAVES - 0.2, { out: 0.26 });
}

/** Oval window in the steep part of the roof, in a white ring. */
function ovalWindow(f, x, y, z) {
  const ring = (r, k, d) => Array.from({ length: 14 }, (_, i) => [x + Math.cos((i * Math.PI) / 7) * r, y + Math.sin((i * Math.PI) / 7) * r * k, z + d]), outer = ring(0.85, 1.05, 0), glass = ring(0.55, 1.15, 0.05);
  outer.forEach((a, i) => {
    const j = (i + 1) % 14, b = outer[j];
    f.tri(WHITE, [x, y, z], a, b, [0, 0, 1]); f.tri(BLACK, [x, y, z + 0.05], glass[i], glass[j], [0, 0, 1]);
    f.quad(WHITE, a, b, [b[0], b[1], z - 0.8], [a[0], a[1], z - 0.8], [a[0] - x, a[1] - y, 0]);
  });
}

/** The old main door: yellow oak in an arch of pale stone, a carved shield over it, a step. */
function doorway(p, f, x, z) {
  const y = 2.5, r = 1.27, R = 1.95, d = 0.3, P = (q, k, out) => [x + Math.cos(q) * k, y + Math.sin(q) * k, z + out];
  f.window(x, z, 0, 1, 0.16, 2.3, 3.5, { arch: true, glass: OAK, frame: STONE, fw: 0.1, out: 0.1, depth: 0.5, bars: [1, 2], fan: true });
  for (const s of [-1, 1]) f.block(x + s * 1.62, z, 0, 1, 0.66, 0, y, d, STONE);
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI) / 10, b = a + Math.PI / 10, m = a + Math.PI / 20, out = [Math.cos(m), Math.sin(m), 0];
    f.quad(STONE, P(a, r, d), P(b, r, d), P(b, R, d), P(a, R, d), [0, 0, 1]);
    f.quad(STONE, P(a, R, 0), P(b, R, 0), P(b, R, d), P(a, R, d), out); f.quad(STONE, P(a, r, 0), P(b, r, 0), P(b, r, d), P(a, r, d), out.map((k) => -k));
  }
  f.block(x, z, 0, 1, 0.9, 4.75, 5.6, 0.22, STONE); f.block(x, z, 0, 1, 0.6, 5.6, 6.2, 0.18, STONE); p.steps(x, z, 0, 1, 3.4, 0.15, 0.8);
}

/** The wings round the yard: north-west house, north and east wing, and the narrow west wing. */
function castle(p, f, drop) {
  // North-west house, higher than its neighbours.
  { const box = rect(-15, 11.8, -53.2, -39), [north, , south, west] = edges(box); shell(f, box, drop, EAVES); hipped(p, f, [box[3], box[0], box[1], box[2]], EAVES, 14.6, 7);
    floors(f, north, 7, [1.6, 5], 1.3, 1.8); floors(f, west, 3, [1.6, 5], 1.3, 1.8); floors(f, south, 6, [2.1, 5.2], 1.3, 1.8, { skip: (i) => i === 5 }); } // the last one would lie inside the west wing
  // North and east wing under one roof with a bent ridge that runs into the hip of the north-west house; the outer corner is cut.
  { const wall = [[11.8, -50.2], [25.5, -50.2], [28.4, -47.2], [28.6, -21], [17.8, -21], [17.8, -38.9], [11.8, -38.9]], sides = edges(wall), over = p.grow(wall, 0.45), top = 13, G = up([6.4, -44.5], top), K = up([23.1, -44.5], top), Z = up([23.2, -16], top);
    shell(f, wall, drop, EAVES); soffit(p, f, wall, EAVES); const E = (i, z) => [over[i][0], EAVES, z ?? over[i][1]];
    f.quad(TILE, E(0), E(1), K, G, [0, 1, 0]); f.tri(TILE, E(1), E(2), K, [0, 1, 0]); f.quad(TILE, E(2), E(3, -19), Z, K, [0, 1, 0]); f.quad(TILE, E(4, -19), E(5), K, Z, [0, 1, 0]); f.quad(TILE, E(5), E(6), G, K, [0, 1, 0]);
    floors(f, sides[0], 4, [1.6, 5], 1.3, 1.8); floors(f, sides[1], 1, [1.6, 5], 1.3, 1.8); floors(f, sides[2], 7, [1.6, 5], 1.3, 1.8); floors(f, sides[4], 5, [1.6, 5], 1.3, 1.8); floors(f, sides[5], 2, [1.6, 5], 1.3, 1.8);
    for (const k of [2, 5]) f.drain(sides[2], pier(sides[2], 7, k), -drop, EAVES - 0.2, { out: 0.26 }); }
  { const box = rect(-15.6, -10.6, -39.5, -21), east = edges(box)[1]; shell(f, box, drop, EAVES); hipped(p, f, box, EAVES, 9.6, 0.2); floors(f, east, 4, [1.6, 5], 1.3, 1.8); }
  // A chimney with a hat, and copper housings on the ridges.
  f.chimney(23.1, -43.5, 11.5, 15, 1.5, 1.2, BRICK); for (const [x, z, w, y] of [[23.1, -34, 1.6, 14.6], [23.1, -26, 1.2, 13.9], [8.6, -46.1, 1.2, 14.4]]) { p.box(w, 3.4, w, COPPER, x, y - 1.7, z); p.box(w + 0.3, 0.12, w + 0.3, COPPER, x, y + 0.05, z); }
}

/** The low, eight-sided tower on the west side: blind brick on rough granite, a copper roof with a round dome. */
function rotunda(p, f, drop) {
  const centre = [0, 1].map((k) => ROTUNDA.reduce((sum, q) => sum + q[k], 0) / 8), eaves = 9.7, inner = ROTUNDA.map((q) => q.map((v, k) => centre[k] + (v - centre[k]) * 0.6));
  shell(f, ROTUNDA, drop, eaves, 2.6); f.band(ROTUNDA, eaves, eaves + 0.12, 0.45, COPPER); lid(f, inner, centre, 11, COPPER); f.slope(p.grow(ROTUNDA, 0.45), inner, eaves + 0.12, 11, COPPER);
  turned(f, centre, [[5.1, 10.6], [5.1, 11.5], [4.95, 12.2], [4.4, 13.1], [3.4, 13.9], [2.1, 14.5], [0.85, 14.8], [0.85, 15.3], [0.5, 15.6], [0, 15.8]], 0, COPPER, 16);
  for (let i = 0; i < 8; i++) { const [a, b] = [ROTUNDA[i], inner[i]]; p.limb(up(a, eaves + 0.2), up(b, 11.02), 0.05, 0.05, COPPER, 4); }
}

/** The middle tower: eight-sided brick, an onion of copper, a dark lantern with grilles, a small onion, and a long needle with a gilt crown. */
function tower(p, f) {
  const [cx, cz] = TOWER, oct = (r) => Array.from({ length: 8 }, (_, i) => { const q = ((i + 0.5) * Math.PI) / 4; return [cx + Math.cos(q) * r, cz + Math.sin(q) * r]; }), ring = oct(3.95), y = TOWER_TOP;
  f.walls(ring, 0, y, BRICK); f.band(ring, y - 1, y - 0.8, 0.1, FRIEZE); f.band(ring, y - 0.35, y, 0.22, FRIEZE); f.band(ring, y, y + 0.12, 0.34, COPPER);
  { const yard = edges(ring).find((e) => e.n[1] < -0.99); for (const h of [4, 8]) f.window(...at(yard, yard.len / 2), ...yard.n, h, 0.7, 1.5, { ...sash, arch: true, bars: [0, 2] }); } // stairs
  const onion = (r0, r, r1, h) => [0, 0.08, 0.2, 0.34, 0.48, 0.62, 0.75, 0.87, 1].map((t, i) => [[r0, r0 * 0.4 + r * 0.6, r * 0.93, r, r * 0.985, r * 0.9, r * 0.76 + r1 * 0.04, r1 + (r - r1) * 0.24, r1][i], t * h]);
  const lift = (list, d) => list.map(([r, h]) => [r, h + d]);
  turned(f, TOWER, [[4.2, 0.12], [2.3, 0.62]], y, COPPER); turned(f, TOWER, lift(onion(2.2, 3.15, 1.5, 4.2), 0.55), y, COPPER, 16);
  // Lantern.
  turned(f, TOWER, [[1.4, 4.7], [1.95, 4.7], [1.95, 4.9], [1.55, 4.9], [1.55, 6.2], [2.05, 6.2], [2.05, 6.4], [1.35, 6.7], [1.35, 6.9]], y, DARK);
  for (const e of edges(oct(1.55))) { // a grille in every side
    const m = e.len / 2, P = (t, h) => up(at(e, t, 0.02), y + h), n = [e.n[0], 0, e.n[1]]; f.quad(VOID, P(0.18, 5.05), P(e.len - 0.18, 5.05), P(e.len - 0.18, 6.05), P(0.18, 6.05), n);
    for (const s of [-0.25, 0, 0.25]) f.fine.block(...at(e, m + s), ...e.n, 0.05, y + 5.05, y + 6.05, 0.06, DARK); for (const h of [5.35, 5.7]) f.fine.block(...at(e, m), ...e.n, e.len - 0.36, y + h, y + h + 0.05, 0.05, DARK); f.block(...e.a, ...e.n, 0.16, y + 4.9, y + 6.2, 0.1, DARK);
  }
  turned(f, TOWER, lift(onion(1.05, 1.32, 0.72, 2.2), 6.9), y, COPPER, 16);
  turned(f, TOWER, [[0.6, 9.1], [0.9, 9.1], [0.9, 9.25], [0.28, 9.4], [0.34, 11.5], [0.36, 13.4], [0.3, 15.4], [0.18, 17.2], [0.26, 17.25], [0.12, 17.4]], y, COPPER);
  // The crown: a ball, a cage of gilt leaves, a point.
  p.ball(0.24, GILT, cx, y + 17.65, cz); p.limb([cx, y + 17.4, cz], [cx, y + 20.4, cz], 0.05, 0.02, GILT, 5);
  for (let i = 0; i < 8; i++) { const q = (i * Math.PI) / 4, P = (r, h) => [cx + Math.cos(q) * r, y + h, cz + Math.sin(q) * r]; for (const [a, b] of [[[0.12, 17.9], [0.52, 18.4]], [[0.52, 18.4], [0.5, 19]], [[0.5, 19], [0.1, 19.9]]]) p.limb(P(...a), P(...b), 0.045, 0.045, GILT, 4); }
  p.cyl(0.54, 0.54, 0.08, 12, GILT, cx, y + 18.4, cz);
}

/** The wing of 1977: plain red brick, flat roof, a band of glass along the path, the entrance where it meets the gallery. */
function newWing(p, f, drop, ground) {
  const all = edges(WING), path = all[4], south = [all[5], all[7]], west = all[8], top = WING_TOP, foot = (e, t) => ground(...at(e, t, 1));
  f.walls(WING, -drop - 1.5, top, NEW_BRICK); f.band(WING, top, top + 0.28, 0.1, BLACK);
  for (const e of all) f.quad(BLACK, up(e.a, top), up(e.b, top), up(e.b, top + 0.28), up(e.a, top + 0.28), [-e.n[0], 0, -e.n[1]]);
  p.prism(WING, top - 0.3, top + 0.1, NEW_BRICK, SHEET);
  const metal = { frame: BLACK, bar: BLACK, fw: 0.1, out: 0.04, depth: 0.18, lit: 0.6 }, g = foot(path, path.len / 2), sill = Math.max(-0.4, g + 1.7);
  for (let i = 0; i < 6; i++) f.window(...at(path, 2.4 + 4.2 * i), ...path.n, sill, 4, 2.5, { ...metal, bars: [4, 1] });
  f.block(...at(path, 12.9), ...path.n, 25.6, sill + 2.55, sill + 3.1, 0.12, BLACK);
  for (let i = 0; i < 6; i++) { const t = 3.4 + 4.2 * i, y = foot(path, t) + 0.2; if (sill - y > 1.5) f.window(...at(path, t), ...path.n, y, 1.7, Math.min(1.3, sill - y - 0.35), { ...metal, bars: [5, 0] }); } // cellar, behind bars
  // Entrance under a flat canopy on posts.
  { const porch = all[2], e = foot(porch, 3), [x, z] = at(porch, 3); f.window(x, z, ...porch.n, e + 0.05, 4.6, 2.5, { ...metal, bars: [4, 0], lit: 1 });
    f.walls(CANOPY, e + 2.85, e + 3.2, BOARDS); for (const [y, s] of [[e + 3.2, 1], [e + 2.85, -1]]) f.quad(s > 0 ? BLACK : BOARDS, ...CANOPY.map((q) => up(q, y)), [0, s, 0]);
    for (const [px, pz] of POSTS) { const y0 = ground(px, pz) - 0.2; p.box(0.16, e + 2.9 - y0, 0.16, BLACK, px, (e + 2.9 + y0) / 2, pz); } fluke(f, 12, e + 3.2, 35.6); boulder(f, ...STONE_AT, ground(...STONE_AT)); f.window(...at(all[2], 3), ...all[2].n, e + 3.6, 4.2, 2, { ...metal, bars: [2, 0], lit: 1 }); }
  for (const e of south) { const n = Math.round(e.len / 3.6), y = Math.max(foot(e, e.len / 2) + 1, 0); f.row(e, n, y, 1.7, 1.2, { ...metal, bars: [1, 0] }); if (e === south[1]) f.row(e, n, y + 3, 1.7, 1.2, { ...metal, bars: [1, 0] }); }
  f.row(west, 7, 2.6, 1.7, 1.2, { ...metal, bars: [1, 0] });
  // The slanting fin over the south front.
  { const [a, b] = [[-10.2, 69.6], [-9.9, 72.6]], y = top + 1.5; f.walls([a, [a[0] + 0.45, a[1]], [b[0] + 0.45, b[1]], b], -drop - 1.5, top, NEW_BRICK); const P = (q, d, h) => [q[0] + d, h, q[1]];
    for (const [d, s] of [[0, -1], [0.45, 1]]) f.quad(NEW_BRICK, P(a, d, top - 0.1), P(b, d, top - 0.1), P(b, d, y), P(a, d, top + 0.3), [s, 0, 0]); f.quad(BLACK, P(a, 0, top + 0.3), P(a, 0.45, top + 0.3), P(b, 0.45, y), P(b, 0, y), [0, 1, 0]); f.quad(NEW_BRICK, P(b, 0, top - 0.1), P(b, 0.45, top - 0.1), P(b, 0.45, y), P(b, 0, y), [0, 0, 1]); }
  // Plant on the roof, and a long skylight in green sheet.
  p.box(3.4, 1.8, 3.4, VENTS, -13.5, top + 1, 36.4); p.box(2.2, 1.4, 16, FELT, -9.6, top + 0.8, 50); p.box(1.6, 1.1, 7, COPPER, -14.6, top + 0.65, 52);
}

/** A whale's tail standing on the canopy, as if it dives through it. */
function fluke(f, x, y, z) {
  const spine = [[0.85, 0], [0.58, 0.5], [0.4, 0.95], [0.3, 1.35]];
  for (let k = 1; k < spine.length; k++) for (let i = 0; i < 8; i++) {
    const P = (q, [r, h]) => [x + Math.cos((q * Math.PI) / 4) * r * 0.7, y + h, z + Math.sin((q * Math.PI) / 4) * r], m = ((i + 0.5) * Math.PI) / 4;
    f.quad(WHALE, P(i, spine[k - 1]), P(i + 1, spine[k - 1]), P(i + 1, spine[k]), P(i, spine[k]), [Math.cos(m), 0.3, Math.sin(m)]);
  }
  // Two lobes, seen from the path: out and up from the stem, then drooping to a point that sweeps back.
  const lobe = [[0, 1.25, -0.45, 0.4], [0.7, 1.65, -0.5, 0.6], [1.4, 1.8, -0.3, 0.75], [2.1, 1.6, 0.1, 0.8], [2.6, 1.2, 0.65, 0.7]]; // along z, height, front edge, back edge
  for (const s of [-1, 1]) for (let i = 1; i < lobe.length; i++) for (const [d, n] of [[0.14, 1], [-0.14, -1]]) {
    const P = ([t, h], edge, k) => [x - edge, y + h + k, z + s * t], [a, b] = [lobe[i - 1], lobe[i]], ma = (a[2] + a[3]) / 2, mb = (b[2] + b[3]) / 2;
    f.quad(WHALE, P(a, a[2], 0), P(b, b[2], 0), P(b, mb, d), P(a, ma, d), [0, n, 0]); f.quad(WHALE, P(a, ma, d), P(b, mb, d), P(b, b[3], 0), P(a, a[3], 0), [0, n, 0]);
  }
}

/** The great rounded boulder beside the entrance. */
function boulder(f, x, z, y) {
  const rise = [[-0.4, 0.9], [0.2, 0.99], [0.6, 1], [0.95, 0.93], [1.25, 0.78], [1.47, 0.56], [1.6, 0.3], [1.66, 0]], P = (i, [h, r]) => { const q = (i * Math.PI) / 11, bump = 1 + 0.07 * Math.sin(q * 3 + h * 2); return [x + Math.cos(q) * STONE_R[0] * r * bump, y + h * (1 - 0.1 * Math.cos(q) * r), z + Math.sin(q) * STONE_R[1] * r * bump]; };
  for (let k = 1; k < rise.length; k++) for (let i = 0; i < 22; i++) { const q = ((i + 0.5) * Math.PI) / 11; f.quad(BOULDER, P(i, rise[k - 1]), P(i + 1, rise[k - 1]), P(i + 1, rise[k]), P(i, rise[k]), [Math.cos(q), k, Math.sin(q)]); }
}
