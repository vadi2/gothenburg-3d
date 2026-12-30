// The houses along the street inside the Liseberg park, from the coasters' station to the river: the station itself under pale mint sheet with a
// tower at its southern end, the double row (slate, orange, mint), the row with the yellow hall behind it, and the block with the covered walk.
// Outlines and the heights of all eaves from the city's base map, the colours of the roofs and where one roof ends and the next begins from the
// city's aerial photo of April 2025. The yellow boards of the hall are seen in a photo. Guesses: the other fronts (painted boards, shop windows
// below, small sashes above), how high the ridges are. No names of the park or its shops.
// Local frames: x along the front, the front at the largest z; y 0 = the ground before the door, heights over the sea less the entry's `sea`.
import { paint } from '../../core/landmark-kit.js';
import { at, eaves, edges, lid, rect } from './facade.js';

const MINT = paint('#a3c2b1', 'copper'), PALE = paint('#b9cfbd', 'copper'), ORANGE = paint('#c47a55', 'tile'), SLATE = paint('#6f7780', 'slate'), LIGHT = paint('#a7aeb0', 'roofing'), GREY = paint('#b4b7b2', 'copper'), FLAT = paint('#a3a7a8', 'roofing');
const lap = (h) => paint(h, 'lap'), flat = (h) => paint(h, 0);
const CREAM = lap('#dcd3bb'), YELLOW = lap('#d3c085'), ROSE = lap('#cfa9a0'), GREEN = lap('#a9bfa8'), WHITE = lap('#dddcd4'), BLUE = lap('#a6b9c4'), OCHRE = lap('#c9a878');
const TRIM = flat('#e6e4dc'), STONE = paint('#9c968c', 'granite'), BOX = flat('#4c5254'), LEAF = paint('#3f5a49', 'wood');
const CLOTH = ['#a9443f', '#4f7d68', '#c79a45', '#5d7c93'].map(flat);
const UP = [0, 1, 0], DOWN = [0, -1, 0];

/** Cloth awning, striped with white, `w` wide, over the middle of a wall point. */
function awning(f, x, z, nx, nz, y, w, hex, d = 1.1) {
  const P = (u, v, q) => [x + nz * u + nx * q, v, z - nx * u + nz * q], n = Math.max(3, Math.round(w / 0.45) | 1);
  for (let i = 0; i < n; i++) {
    const a = -w / 2 + (w * i) / n, b = a + w / n, c = i % 2 ? TRIM : hex;
    f.quad(c, P(a, y, 0.03), P(b, y, 0.03), P(b, y - 0.5, d), P(a, y - 0.5, d), UP); f.quad(c, P(a, y, 0.02), P(b, y, 0.02), P(b, y - 0.51, d), P(a, y - 0.51, d), DOWN);
    f.quad(c, P(a, y - 0.5, d), P(b, y - 0.5, d), P(b, y - 0.72, d), P(a, y - 0.72, d), [nx, 0, nz]);
  }
}

/** One side of a house: shop windows with a door among them on the ground, sashes above. `up` = the sills of the upper floors; `door` = which bay; `near` = [x, z, r] of a tower that hides the bays behind it. */
export function front(f, p, e, { bay = 3, up = [], door = 1, cloth = null, wood = LEAF, margin = 0.5, high = 2.3, near = null } = {}) {
  const n = Math.max(1, Math.round((e.len - 2 * margin) / bay)), step = (e.len - 2 * margin) / n;
  const hid = ([x, z], more) => near && Math.hypot(x - near[0], z - near[1]) < near[2] + more;
  for (let i = 0; i < n; i++) {
    const t = margin + step * (i + 0.5), [x, z] = at(e, t), g = p.ground(...at(e, t, 0.6)), w = Math.min(step - 0.7, 2.5);
    if (hid([x, z], w / 2 + 0.5)); else if (i === door) f.door(x, z, ...e.n, g + 2.55, 1.5, { glass: wood, frame: TRIM, bars: [1, 1], door: true });
    else f.window(x, z, ...e.n, g + 0.55, w, high, { frame: TRIM, fw: 0.12, bars: [1, 0], lit: 0.9 });
    if (cloth && i !== door && !hid([x, z], w / 2 + 0.7)) awning(f, x, z, ...e.n, g + 0.55 + high + 0.5, w + 0.1, cloth);
    for (const y of up) for (const s of step > 2.6 ? [-0.25, 0.25] : [0]) { const [a, c] = at(e, t + s * step); if (!hid([a, c], 0.8) && y - 0.11 > g + (i === door ? 2.7 : high + 0.67)) f.window(a, c, ...e.n, y, 0.95, 1.45, { frame: TRIM, fw: 0.11, bars: [1, 1], lit: 0.35 }); }
  }
}

