// The two houses of the old manor in the amusement park, on the slope above the pool: the house of the mid-1700s, its front hidden by ivy, and the main
// house of 1801 between low wings with terraces on top, now a restaurant. Boards in dark grey-brown between white pilasters, red tiles.
// Outlines from the map; fronts, colours and the two wings' ends read off four photos in a city report (docs/reference/liseberg-inside.md), heights
// scaled by the outline's width. Guesses: the backs, the ridges' height, the porch between the wings, how many parasols.
// Local frames: +z = the front, x along it, y = 0 on the ground at the door.
import { hash01 } from '../../core/geo.js';
import { paint } from '../../core/landmark-kit.js';
import { at, boarded, edges, lid, rect } from './facade.js';

const flat = (hex) => paint(hex, 0);
const BOARDS = flat('#7a6a59'), JOINT = flat('#63554a'), DARK = flat('#6b6459'), DARK_JOINT = flat('#57514a'), WHITE = flat('#e7e3d9'), FOOT = paint('#9b958b', 'granite'), STEP = paint('#a9a49b', 'step'), DECK = paint('#8d8172', 'wood');
const TILE = paint('#b8755a', 'tile'), ORANGE = paint('#bd6d4b', 'tile'), PALE = flat('#a8aea1'), OXBLOOD = paint('#6d3431', 'brick'), ROSE = flat('#9b7568'), DOOR = paint('#83615d', 'wood'), OAK = paint('#4d3f35', 'wood');
const CLOTH = flat('#ece8de'), POLE = flat('#8b8578'), AWNING = flat('#26282a'), GLAZED = paint('#7f9a90', 'pane'), IVY = ['#48702f', '#578238', '#3b5f29', '#6a9344'].map(flat), SHADE = flat('#33502a'), BLOOM = ['#e8b3bb', '#f1ece6', '#d98795', '#5d7f3c'].map(flat);

const OLD = { x0: -6.2, x1: 6.8, z0: -9.8, eaves: 6, mid: 0.3 }, WING = 2.8; // the old house: its outline, eaves, middle of the front; the roof of its wings
const TERRACE = 3.2, EAVES = 6.7; // the main house: floor of the terraces, eaves
const SOUTH = [[-14.24, -4.92], [-10, -4.92], [-10, 5.08], [-3.9, 5.08], [-3.9, 10.91], [-14.24, 10.91]], NORTH = [[10, -4.96], [13.65, -4.96], [13.65, 11.3], [3.25, 11.3], [3.25, 5.08], [10, 5.08]];

export default [
  { name: 'Old manor house in the park', at: [1487, 1252], origin: [1490.15, 1249.95], heading: 118.12, door: [0.3, 1.6], fine: true, build: oldHouse },
  { name: 'Main manor house in the park', at: [1508, 1241], also: [[1520, 1246], [1512, 1229]], origin: [1508.5, 1240.85], heading: 116.31, door: [0, 11.5], fine: true, build: mainHouse },
];

/** Window in a wide white surround, its sash frame in `frame`. */
const sash = (frame, bars = [1, 2]) => ({ frame, fw: 0.07, out: 0.04, depth: 0.1, bars, thick: 0.025, lit: 0.5 });
function framed(f, e, t, y, w, h, frame) {
  const q = at(e, t), b = (u, w2, y0, y1, d) => f.fine.block(q[0] + e.n[1] * u, q[1] - e.n[0] * u, ...e.n, w2, y0, y1, d, WHITE);
  f.window(...q, ...e.n, y, w, h, sash(frame));
  for (const s of [-1, 1]) b(s * (w / 2 + 0.13), 0.12, y - 0.1, y + h + 0.08, 0.06);
  b(0, w + 0.44, y + h + 0.08, y + h + 0.24, 0.09); b(0, w + 0.44, y - 0.2, y - 0.08, 0.1);
}

