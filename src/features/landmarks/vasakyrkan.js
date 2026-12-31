// Vasakyrkan, 1909, Yngve Rasmussen: round arches in rock-faced Bohus granite, a tall copper roof, and a tower with a copper helmet
// at the north-west corner. Plan and eaves after the city's base map, the rest read off the parish's own photographs and the city's
// aerial photographs. No picture of the south and west walls was found: their windows and the doors are guesses.
// +x is east along the nave, +z south, y = 0 the ground at the north wall.
import { paint } from '../../core/landmark-kit.js';
import { LIT, UNLIT, at, edges, rect, wall } from './facade.js';

const STONE = paint('#978f88', 'rubble'), DRESSED = paint('#8b847e', 'ochre'), SHADE = paint('#665f5a', 'ochre');
const GREEN = paint('#7b9a8e', 'copper'), NEWER = paint('#68777a', 'copper'), NEWEST = paint('#79696c', 'copper'), PIPE = paint('#628879', 0);
const DOOR = paint('#4a3423', 'wood'), LOUVRE = paint('#2d3130', 'wood'), DEEP = paint('#191a1a', 0);

export default [
  { name: 'Vasakyrkan', at: [390, 1140], origin: [396, 1139], heading: 7, door: [2, -10.5], hall: true, build, fine: true },
];

const UP = [0, 1, 0], AISLE = 6.7, EAVE = 16, RIDGE = 24.5, MID = 2.5, NORTH = -5.9, SOUTH = 10.9;
const WINDOW = { arch: true, frame: DRESSED, fw: 0.26, bars: [1, 4], bar: PIPE, thick: 0.025, lit: 1 };
const LOW = { ...WINDOW, fw: 0.2, bars: [0, 1], lit: 0.4 };
export const wallOf = (x0, z0, x1, z1, n) => ({ a: [x0, z0], b: [x1, z1], n, len: Math.hypot(x1 - x0, z1 - z0) });
const north = (z, x0, x1) => wallOf(x0, z, x1, z, [0, -1]), south = (z, x0, x1) => wallOf(x0, z, x1, z, [0, 1]);

/** A pair of windows side by side in the middle of a wall. */
function pair(f, e, y, w, h, gap, o) { for (const s of [-1, 1]) { const [x, z] = at(e, e.len / 2 + s * gap); f.window(x, z, ...e.n, y, w, h, o); } }

/** Round window in a stone ring, `y` = its middle. */
function round(p, e, t, y, r, glass) { const [x, z] = at(e, t); p.disc(r + 0.24, DRESSED, x, y, z, ...e.n, 0.1); p.disc(r, glass, x, y, z, ...e.n, 0.12); }

/** The row of small round arches under the high eaves, as a band on corbels with a dark hollow between each two. */
function frieze(f, e, y, step = 0.62) {
  const n = Math.max(1, Math.round(e.len / step)), s = e.len / n, F = f.fine;
  const P = (t, v, d) => { const [x, z] = at(e, t, d); return [x, v, z]; }, N = [e.n[0], 0, e.n[1]];
  f.quad(DRESSED, P(0, y - 0.2, 0.14), P(e.len, y - 0.2, 0.14), P(e.len, y, 0.14), P(0, y, 0.14), N);
  F.quad(SHADE, P(0, y - 0.62, 0.02), P(e.len, y - 0.62, 0.02), P(e.len, y - 0.2, 0.02), P(0, y - 0.2, 0.02), N);
  for (let i = 0; i <= n; i++) {
    const t = i * s, l = Math.max(0, t - 0.1), r = Math.min(e.len, t + 0.1), a = Math.max(0, t - s / 2), b = Math.min(e.len, t + s / 2);
    F.quad(DRESSED, P(l, y - 0.72, 0.14), P(r, y - 0.72, 0.14), P(r, y - 0.36, 0.14), P(l, y - 0.36, 0.14), N);
    F.quad(DRESSED, P(l, y - 0.36, 0.14), P(r, y - 0.36, 0.14), P(b, y - 0.2, 0.14), P(a, y - 0.2, 0.14), N);
  }
}