/** Top of the stone foot of a ring: half a metre over the lowest ground at its corners. */
const foot = (p, ring) => Math.min(...ring.map(([x, z]) => p.ground(x, z))) + 0.45;
/** Walls of a ring with a stone foot, a fillet under the eaves and corner boards. */
export function shell(p, f, ring, drop, top, hex) {
  const low = foot(p, ring);
  f.walls(ring, -drop, top, hex); f.band(ring, -drop, low, 0.05, STONE); f.band(ring, top - 0.28, top, 0.09, TRIM);
  for (const e of edges(ring)) if (e.len > 1.5) for (const t of [0.08, e.len - 0.08]) f.block(...at(e, t), ...e.n, 0.17, low, top - 0.28, 0.045, TRIM);
}

/** Saddle roof with two different slopes: ridge along x, the edges x0 and x1 flush with the neighbours. `back`, `fore` = the sheet towards -z and +z. */
export function saddle(f, x0, x1, z0, z1, y0, y1, back, fore, over = 0.35) {
  const m = (z0 + z1) / 2, low = y0 - 0.12;
  f.quad(back, [x0, low, z0 - over], [x1, low, z0 - over], [x1, y1, m], [x0, y1, m], UP); f.quad(fore, [x0, low, z1 + over], [x1, low, z1 + over], [x1, y1, m], [x0, y1, m], UP);
  for (const [a, b, n] of [[z0 - over, z0, -1], [z1 + over, z1, 1]]) { f.quad(TRIM, [x0, low, a], [x1, low, a], [x1, low, b], [x0, low, b], DOWN); f.quad(TRIM, [x0, low - 0.1, a], [x1, low - 0.1, a], [x1, low + 0.02, a], [x0, low + 0.02, a], [0, 0, n]); }
}
/** The gable under a saddle's end at x, seen from `s` (-1 or 1). */
export const gable = (f, x, s, z0, z1, y0, y1, hex) => f.tri(hex, [x, y0 - 0.05, z0], [x, y0 - 0.05, z1], [x, y1 - 0.05, (z0 + z1) / 2], [s, 0, 0]);

/** Round tower with a pointed roof and a ball. */
const eight = (x, z, r) => Array.from({ length: 8 }, (_, i) => [x + r * Math.cos(((i + 0.5) / 4) * Math.PI), z + r * Math.sin(((i + 0.5) / 4) * Math.PI)]);
export function turret(f, p, x, z, r, y0, y1, tip, hex, roof, sills = []) {
  const ring = eight(x, z, r), lip = p.grow(ring, 0.35);
  f.walls(ring, y0, y1, hex); f.band(ring, y0, foot(p, ring), 0.05, STONE); f.band(ring, y1 - 0.3, y1, 0.1, TRIM); f.slope(lip, ring.map(() => [x, z]), y1 - 0.05, tip, roof); lid(f, ring, [x, z], y0, TRIM);
  f.quad(TRIM, ...[1, 3, 5, 7].map((i) => { const [a, c] = lip[i]; return [a, y1 - 0.06, c]; }), DOWN);
  p.ball(0.16, TRIM, x, tip + 0.1, z); p.limb([x, tip, z], [x, tip + 0.9, z], 0.04, 0.02, TRIM, 5);
  for (const e of edges(ring)) for (const y of sills) f.window(...at(e, e.len / 2), ...e.n, y, Math.min(0.9, e.len - 0.5), 1.4, { frame: TRIM, fw: 0.09, bars: [1, 1], lit: 0.5 });
  return [x, z, r];
}

/** Small gabled window on a slope that falls towards +z or -z (`s`). */
const dormer = (f, x, z, s, y, roof, hex) => f.dormer(x, z, 0, s, y, 1.7, 1.5, 2.2, hex, roof, { rise: 0.8 });