/** Walls of upright boards on a stone foot, windows in rows and white corner posts. `rows` = [sill, height], `spots(e, i)` = distances along the wall. */
function boardedHouse(p, f, ring, drop, foot, eaves, [wall, joint], rows, spots, width, frame) {
  f.walls(ring, foot, eaves, wall); f.band(ring, -drop, foot, 0.08, FOOT);
  edges(ring).forEach((e, i) => {
    const ts = spots(e, i);
    boarded(f.fine, e, foot, eaves - 0.35, joint, []);
    for (const t of ts) for (const [y, h] of rows) framed(f, e, t, y, width, h, frame);
    for (const t of [0.17, e.len - 0.17]) f.block(...at(e, t), ...e.n, 0.34, foot, eaves - 0.35, 0.09, WHITE);
  });
  f.band(ring, eaves - 0.4, eaves - 0.1, 0.12, WHITE); f.band(ring, eaves - 0.1, eaves + 0.02, 0.34, WHITE);
}

/** Pediment of the same boards in a wide white frame, a half-round fan window in it. */
function gable(f, x, z, w, y, h, depth, wall, tiles) {
  f.pediment(x, z, 0, 1, w, y, h, depth, wall, WHITE, tiles, 0.4);
  f.window(x, z, 0, 1, y + 0.12, h * 0.95, h * 0.475, { frame: WHITE, fw: 0.1, out: 0.05, depth: 0, proud: 0.06, arch: true, bars: [3, 0], lit: 0 });
}

/** Low roof terrace: white edge, deck, stone balusters along the walls named in `open`. */
function terrace(f, ring, y, c, open) {
  f.band(ring, y - 0.42, y, 0.16, WHITE); lid(f, ring, c, y, DECK);
  const es = edges(ring); for (const i of open) f.balustrade(at(es[i], 0, -0.1), at(es[i], es[i].len, -0.1), y, WHITE, 0.85, 0.3);
}

function chimney(p, x, z, y0, y1, hex) { p.box(0.95, y1 - y0, 0.75, hex, x, (y0 + y1) / 2, z); p.box(1.2, 0.2, 1, hex, x, y1 + 0.1, z); }

// ---- The house of the mid-1700s ------------------------------------------------------------------------------------------------
function oldHouse(p, f, drop, ground) {
  const { x0, x1, z0, eaves, mid } = OLD, main = rect(x0, x1, z0, 0), xs = [mid - 4.55, mid, mid + 4.55];
  const [back, , front] = edges(main), along = (e, x) => Math.abs(x - e.a[0]);
  boardedHouse(p, f, main, drop, 0.45, eaves, [BOARDS, JOINT], [], () => [], 1, ROSE);
  for (const x of xs) { framed(f, front, along(front, x), 3.62, 1, 1.6, ROSE); if (x !== mid) framed(f, front, along(front, x), 1, 1, 1.45, ROSE); for (const [y, h] of [[1, 1.45], [3.62, 1.6]]) framed(f, back, along(back, x), y, 1, h, ROSE); }
  for (const s of [-1, 1]) f.block(mid + s * 2.5, 0, 0, 1, 0.3, 0.45, eaves - 0.4, 0.09, WHITE);
  for (const e of [edges(main)[1], edges(main)[3]]) for (const z of [-2.6, -6.8]) framed(f, e, Math.abs(z - e.a[1]), 3.62, 1, 1.6, ROSE);
  f.hip(x0, x1, z0, 0, eaves, 8.4, TILE, { over: 0.45 }); gable(f, mid, 0, 5.4, eaves, 1.4, 4, BOARDS, TILE);
  for (const s of [-1, 1]) chimney(p, mid + s * 1.75, -3.6, 7.2, 9.1, PALE);
  // Wings of one floor, a terrace with a balustrade on each.
  for (const [a, b, zb] of [[-10.7, x0, -7.3], [x1, 10.9, -6.85]]) {
    const ring = rect(a, b, zb, -0.25), out = a < 0 ? 3 : 1, es = edges(ring);
    f.walls(ring, 0.35, WING, BOARDS); f.band(ring, -drop, 0.35, 0.06, FOOT);
    for (const i of [0, 2, out]) { const e = es[i]; boarded(f.fine, e, 0.35, WING - 0.42, JOINT); for (const t of i === out ? [e.len * 0.27, e.len * 0.73] : [e.len / 2]) framed(f, e, t, 0.95, 0.95, 1.2, ROSE); for (const t of [0.14, e.len - 0.14]) f.block(...at(e, t), ...e.n, 0.28, 0.35, WING - 0.42, 0.08, WHITE); }
    terrace(f, ring, WING, [(a + b) / 2, zb / 2], [0, 2, out]);
  }
  // Portal, steps with white rails.
  const D = 0.55, post = (x, w, y0, y1, d) => f.block(mid + x, 0, 0, 1, w, y0, y1, d, WHITE);
  f.window(mid, 0, 0, 1, D, 1.25, 2.05, { frame: WHITE, fw: 0.06, out: 0.05, depth: 0.16, glass: DOOR, bars: [1, 1], panes: true, door: true });
  for (const s of [-1, 1]) { post(s * 0.86, 0.3, D, D + 2.2, 0.16); post(s * 0.86, 0.4, D, D + 0.2, 0.2); } post(0, 2.1, D + 2.2, D + 2.5, 0.22); post(0, 2.36, D + 2.5, D + 2.62, 0.36);
  for (let i = 0; i < 4; i++) p.block(mid - 0.95, mid + 0.95, -drop, D - i * 0.15, 0, 0.55 + i * 0.32, STEP);
  for (const s of [-1, 1]) { const x = mid + s * 1; p.limb([x, D + 0.95, 0.35], [x, 0.95, 1.75], 0.035, 0.035, WHITE, 5); p.limb([x, D + 0.5, 0.35], [x, 0.5, 1.75], 0.025, 0.025, WHITE, 5); for (const [z, y] of [[0.35, D], [1.75, -0.1]]) p.box(0.09, 1.05, 0.09, WHITE, x, y + 0.5, z); }
  ivy(f, x0, x1, eaves, xs, mid); border(f, x0 + 0.2, x1 - 0.2, 0.15, 0.75, [mid - 1.15, mid + 1.15], ground);
}