/** Raking buttress: `side` = its outline as [metres out of the wall, height], from the top down; the last point's height is its foot. Slopes are dressed stone. */
function buttress(f, x, z, n, w, side) {
  const P = (u, [d, y]) => [x - n[1] * u + n[0] * d, y, z + n[0] * u + n[1] * d], foot = [0, side.at(-1)[1]];
  for (let i = 0; i + 1 < side.length; i++) {
    const a = side[i], b = side[i + 1], rake = b[0] > a[0] && a[1] > b[1], up = b[0] - a[0], out = a[1] - b[1], h = w / 2 + (rake ? 0.06 : 0);
    f.quad(rake ? DRESSED : STONE, P(-h, a), P(h, a), P(h, b), P(-h, b), [n[0] * out, up, n[1] * out]);
    for (const s of [-1, 1]) f.tri(STONE, P((s * w) / 2, foot), P((s * w) / 2, a), P((s * w) / 2, b), [-n[1] * s, 0, n[0] * s]);
  }
}

/** Stone cross with a ring round its middle, on a gable; `turn` = its arms run north-south. */
function ringCross(p, x, y, z, turn) {
  const bar = (long, tall, dy) => p.box(turn ? 0.3 : long, tall, turn ? long : 0.3, DRESSED, x, y + dy, z);
  p.box(0.75, 0.5, 0.75, DRESSED, x, y + 0.2, z); bar(0.42, 2.1, 1.4); bar(1.5, 0.42, 1.75);
  for (let i = 0; i < 8; i++) {
    const a = ((i + 0.5) / 8) * Math.PI * 2, b = a + Math.PI / 4, q = (k) => [x + (turn ? 0 : Math.cos(k) * 0.55), y + 1.75 + Math.sin(k) * 0.55, z + (turn ? Math.cos(k) * 0.55 : 0)];
    p.limb(q(a), q(b), 0.1, 0.1, DRESSED, 5);
  }
}

/** Gable rising over the roof behind it: `half` wide each side of (x, z), shoulders at y0, tip at y1, with a coping and stepped corbels (`steps`). */
export function gable(f, x, z, n, half, y0, y1, { stone = STONE, cope = DRESSED, steps = true } = {}) {
  const thick = 0.5;
  const P = (u, y, d) => [x - n[1] * u + n[0] * d, y, z + n[0] * u + n[1] * d], N = [n[0], 0, n[1]];
  f.tri(stone, P(-half, y0, 0), P(half, y0, 0), P(0, y1, 0), N); f.tri(stone, P(-half, y0, -thick), P(half, y0, -thick), P(0, y1, -thick), [-n[0], 0, -n[1]]);
  const l = Math.hypot(half, y1 - y0), cu = half / l, cy = (y1 - y0) / l, k = 0.35 / cu;
  for (const s of [-1, 1]) {
    const lip = s * (half + 0.12), top = y1 + 0.12 * (cy / cu), side = [-n[1] * s * cy, cu, n[0] * s * cy];
    f.quad(cope, P(lip, y0, 0.16), P(0, top, 0.16), P(0, top, -thick), P(lip, y0, -thick), side);
    f.quad(cope, P(lip, y0, 0.16), P(0, top, 0.16), P(0, top - k, 0.16), P(lip, y0 - k, 0.16), N);
    f.quad(cope, P(lip, y0 - k, 0.16), P(0, top - k, 0.16), P(0, top - k, 0), P(lip, y0 - k, 0), side.map((v) => -v));
    f.quad(cope, P(lip, y0, -thick), P(0, top, -thick), P(0, y1, -thick), P(s * half, y0, -thick), [-n[0], 0, -n[1]]);
    f.quad(cope, P(lip, y0, 0.16), P(lip, y0 - k, 0.16), P(lip, y0 - k, -thick), P(lip, y0, -thick), [-n[1] * s, 0, n[0] * s]);
    for (let u = 0.55; steps && u < half - 0.2; u += 0.62) { // corbels stepping up under the coping
      const y = y0 + (y1 - y0) * (1 - u / half) - k, a = s * u - 0.12, b = s * u + 0.12;
      f.fine.quad(cope, P(a, y - 0.62, 0.12), P(b, y - 0.62, 0.12), P(b, y + 0.1, 0.12), P(a, y + 0.1, 0.12), N);
      f.fine.quad(SHADE, P(a - 0.26, y - 0.4, 0.02), P(b + 0.26, y - 0.4, 0.02), P(b + 0.26, y + 0.1, 0.02), P(a - 0.26, y + 0.1, 0.02), N);
    }
  }
}