// ---- the coasters' station: x from the southern end northwards, the park street at +z
const NOTCH = rect(-3.3, 45.3, -23.5, 0), WING = rect(40.3, 46.6, -5.7, 1.05), BAYS = [[9.7, 18.35], [22.35, 31.1]];
function station(p, f, drop) {
  const EAVE = 6.6, RIDGE = 10.4;
  shell(p, f, NOTCH, drop, EAVE, CREAM);
  f.hip(-3.3, 45.3, -23.5, 0, EAVE, RIDGE, MINT, { over: 0.5, end: 0, wall: CREAM });
  const [, , fore] = edges(NOTCH), near = turret(f, p, -2.4, -1.9, 3, -drop, 9.7, 13.6, CREAM, PALE, [0.9, 4.1, 7]);
  for (const [a, b] of [[5, 13.9], [23, 26.9], [35.8, 47.6]]) front(f, p, { ...fore, a: at(fore, a), b: at(fore, b), len: b - a }, { up: [4.1], door: -1, near }); // from the northern end
  for (const [x0, x1] of BAYS) { // two gabled bays, out over the street
    const ring = rect(x0, x1, -1, 1.2), m = (x0 + x1) / 2, e = edges(ring)[2], top = 9.7;
    shell(p, f, ring, drop, EAVE, CREAM); front(f, p, e, { up: [4.1], door: 1, bay: 2.9 });
    f.hip(x0, x1, -9.2, 1.2, EAVE, top, PALE, { over: 0.45, end: 0, wall: CREAM });
    f.window(m, 1.2, 0, 1, 6.75, 1.5, 1.5, { arch: true, frame: TRIM, fw: 0.14, bars: [2, 1], lit: 0.6 });
  }
  shell(p, f, WING, drop, 7.7, ROSE); f.hip(40.3, 46.6, -5.7, 1.05, 7.7, 9.9, PALE, { over: 0.45, end: 2.4 }); front(f, p, edges(WING)[2], { up: [4.1], door: 0 }); front(f, p, edges(WING)[1], { up: [4.1], door: -1 });
  // a low lantern along the ridge, and hatches
  p.box(30, 0.35, 1.1, MINT, 20, RIDGE + 0.05, -11.75); for (const x of [4, 17, 29, 38]) p.box(1, 0.7, 1, BOX, x, RIDGE - 0.6, -9.2);
  const south = edges(NOTCH)[3]; f.window(...at(south, 11.7), ...south.n, 0.4, 5.4, 4.6, { frame: TRIM, fw: 0.2, bars: [0, 0], glass: BOX, depth: 1.4 }); // where the tracks come in
}

// ---- the double row: x from the west, the long lane at +z
const ROUND = [[-0.4, 0.5], [-1.8, -8.1], [-3, -9.3], [-4.6, -9.7], [-6.4, -9.1], [-7.4, -7.4], [-6, 4.2], [-5.3, 6.2], [-4, 7.8], [-2, 8.8], [-0.02, 8.95], [-0.02, 0.5]].reverse();
const LANE = [[0, 7.2, 7.6, 11.2, WHITE, LIGHT, LIGHT], [7.2, 28.4, 7.4, 11, BLUE, SLATE, SLATE], [28.4, 38.1, 6.6, 10.1, OCHRE, ORANGE, ORANGE]];
const SOUTH = [[2.8, 9.6, 20, 7.2, ROSE, MINT, MINT], [9.6, 18.8, 19.75, 6.6, CREAM, ORANGE, ORANGE], [18.8, 25.4, 19.3, 6.4, YELLOW, SLATE, SLATE], [25.4, 35, 18.8, 6, GREEN, PALE, PALE]];
function doubleRow(p, f, drop) {
  // north: slate for 28 m, then orange
  for (const [x0, x1, top, ridge, hex, back, fore] of LANE) {
    const ring = rect(x0, x1, 0, 9), e = edges(ring);
    shell(p, f, ring, drop, top, hex); saddle(f, x0, x1, 0, 9, top, ridge, back, fore); front(f, p, e[0], { up: [4], door: 2, bay: 3.4 });
    for (const [x, s] of [[x0, -1], [x1, 1]]) gable(f, x, s, 0, 9, top, ridge, hex);
    if (x1 > 38) front(f, p, e[1], { up: [3.9], door: 1, cloth: CLOTH[2] });
  }
  f.walls(ROUND, -drop, 3.75, CREAM); f.band(ROUND, -drop, foot(p, ROUND), 0.05, STONE); f.band(ROUND, 3.45, 3.75, 0.1, TRIM);
  { const core = p.grow(ROUND, -1.5); f.slope(eaves(p, f, ROUND, 3.75, 0.4, TRIM), core, 3.75, 4.9, MINT); lid(f, core, [-2.7, 0.4], 4.9, MINT); }
  for (const e of edges(ROUND)) if (e.n[0] < 0.2 && e.len > 1.2) front(f, p, e, { door: -1, margin: 0.1, bay: 2.4, high: 1.9 });
  const near = turret(f, p, 3.9, 19.6, 1.75, -drop, 7.6, 10.9, ROSE, MINT, [0.8, 4]);
  // south: mint corner, orange, slate, pale mint
  SOUTH.forEach(([x0, x1, z1, top, hex, back, fore], i) => {
    const ring = rect(x0, x1, 10.3, z1), e = edges(ring), ridge = top + 3.5;
    shell(p, f, ring, drop, top, hex); front(f, p, e[2], { up: [3.9], door: i % 2 ? 1 : 0, cloth: CLOTH[i], bay: 3.1, near });
    if (!i) { f.hip(x0, x1, 10.3, z1, top, ridge, MINT, { over: 0.4, end: 2.6 }); front(f, p, e[3], { up: [3.9], door: 1, cloth: CLOTH[1], near }); return; }
    saddle(f, x0, x1, 10.3, z1, top, ridge, back, fore);
    for (const [x, s] of [[x0, -1], [x1, 1]]) gable(f, x, s, 10.3, z1, top, ridge, hex);
    if (i === 3) front(f, p, { ...e[1], a: at(e[1], 3.2), len: e[1].len - 3.2 }, { up: [3.9], door: -1 });
    for (const x of i === 2 ? [22.1] : [x0 + 2.2, x1 - 2.2]) dormer(f, x, z1 - 1.5, 1, top + 1.1, fore, hex);
  });
  f.chimney(13.7, 12.6, 8, 11.2, 0.9, 0.7, ORANGE); f.chimney(4.4, 4.5, 10.6, 12, 1.4, 0.9, BOX);
}