/** Ivy over the front: a dark sheet in ragged patches with leaves on it; it leaves the windows, the door and the two middle pilasters free. */
function ivy(f, x0, x1, eaves, xs, mid) {
  const bare = (x, y) => xs.some((c) => Math.abs(x - c) < 0.78 && ((y > 3.35 && y < 5.5) || (c !== mid && y > 0.72 && y < 2.75))) || (Math.abs(x - mid) < 1.3 && y < 3.45) || (Math.abs(Math.abs(x - mid) - 2.5) < 0.22 && y < 3.1);
  const thin = (x, y) => 0.5 + 0.28 * Math.sin(x * 2.1 + 0.8) + 0.24 * Math.sin(y * 1.7 + x) - (y < 0.9 ? 0.35 : 0) > 0.06;
  let n = 0;
  for (let x = x0 - 0.1; x < x1 + 0.1; x += 0.3) for (let y = 0.5; y < eaves - 0.6; y += 0.3) {
    const r = (k) => hash01(n * 31 + k * 7 + 3), X = x + 0.15, Y = y + 0.15; n++;
    if (bare(X, Y) || !thin(X, Y)) continue;
    f.fine.quad(SHADE, [x - 0.03, y - 0.03, 0.11], [x + 0.33, y - 0.03, 0.11], [x + 0.33, y + 0.33, 0.11], [x - 0.03, y + 0.33, 0.11], [0, 0, 1]);
    for (let k = 0; k < 4; k++) {
      const s = 0.09 + 0.06 * r(k), cx = X + (r(k + 4) - 0.5) * 0.34, cy = Y + (r(k + 8) - 0.5) * 0.34, d = 0.14 + 0.16 * r(k + 12), a = r(k + 16) * 6.28, tilt = 0.05 + 0.07 * r(k + 20);
      const P = (q, o) => [cx + Math.cos(a + q) * s, cy + Math.sin(a + q) * s, d + o];
      f.fine.quad(IVY[Math.floor(r(k + 24) * 4)], P(0, 0), P(1.57, tilt), P(3.14, 0), P(4.71, tilt), [0, 0.3, 1]);
    }
  }
}