/** Three stepped windows with round arches, the middle one highest. */
function lancets(f, x, z, n, y, w, h, gap, rise) { for (const s of [-1, 0, 1]) f.window(x - n[1] * s * gap, z + n[0] * s * gap, ...n, y, w, h + (s ? 0 : rise), WINDOW); }

function build(p, f, drop) {
  const foot = (r) => f.band(r, -drop, 0.9, 0.18, DRESSED);
  const block = (r, eave) => { foot(r); f.walls(r, 0.9, eave, STONE); };
  nave(p, f, drop, block); southSide(p, f, drop, foot); ends(p, f, drop, block); tower(p, f, drop, foot); doors(p, f, drop);
}

const X0 = -23.4, CHOIR = 13.3, X1 = 20.9, BAY = 9.1;

function nave(p, f, drop, block) {
  // North aisle with its lean-to roof, and the wall above it.
  const aisle = north(-9, -11.2, CHOIR), upper = north(NORTH, -14, CHOIR);
  f.block(1.05, -9, 0, -1, 24.5, -drop, 0.9, 0.18, DRESSED); wall(f, aisle, 0.9, AISLE, STONE);
  f.quad(GREEN, [-14, AISLE - 0.1, -9.3], [CHOIR, AISLE - 0.1, -9.3], [CHOIR, 8.6, NORTH], [-14, 8.6, NORTH], UP);
  f.block(1.05, -9, 0, -1, 24.5, AISLE - 0.35, AISLE - 0.05, 0.28, DRESSED);
  wall(f, upper, 8, EAVE, STONE); frieze(f, upper, EAVE - 0.1);
  wall(f, north(NORTH, X0, -14), -drop, EAVE, STONE); // behind the tower
  for (let i = 0; i < 3; i++) {
    const x = CHOIR - BAY * i;
    pair(f, north(NORTH, x - BAY, x), 9.5, 1.15, 4.5, 1.05, WINDOW);
    pair(f, north(-9, Math.max(x - BAY, -11.2), x), 2.2, 0.7, 1.9, 0.8, LOW);
    if (i) buttress(f, x, NORTH, [0, -1], 0.85, [[0, 15.1], [0.55, 15.1], [0.95, 13.7], [0.95, 12.9], [3.7, 7.6], [3.7, 7], [3.7, -drop]]);
    f.drain(upper, x - 0.85 + 14, 8.3, EAVE - 0.3, { hex: PIPE }); f.drain(aisle, Math.max(0.5, x - 0.85 + 11.2), 0, AISLE - 0.2, { hex: PIPE });
  }
  // The roof: on the south side it runs on at the same slope over the gallery. The western third has newer, darker copper.
  const rake = RIDGE - EAVE, k = rake / (SOUTH - MID), lip = 0.35, seam = -12.5;
  for (const [a, b, hex] of [[X0 + 0.4, seam, NEWER], [seam, CHOIR - 0.4, GREEN]]) {
    f.quad(hex, [a, EAVE - lip * k, NORTH - lip], [b, EAVE - lip * k, NORTH - lip], [b, RIDGE, MID], [a, RIDGE, MID], UP);
    f.quad(hex, [a, EAVE, SOUTH], [b, EAVE, SOUTH], [b, RIDGE, MID], [a, RIDGE, MID], UP);
  }
  f.quad(DRESSED, [X0, EAVE - lip * k, NORTH - lip], [CHOIR, EAVE - lip * k, NORTH - lip], [CHOIR, EAVE - lip * k, NORTH], [X0, EAVE - lip * k, NORTH], [0, -1, 0]);
  p.box(CHOIR - X0 - 0.8, 0.16, 0.3, PIPE, (X0 + CHOIR) / 2, RIDGE + 0.04, MID);
  for (let i = 0; i < 8; i++) for (const t of [0.22, 0.72]) p.box(0.3, 0.22, 0.3, SHADE, -11 + i * 3 + (t > 0.5 ? 1.5 : 0), RIDGE - rake * t + 0.05, MID - (MID - NORTH) * t); // small vents
  // Choir: a little lower, crossed by a roof with a tall gable to the north, above the vestry. Its sheet is pinkish brown on the aerial photos.
  const cx = (CHOIR + X1) / 2, half = (X1 - CHOIR) / 2, zn = NORTH - 0.6;
  f.quad(NEWEST, [CHOIR, EAVE - 0.4, SOUTH + 0.35], [X1 - 0.4, EAVE - 0.4, SOUTH + 0.35], [X1 - 0.4, RIDGE - 0.6, MID], [CHOIR, RIDGE - 0.6, MID], UP);
  f.quad(DRESSED, [CHOIR, EAVE - 0.4, SOUTH], [X1 - 0.4, EAVE - 0.4, SOUTH], [X1 - 0.4, EAVE - 0.4, SOUTH + 0.35], [CHOIR, EAVE - 0.4, SOUTH + 0.35], [0, -1, 0]);
  f.quad(NEWEST, [CHOIR, EAVE, NORTH], [X1 - 0.4, EAVE, NORTH], [X1 - 0.4, RIDGE - 0.6, MID], [CHOIR, RIDGE - 0.6, MID], UP);
  for (const s of [-1, 1]) {
    f.quad(GREEN, [cx + s * (half + 0.1), 17.5, zn + 0.4], [cx, 23, zn + 0.4], [cx, 23, MID], [cx + s * (half + 0.1), 17.5, MID], [s, 1, 0]);
    f.quad(STONE, [cx + s * half, EAVE - 8, zn], [cx + s * half, EAVE - 8, NORTH + 3], [cx + s * half, 17.6, NORTH + 3], [cx + s * half, 17.6, zn], [s, 0, 0]);
    buttress(f, cx + s * (half - 0.45), zn, [0, -1], 0.85, [[0, 16.6], [0.5, 16.6], [0.9, 15.2], [0.9, 12], [2.2, 9], [2.2, 6]]);
  }
  wall(f, north(zn, CHOIR, X1), 5, 17.6, STONE); gable(f, cx, zn, [0, -1], half, 17.6, 23.2);
  lancets(f, cx, zn, [0, -1], 11.6, 1, 5.6, 1.7, 1.9); ringCross(p, cx, 23.3, zn + 0.1, false);
  const vestry = rect(CHOIR, X1, -12.9, zn), [vn, , , vw] = edges(vestry);
  block(vestry, AISLE); f.band(vestry, AISLE - 0.35, AISLE - 0.05, 0.28, DRESSED); f.hip(CHOIR, X1, -12.9, zn + 5, AISLE, 10.2, GREEN, { over: 0.35 });
  f.row(vn, 3, 1.9, 1, 2.9, { ...WINDOW, fw: 0.22, bars: [1, 2], lit: 0.5, margin: 0.8 });
  const door = at(vw, vw.len - 1.9); // in a surround that stands out over the plinth
  f.block(...door, ...vw.n, 2.3, -drop, 3.5, 0.3, DRESSED);
  f.window(...door, ...vw.n, 0.35, 1.2, 2.6, { arch: true, glass: DOOR, frame: DRESSED, fw: 0.25, out: 0.08, bars: [1, 0], proud: 0.3 });
  p.steps(...at(vw, vw.len - 1.9, 0.25), ...vw.n, 2, 0.35, 0.5);
}