// ---- the row in front of the yellow hall: its front looks north, to the lane (-z)
const HALL_WEST = rect(-6.5, 11, 9.4, 36.2), HALL_EAST = rect(11, 29.6, 9.4, 33.6), APSE = [[29.6, 16.3], [30.5, 16.4], [31.7, 17.6], [32, 24.4], [30.6, 25.7], [29.6, 25.8]].reverse();
function frontRow(p, f, drop) {
  const Z1 = 9.4, parts = [[-6.6, 0.4, 7, ROSE, MINT, MINT, 0], [0.4, 10.7, 6.6, CREAM, ORANGE, ORANGE, 1], [10.7, 12, 6.6, WHITE, SLATE, LIGHT, 2], [12, 17.8, 6.4, YELLOW, ORANGE, ORANGE, 3], [17.8, 24.7, 5.8, GREEN, PALE, PALE, 0]];
  const west = turret(f, p, -5.6, 1, 1.9, -drop, 8.7, 11.8, ROSE, MINT, [0.8, 4, 6.4]), corner = turret(f, p, 23.6, 0.6, 1.75, -drop, 6, 8.4, GREEN, PALE, [0.8, 3.7]);
  for (const [x0, x1, top, hex, back, fore, c] of parts) {
    const near = x0 < 5 ? west : corner, ring = rect(x0, x1, -0.2, Z1), e = edges(ring), ridge = top + 3.4;
    shell(p, f, ring, drop, top, hex); if (x1 - x0 > 2) front(f, p, e[0], { up: [3.7], door: 1, cloth: CLOTH[c], bay: 3.1, near });
    if (hex === ROSE) { f.hip(x0, x1, -0.2, Z1, top, ridge, MINT, { over: 0.4, end: 2.4 }); front(f, p, e[3], { up: [3.7], door: 1, cloth: CLOTH[0], near }); continue; }
    if (hex === GREEN) { f.hip(x0, x1, -0.2, Z1, top, ridge, PALE, { over: 0.4, end: 2.4 }); front(f, p, e[1], { up: [3.7], door: 1, near }); continue; }
    saddle(f, x0, x1, -0.2, Z1, top, ridge, back, fore); for (const [x, s] of [[x0, -1], [x1, 1]]) gable(f, x, s, -0.2, Z1, top, ridge, hex);
  }
  dormer(f, 5.2, 1.4, -1, 7.7, PALE, ROSE); dormer(f, 15, 1.4, -1, 7.5, ORANGE, YELLOW);
  // the hall
  for (const [ring, top, ridge] of [[HALL_WEST, 3.8, 6.9], [HALL_EAST, 2.9, 5.8]]) {
    const [a, , b] = ring; f.walls(ring, -drop, top, YELLOW); f.band(ring, -drop, foot(p, ring), 0.05, STONE); f.band(ring, top - 0.25, top, 0.08, TRIM);
    f.hip(a[0], b[0], a[1], b[1], top, ridge, GREY, { over: 0.55 });
  }
  for (const [e, n] of [[edges(HALL_WEST)[3], 7], [edges(HALL_WEST)[2], 5], [edges(HALL_EAST)[2], 5]]) for (let i = 0; i < n; i++) {
    const t = (e.len * (i + 0.5)) / n, [x, z] = at(e, t), g = p.ground(...at(e, t, 0.6));
    if (i === n >> 1) f.door(x, z, ...e.n, g + 2.3, 1.7, { glass: LEAF, frame: TRIM, bars: [1, 1], door: true }); else f.window(x, z, ...e.n, g + 1, 1.5, 1.35, { frame: TRIM, fw: 0.12, bars: [1, 1], lit: 0.7 });
  }
  { const core = APSE.map(([x, z]) => [29.6 + (x - 29.6) * 0.2, 21 + (z - 21) * 0.4]); f.walls(APSE, -drop, 3.8, YELLOW); f.band(APSE, 3.5, 3.8, 0.1, TRIM); f.slope(eaves(p, f, APSE, 3.8, 0.4, TRIM), core, 3.8, 4.9, PALE); lid(f, core, [29.8, 21], 4.9, PALE); }
  for (const [x, z] of [[2.6, 21], [5.4, 20.4], [9.6, 18.6]]) p.box(1.5, 1.1, 1.5, BOX, x, 6.3, z);
}