/** A strip of flowers along the foot of the front, kerbed, with a gap at the steps. */
function border(f, x0, x1, z0, z1, [a, b], ground) {
  for (const [u, v] of [[x0, a], [b, x1]]) {
    const y = ground((u + v) / 2, z1) - 0.02; f.block((u + v) / 2, z0 - 0.1, 0, 1, v - u, y - 0.6, y + 0.14, z1 - z0 + 0.1, STEP);
    for (let i = 0, n = Math.round((v - u) * 60); i < n; i++) { const r = (k) => hash01(i * 17 + k * 5 + u * 3), s = 0.045 + 0.04 * r(1), x = u + r(2) * (v - u), z = z0 + r(3) * (z1 - z0), h = y + 0.18 + 0.24 * r(4), q = r(5) * 3;
      const P = (k) => [x + Math.cos(q + k) * s, h + Math.sin(q + k) * s * 0.7, z - Math.sin(q + k) * s]; f.fine.quad(BLOOM[Math.floor(r(6) * 4)], P(0), P(1.57), P(3.14), P(4.71), [0, 1, 0.6]); }
  }
}

// ---- The main house of 1801 ----------------------------------------------------------------------------------------------------
function mainHouse(p, f, drop, ground) {
  const main = rect(-10, 10, -5.08, 5.08), [back, right, front, left] = edges(main), along = (e, x) => Math.abs(x - e.a[0]);
  boardedHouse(p, f, main, drop, 0.45, EAVES, [DARK, DARK_JOINT], [], () => [], 1, DARK);
  for (const x of [-8.3, -5.6, -2.3, 0, 2.3, 5.6, 8.3]) { framed(f, front, along(front, x), 3.95, 1.05, 1.85, DARK_JOINT); framed(f, back, along(back, x), 3.95, 1.05, 1.85, DARK_JOINT); if (x) framed(f, back, along(back, x), 1.05, 1.05, 1.75, DARK_JOINT); }
  for (const e of [left, right]) for (const t of [e.len * 0.28, e.len * 0.72]) framed(f, e, t, 3.95, 1.05, 1.85, DARK_JOINT);
  for (const x of [-3.45, -1.15, 1.15, 3.45]) for (const [z, s] of [[5.08, 1], [-5.08, -1]]) if (s > 0 || Math.abs(x) > 2) { f.block(x, z, 0, s, 0.42, TERRACE, EAVES - 0.4, 0.14, WHITE); f.block(x, z, 0, s, 0.56, EAVES - 0.65, EAVES - 0.4, 0.2, WHITE); }
  f.hip(-10, 10, -5.08, 5.08, EAVES, 9.9, ORANGE, { over: 0.5 }); gable(f, 0, 5.08, 8, EAVES, 2, 4.6, DARK, ORANGE);
  for (const s of [-1, 1]) chimney(p, s * 3.2, -0.6, 9, 11.3, OXBLOOD);
  colonnade(f, SOUTH, [0, 3, 4, 5], drop); terrace(f, SOUTH, TERRACE, [-10.6, 7.5], [0, 3, 4, 5]);
  colonnade(f, NORTH, [0, 1, 2, 3], drop); terrace(f, NORTH, TERRACE, [10.4, 7.5], [0, 1, 2, 3]);
  // The street side: a door with a small black awning.
  f.window(0, -5.08, 0, -1, 0.5, 1.4, 2.3, { frame: WHITE, fw: 0.12, out: 0.06, depth: 0.2, glass: OAK, bars: [1, 1], door: true, panes: true });
  f.quad(AWNING, [-1.6, 3.35, -5.1], [1.6, 3.35, -5.1], [1.6, 2.85, -6.5], [-1.6, 2.85, -6.5], [0, 1, -0.4]); f.quad(AWNING, [-1.6, 3.33, -5.1], [1.6, 3.33, -5.1], [1.6, 2.83, -6.5], [-1.6, 2.83, -6.5], [0, -1, 0.4]); f.quad(AWNING, [-1.6, 2.6, -6.5], [1.6, 2.6, -6.5], [1.6, 2.85, -6.5], [-1.6, 2.85, -6.5], [0, 0, -1]);
  for (const s of [-1, 1]) f.tri(AWNING, [s * 1.6, 3.35, -5.1], [s * 1.6, 2.85, -6.5], [s * 1.6, 2.6, -6.5], [s, 0, 0]);
  for (let i = 0; i < 3; i++) p.block(-1.1, 1.1, -drop, 0.5 - i * 0.16, -5.7 - i * 0.32, -5.08, STEP);
  // Between the wings: glass doors under a glazed roof on white posts.
  for (const x of [-2.3, 0, 2.3]) f.window(x, 5.08, 0, 1, 0.45, 1.7, 2.35, { frame: WHITE, fw: 0.08, out: 0.05, depth: 0.14, bars: [1, 2], lit: 1 });
  f.block(-0.32, 5.08, 0, 1, 7, -drop, 0.42, 1.6, STEP); f.block(-0.32, 5.08, 0, 1, 7, -drop, 0.2, 2, STEP);
  f.quad(GLAZED, [-3.8, 3.15, 5.2], [3.15, 3.15, 5.2], [3.15, 2.85, 9.6], [-3.8, 2.85, 9.6], [0, 1, 0]); f.quad(GLAZED, [-3.8, 3.12, 5.2], [3.15, 3.12, 5.2], [3.15, 2.82, 9.6], [-3.8, 2.82, 9.6], [0, -1, 0]);
  for (let i = 0; i <= 6; i++) { const x = -3.75 + i * 1.14; p.limb([x, 3.17, 5.2], [x, 2.87, 9.6], 0.03, 0.03, WHITE, 4); } p.box(7, 0.16, 0.12, WHITE, -0.32, 2.84, 9.6);
  for (const [x, z] of [[-12, -1.5], [-12, 3], [-12.2, 8], [-7, 8], [11.8, -1.5], [11.8, 3], [11.6, 8.3], [6.6, 8.3]]) parasol(p, x, TERRACE, z);
}