/** South side: a gallery under three cross roofs, with a lower block at each end. */
function southSide(p, f, drop, foot) {
  const W = -15.3, E = 13.4, bays = [W, -5.5, 3.9, E], z1 = 15.6, z2 = 17.1, eave = 11.3, y = 4.8;
  f.block(-0.95, z2, 0, 1, 28.7, -drop, 0.9, 0.18, DRESSED); wall(f, south(z2, W, E), 0.9, y, STONE); wall(f, south(z1, W, E), y, eave, STONE);
  f.quad(GREEN, [W, y - 0.1, z2 + 0.3], [E, y - 0.1, z2 + 0.3], [E, 6.4, z1], [W, 6.4, z1], UP);
  f.quad(DRESSED, [W, y - 0.1, z2], [E, y - 0.1, z2], [E, y - 0.1, z2 + 0.3], [W, y - 0.1, z2 + 0.3], [0, -1, 0]);
  frieze(f, south(z1, W, E), eave - 0.1);
  f.quad(GREEN, [W, eave - 0.3, z1 + 0.3], [E, eave - 0.3, z1 + 0.3], [E, EAVE, SOUTH], [W, EAVE, SOUTH], UP);
  // Newer sheet in the valley between the first two cross roofs, from the eave to just behind their tops; it lies 4 cm over the old.
  const [v0, v1] = [(bays[0] + bays[1]) / 2, (bays[1] + bays[2]) / 2], y2 = 17.4, zv = MID + ((RIDGE - y2) * (SOUTH - MID)) / (RIDGE - EAVE), on = 0.04;
  f.tri(NEWER, [bays[1], eave - 0.3 + on, z1 + 0.3], [v1, EAVE + on, SOUTH], [v0, EAVE + on, SOUTH], UP);
  f.quad(NEWER, [v0, EAVE + on, SOUTH], [v1, EAVE + on, SOUTH], [v1, y2 + on, zv], [v0, y2 + on, zv], UP);
  f.quad(DRESSED, [W, eave - 0.3, z1 + 0.3], [E, eave - 0.3, z1 + 0.3], [E, eave - 0.3, z1], [W, eave - 0.3, z1], [0, -1, 0]);
  for (let i = 0; i < 3; i++) {
    const a = bays[i], b = bays[i + 1], m = (a + b) / 2, top = [m, 19.6, 11.6], e0 = eave - 0.3, z = z1 + 0.3;
    f.tri(GREEN, [a, e0, z], [b, e0, z], top, [0, 1, 1]);
    f.tri(i === 1 ? NEWER : GREEN, [a, e0, z], [a, e0, 5], top, [-1, 1, 0]); f.tri(i === 0 ? NEWER : GREEN, [b, e0, z], [b, e0, 5], top, [1, 1, 0])
    f.tri(GREEN, [a, e0, 5], [b, e0, 5], top, [0, 1, -1]);
    p.cyl(0.03, 0.09, 1, 6, PIPE, m, 20, 11.6);
    pair(f, south(z1, a, b), 7.3, 1, 2.8, 1.3, { ...WINDOW, bars: [1, 2] });
    f.row(south(z2, a, b), 3, 1.6, 0.8, 2.1, { ...LOW, margin: 1.2 });
    if (i) buttress(f, a, z1, [0, 1], 0.95, [[0, 10.6], [0.5, 10.6], [0.9, 9.2], [0.9, 8.4], [2.3, 5.4], [2.3, -drop]]);
    f.drain(south(z1, a, b), i ? 0.85 : 0.5, 6.3, eave - 0.3, { hex: PIPE });
  }
  // Both end walls of the gallery, above the lower blocks.
  for (const [x, s] of [[W, -1], [E, 1]]) { f.quad(STONE, [x, 6, SOUTH], [x, 6, z1], [x, eave, z1], [x, EAVE, SOUTH], [s, 0, 0]); f.quad(STONE, [x, 0.9, z1], [x, 0.9, z2], [x, y, z2], [x, 6.4, z1], [s, 0, 0]); }
  for (const [x0, x1] of [[-21.2, W], [E, X1]]) {
    const r = rect(x0, x1, SOUTH - 1, z2), m = (x0 + x1) / 2, g = p.grow(r, 0.35);
    foot(r); f.walls(r, 0.9, 8.8, STONE); f.band(r, 8.45, 8.75, 0.28, DRESSED);
    edges(g).forEach((e) => f.tri(NEWER, [e.a[0], 8.75, e.a[1]], [e.b[0], 8.75, e.b[1]], [m, 12.6, 13.4], [e.n[0], 1, e.n[1]]));
    p.cyl(0.03, 0.08, 0.9, 6, PIPE, m, 12.9, 13.4);
    pair(f, south(z2, x0, x1), 1.8, 0.75, 2.3, 0.85, LOW); pair(f, south(z2, x0, x1), 5.4, 0.75, 2.1, 0.85, LOW);
  }
  wall(f, south(SOUTH, X0, -21), -drop, EAVE, STONE); wall(f, south(SOUTH, -21.2, W), 8, EAVE, STONE); wall(f, south(SOUTH, E, X1), 8, EAVE, STONE);
  frieze(f, south(SOUTH, X0, -15.4), EAVE - 0.1); frieze(f, south(SOUTH, 13.5, X1), EAVE - 0.5);
}