// ---- the block by the river: x from the west, the street at +z and at the western end
const BLOCK = [rect(0, 10.1, -0.05, 8), rect(10, 20.8, 2, 9), rect(0.05, 20.8, 7.6, 16.8), rect(20.6, 31.4, 2.6, 20.8), rect(31, 36.2, 5.7, 13)];
const WALK = [[-1.4, 0.8], [-1.4, 15.6], [1.7, 18.5], [17.7, 18.5]], POSTS = WALK.slice(1).flatMap(([c, d], i) => { const [a, b] = WALK[i], k = Math.max(1, Math.round(Math.hypot(c - a, d - b) / 2.9)); return Array.from({ length: k + (i ? 0 : 1) }, (_, j) => { const t = (j + (i ? 1 : 0)) / k; return [(a + (c - a) * t) * 0.98 + 0.02, b + (d - b) * t - 0.08]; }); });
function block(p, f, drop) {
  const E = 7.8, [north, middle, south, east, arm] = BLOCK;
  for (const [ring, hex] of [[north, CREAM], [middle, WHITE], [south, GREEN], [east, YELLOW], [arm, YELLOW]]) shell(p, f, ring, drop, E, hex);
  f.hip(0, 10.1, -0.05, 8, E, E + 3.2, ORANGE, { over: 0.35, end: 3 });
  f.quad(FLAT, [10, E + 0.05, 2], [20.8, E + 0.05, 2], [20.8, E + 0.05, 9], [10, E + 0.05, 9], UP); for (const [x, z] of [[11.8, 4.2], [17.8, 3.6], [19.4, 6.4]]) p.box(1.7, 1.2, 1.6, BOX, x, E + 0.6, z);
  saddle(f, 0.05, 20.8, 7.6, 16.8, E, E + 3.4, MINT, MINT); gable(f, 0.05, -1, 7.6, 16.8, E, E + 3.4, GREEN); saddle(f, 20.3, 26, 7.6, 16.8, E, E + 3.4, ORANGE, ORANGE, 0);
  f.hip(20.6, 31.4, 2.6, 20.8, E, E + 4, ORANGE, { over: 0.4, end: 0, wall: WHITE }); f.hip(26, 36.2, 5.7, 13, E, E + 2.8, ORANGE, { over: 0.4, end: 0, wall: YELLOW });
  for (const x of [8.6, 14.2]) { // two round-headed windows in the mint slope
    f.barrel(x - 1.1, x + 1.1, 12.6, 15.9, E + 1.1, 1.1, PALE, 'z', { end: GREEN, over: 0.15, pitch: 9 }); f.block(x, 15.9, 0, 1, 2.2, E + 0.5, E + 1.1, 0.02, GREEN); f.window(x, 15.92, 0, 1, E + 0.75, 1.1, 1.05, { arch: true, frame: TRIM, fw: 0.1, bars: [1, 0], lit: 0.5, depth: 0.05 });
  }
  f.dormer(31.2, 16.2, 1, 0, E + 0.45, 2.4, 1.6, 3, YELLOW, ORANGE, { rise: 1.1 });
  const near = turret(f, p, 1.3, 15.5, 2.4, -drop, 8.6, 12.2, GREEN, MINT, [0.8, 4.2]);
  const S = edges(south), Q = edges(east), R = edges(arm), N = edges(north), up = [4.3];
  front(f, p, S[2], { up, door: 3, near }); front(f, p, S[3], { up, door: -1, near }); front(f, p, N[3], { up, door: 1 }); front(f, p, N[0], { up, door: -1 });
  front(f, p, Q[2], { up, door: 1, cloth: CLOTH[0], bay: 3.4 }); front(f, p, { ...Q[1], a: at(Q[1], Q[1].len - 7.6), len: 7.6 }, { up, door: 0, bay: 2.6 }); front(f, p, Q[0], { up, door: -1 }); front(f, p, R[2], { up, door: -1, margin: 0.9 }); front(f, p, R[0], { up, door: -1, margin: 0.9 }); front(f, p, R[1], { up, door: 1, cloth: CLOTH[3] }); front(f, p, edges(middle)[0], { up, door: -1 });
  f.window(26, 20.8, 0, 1, E + 0.7, 1.3, 1.7, { arch: true, frame: TRIM, fw: 0.12, bars: [1, 1], lit: 0.5 });
  // the covered walk: a pale lean-to on slim posts round the western end and along the street
  const inner = [[-0.02, 0.8], [-0.02, 15], [2.3, 17.1], [17.7, 17.1]];
  for (let i = 0; i < 3; i++) {
    const [a, b, c, d] = [inner[i], inner[i + 1], WALK[i + 1], WALK[i]], P = ([x, z], y) => [x, y, z], l = Math.hypot(c[0] - d[0], c[1] - d[1]), n = [(c[1] - d[1]) / -l, 0, (c[0] - d[0]) / l];
    f.quad(PALE, P(a, 3.75), P(b, 3.75), P(c, 3.3), P(d, 3.3), UP); f.quad(TRIM, P(a, 3.7), P(b, 3.7), P(c, 3.25), P(d, 3.25), DOWN); f.quad(TRIM, P(d, 3.05), P(c, 3.05), P(c, 3.33), P(d, 3.33), n);
  }
  for (const [x, z] of POSTS) p.limb([x, -drop, z], [x, 3.1, z], 0.065, 0.055, TRIM, 6);
}