/** Wing of white columns with tall windows between them, a panel of boards under each. `open` = walls that are seen. */
function colonnade(f, ring, open, drop) {
  const es = edges(ring);
  f.band(ring, -drop, 0.3, 0.12, FOOT);
  for (const i of open) {
    const e = es[i], n = Math.max(1, Math.round((e.len - 0.5) / 1.75)), step = (e.len - 0.5) / n;
    f.quad(DARK, [e.a[0], 0.3, e.a[1]], [e.b[0], 0.3, e.b[1]], [e.b[0], TERRACE - 0.4, e.b[1]], [e.a[0], TERRACE - 0.4, e.a[1]], [e.n[0], 0, e.n[1]]);
    for (let k = 0; k <= n; k++) { const q = at(e, 0.25 + k * step); f.block(...q, ...e.n, 0.34, 0.3, TERRACE - 0.42, 0.15, WHITE); f.fine.block(...q, ...e.n, 0.46, 0.3, 0.52, 0.2, WHITE); f.fine.block(...q, ...e.n, 0.46, TERRACE - 0.62, TERRACE - 0.42, 0.2, WHITE); }
    for (let k = 0; k < n; k++) f.window(...at(e, 0.25 + (k + 0.5) * step), ...e.n, 0.75, step - 0.66, 1.9, { ...sash(WHITE, [1, 3]), lit: 0.9 });
  }
}

function parasol(p, x, y, z) {
  p.cyl(0.03, 0.03, 2.5, 6, POLE, x, y + 1.25, z); p.cyl(0.3, 0.3, 0.1, 8, POLE, x, y + 0.05, z);
  p.lathe([[1.62, 2.02], [1.65, 2.2], [0.05, 2.72], [0.01, 2.72]], 8, CLOTH, x, y, z); p.lathe([[0.02, 2.66], [1.6, 2.16]], 8, CLOTH, x, y, z);
}