/** Gables and apses at both ends. */
function ends(p, f, drop, block) {
  const half = (SOUTH - NORTH) / 2 + 0.05;
  f.quad(STONE, [X0, -drop, NORTH], [X0, -drop, SOUTH], [X0, EAVE + 0.1, SOUTH], [X0, EAVE + 0.1, NORTH], [-1, 0, 0]);
  gable(f, X0, MID, [-1, 0], half, EAVE + 0.1, RIDGE + 0.7); ringCross(p, X0 + 0.2, RIDGE + 0.8, MID, true);
  lancets(f, X0, MID, [-1, 0], 11.4, 1.2, 4.6, 2, 1.8);
  // The nave ends in a gable that stands above the lower roof of the choir.
  gable(f, CHOIR, MID, [1, 0], half, EAVE + 0.1, RIDGE + 0.7); ringCross(p, CHOIR - 0.2, RIDGE + 0.8, MID, true);
  f.quad(STONE, [X1, -drop, NORTH - 0.6], [X1, -drop, SOUTH], [X1, EAVE, SOUTH], [X1, EAVE, NORTH - 0.6], [1, 0, 0]);
  gable(f, X1, MID, [1, 0], half, EAVE, RIDGE); round(p, wallOf(X1, SOUTH, X1, NORTH, [1, 0]), SOUTH - MID, 19.6, 0.95, LIT);
  const east = f.apse(X1 - 0.3, 2.3, 1, 0, 5.4, 0.9, 12.9, 17.4, STONE, GREEN, 10, DRESSED);
  f.band(east, -drop, 0.9, 0.18, DRESSED);
  edges(east).slice(0, 10).forEach((e, i) => { frieze(f, e, 12.5); if (i % 3 === 0) f.window(...at(e, e.len / 2), ...e.n, 5.4, 0.85, 3.6, { ...WINDOW, bars: [1, 3] }); });
  const west = [[X0 + 0.2, -2.4], [-26, -2.4], [-28.3, 0.4], [-28.3, 4], [-26, 6.6], [X0 + 0.2, 6.6]].reverse(), g = p.grow(west, 0.35);
  block(west, AISLE); f.band(west, AISLE - 0.35, AISLE - 0.05, 0.28, DRESSED);
  edges(g).forEach((e) => { if (e.n[0] < 0.9) f.tri(GREEN, [e.a[0], AISLE - 0.05, e.a[1]], [e.b[0], AISLE - 0.05, e.b[1]], [X0, 10.4, 2.1], [e.n[0], 1, e.n[1]]); });
  edges(west).forEach((e) => { if (e.n[0] < 0.9 && e.n[0] > -0.99) f.window(...at(e, e.len / 2), ...e.n, 2.4, 0.8, 2.6, { ...LOW, bars: [0, 2] }); });
}