export default [
  { name: 'Coaster station in the park', at: [1543, 1379], origin: [1560.2, 1395.1], heading: 113.45, door: [14, 3], sea: 5.6, covers: [[1529.3, 1379.6]], open: true, solids: [NOTCH, WING, eight(-2.4, -1.9, 3), ...BAYS.map(([a, b]) => rect(a, b, -1, 1.2))], build: station },
  { name: 'Double row in the park', at: [1576, 1351], origin: [1557.8, 1347.5], heading: 13.7, door: [14, 21.5], sea: 3.6, open: true, solids: [...LANE.map(([a, b]) => rect(a, b, 0, 9)), ROUND, eight(3.9, 19.6, 1.75), ...SOUTH.map(([a, b, z]) => rect(a, b, 10.3, z))], build: doubleRow },
  { name: 'Yellow hall in the park', at: [1592, 1389], origin: [1575.7, 1374], heading: 14.6, door: [5, -1.5], sea: 3.4, open: true, solids: [rect(-6.6, 24.7, -0.2, 9.4), eight(-5.6, 1, 1.9), eight(23.6, 0.6, 1.75), HALL_WEST, HALL_EAST, APSE], build: frontRow },
  { name: 'Corner block in the park', at: [1622, 1342], origin: [1604.7, 1334.9], heading: 12.5, door: [14, 19.5], sea: 2, open: true, solids: [...BLOCK, eight(1.3, 15.5, 2.4), ...POSTS.map(([x, z]) => rect(x - 0.1, x + 0.1, z - 0.1, z + 0.1))], roofs: [{ ring: [[-1.4, 0.8], [0.05, 0.8], [0.05, 16.8], [17.7, 16.8], [17.7, 18.5], [1.7, 18.5], [-1.4, 15.6]], under: 3.1, top: 3.75 }], build: block },
];