const TX = -18.9, TZ = -10.1, HALF = 4.85, BELFRY = 34, TOP = 39;
const square = (k) => rect(TX - k, TX + k, TZ - k, TZ + k);

/** The shapes of a rounded helmet: half width and height above the eaves. */
const HELMET = [[5.25, -0.1], [4.62, 1.9], [3.85, 4], [2.92, 6.2], [1.85, 8.4], [0.32, 11]];

function tower(p, f, drop, foot) {
  const shaft = square(HALF), upper = square(HALF - 0.3);
  foot(shaft); f.walls(shaft, 0.9, 33.2, STONE);
  for (const [i, e] of edges(shaft).entries()) {
    for (const t of [0.45, e.len - 0.45]) { const [x, z] = at(e, t); f.block(x, z, ...e.n, 0.9, 0.9, 33.2, 0.1, DRESSED); } // smooth corners
    const [x, z] = at(e, e.len / 2), T = (u, y, d) => { const [a, b] = at(e, e.len / 2 + u, d); return [a, y, b]; }, N = [e.n[0], 0, e.n[1]];
    for (const s of [-1, 0, 1]) f.window(...at(e, e.len / 2 + s * 1.75), ...e.n, 24.7, 1.1, 4, { arch: true, glass: LOUVRE, frame: DRESSED, fw: 0.3, bars: [0, 8], depth: 0.35 });
    f.block(x, z, ...e.n, 6, 24, 24.35, 0.22, DRESSED);
    // The clock in the crown of a wide arch.
    for (let k = 0; k < 12; k++) {
      const a = (Math.PI * k) / 12, b = (Math.PI * (k + 1)) / 12, q = (v, r, d) => T(Math.cos(v) * r, 29.6 + Math.sin(v) * r * 0.86, d);
      f.fine.quad(DRESSED, q(a, 3.05, 0.08), q(b, 3.05, 0.08), q(b, 2.62, 0.08), q(a, 2.62, 0.08), N);
    }
    f.clock(x, z, ...e.n, 30.4, 1);
    for (let k = 0; k < 12; k++) { // the marks of the hours
      const c = Math.cos((k * Math.PI) / 6), v = Math.sin((k * Math.PI) / 6), q = (l, w) => T(c * l - v * w, 30.4 + v * l + c * w, 0.15);
      f.fine.quad(DEEP, q(0.68, -0.045), q(0.92, -0.045), q(0.92, 0.045), q(0.68, 0.045), N);
    }
    f.row(e, 5, 32.15, 0.5, 0.62, { ...LOW, fw: 0.1, bars: [0, 0], margin: 2.2, lit: 0 });
    for (const s of [-1, 1]) round(p, e, e.len / 2 + s * 1.9, 22.7, 0.32, UNLIT);
    round(p, e, e.len / 2, 20.2, 1.25, LIT);
    for (const [u, y0, y1] of [[0.24, 15.4, 22.3], [1.75, 19.95, 20.4]]) f.fine.quad(DRESSED, T(-u, y0, 0.15), T(u, y0, 0.15), T(u, y1, 0.15), T(-u, y1, 0.15), N); // a cross lies over the round window
    f.block(x, z, ...e.n, 1.1, 15, 15.4, 0.2, DRESSED);
    if (i % 2) f.window(x, z, ...e.n, 13, 0.4, 1.3, { ...LOW, fw: 0.12, bars: [0, 0], lit: 0 });
    if (i === 1) pair(f, e, 9, 0.65, 1.9, 0.6, LOW);
    frieze(f, e, 33.3, 0.55);
  }
  // Cornice with a copper weathering, and the open belfry a step behind it.
  f.band(shaft, 33.2, 33.6, 0.5, DRESSED); f.slope(p.grow(shaft, 0.55), upper, 33.6, BELFRY, GREEN);
  f.walls(upper, BELFRY, TOP, STONE);
  for (const e of edges(upper)) {
    for (const t of [0.8, e.len - 0.8]) { const [x, z] = at(e, t); f.block(x, z, ...e.n, 1.6, BELFRY, TOP, 0.12, DRESSED); }
    f.row(e, 5, 34.7, 0.68, 2.9, { arch: true, glass: DEEP, frame: DRESSED, fw: 0.14, out: 0.1, bars: [0, 0], depth: 0.16, margin: 2 });
    const step = (e.len - 4) / 5;
    for (let i = 1; i < 5; i++) { const [x, z] = at(e, 2 + step * i, 0.05); p.cyl(0.12, 0.13, 1.9, 7, DRESSED, x, 35.8, z); f.block(x, z, ...e.n, 0.36, 36.75, 37, 0.17, DRESSED); f.block(x, z, ...e.n, 0.36, 34.65, 34.85, 0.17, DRESSED); }
    frieze(f, e, TOP - 0.2, 0.5);
  }
  f.band(upper, TOP - 0.3, TOP - 0.14, 0.4, DRESSED); f.band(upper, TOP - 0.14, TOP, 0.68, DRESSED); // out to the lip of the helmet
  for (let i = 0; i + 1 < HELMET.length; i++) { const [a, y0] = HELMET[i], [b, y1] = HELMET[i + 1]; f.slope(square(a), square(b), TOP + y0, TOP + y1, GREEN); }
  p.cyl(0.18, 0.42, 0.9, 8, PIPE, TX, TOP + 11.3, TZ); p.ball(0.36, PIPE, TX, TOP + 12, TZ); p.cyl(0.03, 0.06, 1.6, 5, PIPE, TX, TOP + 12.9, TZ);
  // Round stair turret against the north face.
  const turret = f.apse(-18.5, TZ - HALF + 0.2, 0, -1, 4.1, 0.9, 11.2, 15.6, STONE, GREEN, 10, DRESSED);
  f.band(turret, -drop, 0.9, 0.18, DRESSED);
  edges(turret).slice(0, 10).forEach((e, i) => { frieze(f, e, 10.85); if (i % 3 === 1) for (const y of [2.4, 6.8]) f.window(...at(e, e.len / 2), ...e.n, y, 0.45, 1.5, { ...LOW, fw: 0.12, bars: [0, 0] }); });
  // Lower parts on both sides of the tower.
  const w = rect(-27.5, TX - HALF + 0.1, -15.1, -5.2), e = rect(TX + HALF - 0.1, -11.2, -15, -8.9);
  for (const [r, y, y1, side] of [[w, 10.4, 12.9, -1], [e, AISLE, 8.6, 1]]) {
    foot(r); f.walls(r, 0.9, y, STONE); f.band(r, y - 0.35, y - 0.05, 0.28, DRESSED);
    const [a, b] = side < 0 ? [r[0][0] - 0.35, r[1][0]] : [r[1][0] + 0.35, r[0][0]], z0 = r[0][1], z1 = r[2][1];
    f.quad(GREEN, [a, y - 0.05, z0 - 0.35], [a, y - 0.05, z1 + 0.35], [b, y1, z1], [b, y1, z0 + 1.2], UP);
    f.tri(GREEN, [a, y - 0.05, z0 - 0.35], [b, y - 0.05, z0 - 0.35], [b, y1, z0 + 1.2], UP);
    f.tri(STONE, [a - side * 0.35, y - 0.05, z1], [b, y - 0.05, z1], [b, y1, z1], [0, 0, 1]);
  }
  pair(f, edges(e)[1], 2.2, 0.7, 1.9, 0.8, LOW); pair(f, edges(w)[0], 6.6, 0.6, 2, 0.8, LOW);
}

function doors(p, f, drop) {
  // West door beside the tower: round arches one inside the other, in a surround that stands out over the plinth.
  const x = -27.5, z = -10.1;
  f.block(x, z, -1, 0, 5.4, -drop, 5.95, 0.5, DRESSED);
  f.window(x, z, -1, 0, 0.3, 4.1, 5, { arch: true, glass: SHADE, frame: DRESSED, fw: 0.3, out: 0.08, bars: [0, 0], depth: 0.4, proud: 0.5 });
  f.window(x, z, -1, 0, 0.3, 3.3, 4.4, { arch: true, glass: SHADE, frame: DRESSED, fw: 0.3, out: 0.16, bars: [0, 0], proud: 0.1 });
  f.window(x, z, -1, 0, 0.3, 2.4, 3.8, { arch: true, glass: DOOR, frame: DRESSED, fw: 0.34, out: 0.08, bars: [1, 0], proud: 0.12 });
  p.steps(x - 0.45, z, -1, 0, 5, 0.35, 0.8);
  f.row(wallOf(x, -5.2, x, -15.1, [-1, 0]), 3, 6.8, 0.8, 2.2, { ...LOW, margin: 1.6 });
}
