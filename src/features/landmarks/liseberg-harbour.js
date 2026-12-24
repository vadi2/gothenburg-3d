// The harbour inside the Liseberg park: three narrow fronts side by side along the quay, cream boards with an iron balcony, yellow boards with
// a bay window under a slate mansard, and a storehouse of rusty corrugated iron; a plastered corner house next to them, the cream hall on the
// north side with its shades, and the two-masted boat in the basin. Outlines from the map, heights from the city's base map, roofs from the city's
// aerial photo of 2025, the fronts from five photos (looked at only). Guesses: every side the photos do not show (the north, the east, the
// hall's windows, the boat's rigging). No names of the park or its restaurants. Local frame of the row: x south along the fronts, the water at +z.
import { paint } from '../../core/landmark-kit.js';
import { hash01 } from '../../core/geo.js';
import { edges, lid, LIT, rect, UNLIT } from './facade.js';

const CREAM = paint('#dfd9c5', 0), CREAM_TRIM = paint('#ebe5d3', 0), CREAM_LINE = paint('#bdb6a1', 0), YELLOW = paint('#cbbd86', 0), YELLOW_LINE = paint('#a89a66', 0), OLIVE = paint('#969070', 0);
const BEIGE = paint('#cdb898', 'ochre'), BEIGE_LINE = paint('#a08b6d', 0), STONE = paint('#cbbb9f', 'ochre'), STONE_DARK = paint('#ab9b80', 'ochre');
const SASH = paint('#8e4237', 0), DOOR = paint('#7b3c26', 'wood'), OAK = paint('#9b6535', 'wood'), WHITE = paint('#e4e3dc', 0), CURTAIN = paint('#8d4a68', 0);
const SLATE = paint('#7f8b94', 0), SLATE_LINE = paint('#525c64', 0), ZINC = paint('#b2bcbd', 'copper'), LEAD = paint('#3f464a', 0), COPPER = paint('#9bb5ab', 'copper');
const RUST = paint('#988c69', 0), RUST_LINE = paint('#7b7051', 0), STREAK = paint('#a0714c', 0), PLATE = paint('#76483a', 0), SHUTTER = paint('#38302a', 'wood'), BATTEN = paint('#7d6750', 0), PANES = ['#8a7470', '#6d6866', '#947b74', '#5a5557'].map((h) => paint(h, 0));
const IRON = paint('#22252a', 0), AWNING = paint('#7f3039', 0), RED_CLOTH = paint('#a9574f', 0), SHADE = paint('#e9e2ca', 0), TIMBER = paint('#77674f', 'wood'), DECK = paint('#8f806a', 'wood'), ROPE = paint('#a8966c', 0);
const GRANITE = paint('#a59c92', 'granite'), KERB = paint('#b0a89e', 'step'), GLOW = paint('#f6dfa6', 42), HULL = paint('#26342f', 0), FLOWERS = ['#c23f63', '#d9a02c', '#7d4a9a'].map((h) => paint(h, 0)), LEAF = paint('#4c6b33', 0);

const A = 10, B = 19, C = 26.6, TOP = 18.6, FLOOR = 4.3; // where the three fronts meet, their height, the ground floor
const N = [0, 0, 1], UP = [0, 1, 0], DOWN = [0, -1, 0];

/** Two-leaved window with a rail above the middle, in a wall that looks along (nx, nz). `drape`: how much of the glass a curtain hides. */
function sash(f, x, z, nx, nz, y, w, h, { hex = SASH, rail = 0.66, drape = 0, lit = 0.45, glass, bars = [1, 0], depth = 0.18 } = {}) {
  f.window(x, z, nx, nz, y, w, h, { frame: hex, bar: hex, fw: 0.07, out: 0.02, bars, thick: 0.035, depth, lit, glass, door: false });
  if (rail) f.fine.block(x - nx * (depth - 0.02), z - nz * (depth - 0.02), nx, nz, w, y + h * rail - 0.05, y + h * rail + 0.05, 0.08, hex);
  if (drape) for (const s of [-1, 1]) f.fine.block(x - nx * (depth - 0.01) + nz * s * w * 0.35, z - nz * (depth - 0.01) - nx * s * w * 0.35, nx, nz, w * 0.26, y + 0.04, y + h * rail - 0.05, 0.03, CURTAIN);
}

/** Casing round an opening: posts, a sill on two small brackets and, on top, 'flat' or 'gable'. */
function casing(f, x, z, nx, nz, y, w, h, hex, head) {
  const at = (u, d = 0) => [x + nz * u + nx * d, z - nx * u + nz * d], P = (u, v, d) => { const [a, c] = at(u, d); return [a, v, c]; }, W = w / 2 + 0.07;
  for (const s of [-1, 1]) { f.block(...at(s * (W + 0.09)), nx, nz, 0.18, y - 0.1, y + h + 0.12, 0.07, hex); f.fine.block(...at(s * W), nx, nz, 0.12, y - 0.42, y - 0.24, 0.1, hex); }
  f.block(x, z, nx, nz, w + 0.62, y - 0.24, y - 0.1, 0.17, hex); f.block(x, z, nx, nz, w + 0.5, y + h + 0.1, y + h + 0.32, 0.09, hex);
  if (!head) return;
  const t = y + h + 0.32, k = w / 2 + 0.42;
  f.block(x, z, nx, nz, 2 * k, t, t + 0.12, 0.26, hex);
  if (head === 'flat') return;
  const M = [nx, 0, nz], r = 0.4;
  f.tri(hex, P(-k, t + 0.1, 0.12), P(k, t + 0.1, 0.12), P(0, t + 0.1 + r, 0.12), M);
  for (const s of [-1, 1]) {
    f.quad(hex, P(s * k, t + 0.1, 0.28), P(0, t + 0.1 + r, 0.28), P(0, t + 0.22 + r, 0.28), P(s * k, t + 0.22, 0.28), M);
    f.quad(hex, P(s * k, t + 0.22, 0.28), P(0, t + 0.22 + r, 0.28), P(0, t + 0.22 + r, 0), P(s * k, t + 0.22, 0), UP); f.quad(hex, P(s * k, t + 0.1, 0.28), P(0, t + 0.1 + r, 0.28), P(0, t + 0.1 + r, 0.1), P(s * k, t + 0.1, 0.1), DOWN);
  }
}

/** The pieces of from..to that lie outside the openings [middle, width, bottom, top] at height `at` (or, `upright`, at x = `at`). */
function between(from, to, at, holes, upright = false) {
  const cuts = holes.filter(([x, w, y0, y1]) => (upright ? Math.abs(at - x) < w / 2 : at > y0 && at < y1)).map(([x, w, y0, y1]) => (upright ? [y0, y1] : [x - w / 2, x + w / 2])).sort((a, b) => a[0] - b[0]), out = [];
  for (const [a, b] of [...cuts, [to, to]]) { if (a - from > 0.05) out.push([from, a]); from = Math.max(from, b); }
  return out;
}

/** Joints every `step` between y0 and y1 on a wall `w` wide round (x, z); `holes` as above, only for walls that look to +z. */
function courses(f, x, z, nx, nz, w, y0, y1, step, hex, holes = [], high = 0.035) {
  for (let y = y0 + step; y < y1 - 0.1; y += step) {
    if (!holes.length) { f.fine.block(x, z, nx, nz, w, y, y + high, 0.012, hex); continue; }
    for (const [a, b] of between(x - w / 2, x + w / 2, y, holes)) f.fine.quad(hex, [a, y, z + 0.012], [b, y, z + 0.012], [b, y + high, z + 0.012], [a, y + high, z + 0.012], N);
  }
}

const STROKES = { T: [0, 4, 2, 4, 1, 4, 1, 0], U: [0, 4, 0, 0, 0, 0, 2, 0, 2, 0, 2, 4], L: [0, 4, 0, 0, 0, 0, 1.8, 0], P: [0, 0, 0, 4, 0, 4, 2, 4, 2, 4, 2, 2, 2, 2, 0, 2], A: [0, 0, 1, 4, 1, 4, 2, 0, 0.4, 1.4, 1.6, 1.4], C: [2, 4, 0, 4, 0, 4, 0, 0, 0, 0, 2, 0], K: [0, 0, 0, 4, 0, 1.8, 2, 4, 0.7, 2.5, 2, 0], H: [0, 0, 0, 4, 2, 0, 2, 4, 0, 2, 2, 2], S: [2, 4, 0, 4, 0, 4, 0, 2, 0, 2, 2, 2, 2, 2, 2, 0, 2, 0, 0, 0] };
function painted(f, word, x, y, high, z) { // 'customs and storehouse', in worn white paint
  const u = high / 4, r = 0.34 * u;
  [...word].forEach((ch, i) => { const s = STROKES[ch] ?? []; for (let k = 0; k < s.length; k += 4) {
    const [a, b, c, d] = [x + i * 2.75 * u + s[k] * u, y + s[k + 1] * u, x + i * 2.75 * u + s[k + 2] * u, y + s[k + 3] * u], l = Math.hypot(c - a, d - b), e = ((c - a) / l) * r, g = ((d - b) / l) * r;
    f.fine.quad(WHITE, [a - e + g, b - g - e, z], [c + e + g, d + g - e, z], [c + e - g, d + g + e, z], [a - e - g, b - g + e, z], N);
  } });
}

/** Old street lantern: fluted foot, slim post, a glass box that widens upwards under a pointed cap. */
function lantern(p, x, z, y = 0, high = 3.7) {
  p.cyl(0.13, 0.17, 0.75, 8, IRON, x, y + 0.37, z); p.cyl(0.05, 0.07, high - 0.75, 6, IRON, x, y + 0.75 + (high - 0.75) / 2, z); p.cyl(0.1, 0.1, 0.07, 8, IRON, x, y + 2.1, z); p.box(0.7, 0.04, 0.04, IRON, x, y + high - 0.4, z);
  p.cyl(0.23, 0.14, 0.5, 4, GLOW, x, y + high + 0.25, z); p.cyl(0.04, 0.29, 0.26, 4, IRON, x, y + high + 0.62, z); p.ball(0.05, IRON, x, y + high + 0.8, z);
}

/** Iron railing along [x, z] points; `gap` between the bars, 0 = posts and three rails only. */
function railing(p, f, line, y, gap, h = 1.05) {
  for (let i = 0; i + 1 < line.length; i++) {
    const [a, b] = [line[i], line[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / l, dz = (b[1] - a[1]) / l;
    for (const v of gap ? [0.1, h] : [0.4, 0.72, h]) p.limb([a[0], y + v, a[1]], [b[0], y + v, b[1]], 0.022, 0.022, IRON, 4);
    const n = Math.max(1, Math.round(l / 1.9)); for (let k = 0; k <= n; k++) p.limb([a[0] + dx * (l * k) / n, y, a[1] + dz * (l * k) / n], [a[0] + dx * (l * k) / n, y + h + 0.06, a[1] + dz * (l * k) / n], 0.028, 0.028, IRON, 4);
    if (gap) for (let t = gap; t < l; t += gap) f.fine.block(a[0] + dx * t, a[1] + dz * t, -dz, dx, 0.022, y + 0.1, y + h, 0.022, IRON);
  }
}

/** Trough of flowers. */
function trough(p, x, z, y, w, seed) {
  p.box(w, 0.3, 0.32, TIMBER, x, y + 0.15, z);
  for (let i = 0; i < w * 7; i++) { const r = (k) => hash01(seed * 13.7 + i * 3.1 + k); p.ball(0.09 + r(1) * 0.05, i % 3 ? FLOWERS[(i + seed) % 3] : LEAF, x + (r(2) - 0.5) * w, y + 0.36 + r(3) * 0.16, z + (r(4) - 0.5) * 0.34); }
}

/** Slope of slates laid as diamonds between two lines at z0, y0 and z1, y1. */
function slates(f, x0, x1, y0, z0, y1, z1) {
  const P = (u, k, d = 0) => [u, y0 + (y1 - y0) * k, z0 + (z1 - z0) * k + d], long = Math.hypot(y1 - y0, z1 - z0), w = x1 - x0, STEP = 0.62;
  f.quad(SLATE, P(x0, 0), P(x1, 0), P(x1, 1), P(x0, 1), N);
  for (const s of [-1, 1]) for (let c = -long; c < w + long; c += STEP) { // joints: u = c + s·v, cut at the edges
    const from = Math.max(0, s > 0 ? -c : c - w), to = Math.min(long, s > 0 ? w - c : c); if (to - from < 0.1) continue;
    const a = x0 + c + s * from, b = x0 + c + s * to, t = 0.017;
    f.fine.quad(SLATE_LINE, P(a - t, from / long, 0.012), P(a + t, from / long, 0.012), P(b + t, to / long, 0.012), P(b - t, to / long, 0.012), N);
  }
}

function creamHouse(p, f, drop) {
  const wall = (y0, y1, hex) => f.quad(hex, [0, y0, 0], [A, y0, 0], [A, y1, 0], [0, y1, 0], N), m = A / 2;
  wall(-drop, FLOOR, BEIGE); wall(FLOOR, TOP - 0.7, CREAM);
  const X = [1.35, 3.75, 6.15, 8.75], holes = X.flatMap((x, i) => [[x, 1.7, i === 3 ? FLOOR : 4.7, 8.2], [x, 1.7, 9.5, 12.8], [x, 1.7, 14.2, 16.9]]);
  courses(f, m, 0, 0, 1, A, 0, 3.6, 0.5, BEIGE_LINE, X.map((x) => [x, 1.8, 0, 3.4]));
  for (let x = 0.15; x < A; x += 0.3) for (const [a, b] of between(FLOOR + 0.05, TOP - 0.7, x, holes, true)) f.fine.block(x, 0, 0, 1, 0.055, a, b, 0.03, CREAM_LINE);
  for (const [y0, y1, d] of [[TOP - 0.75, TOP - 0.55, 0.12], [TOP - 0.55, TOP - 0.3, 0.2], [TOP - 0.3, TOP, 0.42], [13.85, 14.0, 0.12], [14.0, 14.22, 0.24]]) f.block(m, 0, 0, 1, A, y0, y1, d, CREAM_TRIM);
  for (let x = 0.2; x < A; x += 0.32) f.fine.block(x, 0.2, 0, 1, 0.16, TOP - 0.45, TOP - 0.3, 0.12, CREAM_TRIM);
  f.block(m, 0, 0, 1, A, TOP, TOP + 0.08, 0.48, LEAD);
  X.forEach((x, i) => {
    const last = i === 3;
    if (last) sash(f, x, 0, 0, 1, FLOOR + 0.12, 1.15, 3.1, { drape: 1, rail: 0.75 }); else sash(f, x, 0, 0, 1, 4.95, 1.2, 2.45, { drape: 1 });
    casing(f, x, 0, 0, 1, last ? FLOOR + 0.24 : 4.95, last ? 1.15 : 1.2, last ? 2.98 : 2.45, CREAM_TRIM, last ? 'flat' : 'gable');
    sash(f, x, 0, 0, 1, 9.75, 1.15, 2.35); casing(f, x, 0, 0, 1, 9.75, 1.15, 2.35, CREAM_TRIM, last ? 'gable' : 'flat');
    sash(f, x, 0, 0, 1, 14.4, 1.12, 1.95, { rail: 0.6 }); casing(f, x, 0, 0, 1, 14.4, 1.12, 1.95, CREAM_TRIM, 'flat');
    if (i % 2) f.window(x, 0, 0, 1, 0.05, 1.5, 3.1, { door: true, glass: DOOR, bar: DOOR, frame: DOOR, fw: 0.1, bars: [1, 0], panes: true, lit: 0.7 });
    else sash(f, x, 0, 0, 1, 0.5, 1.6, 2.6, { hex: DOOR, bars: [2, 0], lit: 1, glass: LIT });
  });
  // The balcony over the whole front on six iron posts, with a dark fascia and a cloth that rolls out of it.
  const Z = 2.3, L = A - 0.25;
  p.box(L, 0.16, Z, IRON, L / 2 + 0.1, FLOOR - 0.12, Z / 2); p.box(L, 0.5, 0.1, IRON, L / 2 + 0.1, FLOOR - 0.5, Z - 0.1);
  for (let i = 0; i < 6; i++) { const x = 0.25 + ((L - 0.3) * i) / 5; p.limb([x, -drop, Z - 0.12], [x, FLOOR - 0.2, Z - 0.12], 0.055, 0.055, IRON, 6); p.cyl(0.15, 0.07, 0.3, 6, IRON, x, FLOOR - 0.85, Z - 0.12); }
  railing(p, f, [[0.1, 0.05], [0.1, Z], [A - 0.15, Z], [A - 0.15, 0.05]], FLOOR - 0.04, 0.14);
  for (const d of [UP, DOWN]) f.quad(IRON, [0.2, 3.55, Z], [A - 0.3, 3.55, Z], [A - 0.3, 3.05, Z + 1.5], [0.2, 3.05, Z + 1.5], d);
  p.limb([0.2, 3.03, Z + 1.5], [A - 0.3, 3.03, Z + 1.5], 0.04, 0.04, IRON, 5);
}

function yellowHouse(p, f, drop) {
  const m = (A + B) / 2, w = B - A, EAVE = 13.3, WAIST = 16.0;
  const wall = (y0, y1, hex) => f.quad(hex, [A, y0, 0], [B, y0, 0], [B, y1, 0], [A, y1, 0], N);
  wall(-drop, FLOOR, BEIGE); wall(FLOOR, EAVE + 0.2, YELLOW);
  courses(f, m, 0, 0, 1, w, 0, FLOOR - 0.3, 0.55, BEIGE_LINE, [11.15, 13.35, 15.7, 17.8].map((x) => [x, x === 15.7 ? 1.75 : 1.3, x === 15.7 ? 0 : 0.7, 3.2]));
  courses(f, m, 0, 0, 1, w, FLOOR + 0.2, EAVE, 0.17, YELLOW_LINE, [15.7, 17.75].flatMap((x) => [[x, 1.5, 5.1, 7.9], [x, 1.5, 9.7, 12.1]]), 0.022);
  f.block(m, 0, 0, 1, w, FLOOR, FLOOR + 0.2, 0.16, OLIVE); f.block(m, 0, 0, 1, w, FLOOR + 0.2, FLOOR + 0.28, 0.24, OLIVE); f.block(m, 0, 0, 1, w, EAVE - 0.7, EAVE - 0.55, 0.08, OLIVE);
  for (const x of [A + 0.12, B - 0.12]) f.block(x, 0, 0, 1, 0.24, FLOOR + 0.28, EAVE - 0.7, 0.06, OLIVE);
  // Slate mansard in two steps over a deep eave on brackets; it swells out over the bay.
  const out = 0.95, soffit = (x0, x1, z) => { f.block((x0 + x1) / 2, 0, 0, 1, x1 - x0, EAVE, EAVE + 0.32, z, OLIVE); f.block((x0 + x1) / 2, z, 0, 1, x1 - x0, EAVE + 0.2, EAVE + 0.32, 0.08, OLIVE); };
  const console_ = (x, z, d) => { for (const s of [-0.05, 0.05]) f.tri(OLIVE, [x + s, EAVE - 0.6, z], [x + s, EAVE, z], [x + s, EAVE, z + d], [s, 0, 0]); f.quad(OLIVE, [x - 0.05, EAVE - 0.6, z], [x + 0.05, EAVE - 0.6, z], [x + 0.05, EAVE - 0.06, z + d], [x - 0.05, EAVE - 0.06, z + d], [0, -1, 1]); };
  soffit(A, B, out); for (let x = 14.6; x < B; x += 0.86) console_(x, 0, 0.8);
  const ends = (x0, x1, y0, z0, y1, z1) => { for (const [x, s] of [[x0, -1], [x1, 1]]) f.quad(SLATE, [x, y0, -0.6], [x, y0, z0], [x, y1, z1], [x, y1, -0.6], [s, 0, 0]); };
  slates(f, A, B, EAVE + 0.32, out - 0.05, WAIST, 0.42); ends(A, B, EAVE + 0.32, out - 0.05, WAIST, 0.42);
  f.block(m, 0, 0, 1, w, WAIST, WAIST + 0.14, 0.62, OLIVE); f.block(m, 0, 0, 1, w, WAIST + 0.14, WAIST + 0.26, 0.74, OLIVE);
  slates(f, A, B, WAIST + 0.26, 0.36, TOP - 0.25, -0.12); ends(A, B, WAIST + 0.26, 0.36, TOP - 0.25, -0.12);
  f.block(m, -0.4, 0, 1, w, TOP - 0.25, TOP, 0.42, OLIVE); f.block(m, -0.4, 0, 1, w, TOP, TOP + 0.12, 0.55, LEAD);
  // The bay: three-sided on the first floor under a small gable, square on the second.
  const a = 10.6, b = 14.2, c = (a + b) / 2, D = 0.95, low = [[a, 0], [a + 0.75, D], [b - 0.75, D], [b, 0]], foot = [[a + 0.5, 0], [a + 0.95, 0.45], [b - 0.95, 0.45], [b - 0.5, 0]];
  const wrap = (ring, y0, y1, hex, o = 0) => { const g = o ? ring.map(([x, z]) => [c + (x - c) * (1 + o / 1.4), z ? z + o : 0]) : ring; f.walls(g, y0, y1, hex); f.quad(hex, ...g.map(([x, z]) => [x, y1, z]), UP); f.quad(hex, ...g.map(([x, z]) => [x, y0, z]), DOWN); };
  edges(low).slice(0, 3).forEach((e, i) => { const q = foot[i], r = foot[i + 1]; f.quad(YELLOW, [q[0], FLOOR + 0.1, q[1]], [r[0], FLOOR + 0.1, r[1]], [e.b[0], FLOOR + 0.65, e.b[1]], [e.a[0], FLOOR + 0.65, e.a[1]], [e.n[0], -1, e.n[1]]); });
  for (const x of [c - 0.95, c, c + 0.95]) f.block(x, 0, 0, 1, 0.12, FLOOR - 0.35, FLOOR + 0.12, 0.4, OLIVE);
  wrap(low, FLOOR + 0.65, 8.45, YELLOW); wrap(low, FLOOR + 0.6, FLOOR + 0.76, OLIVE, 0.08); wrap(low, 5.75, 5.92, OLIVE, 0.1); wrap(low, 8.3, 8.48, OLIVE, 0.12); wrap(low, 8.48, 8.62, OLIVE, 0.3);
  edges(low).slice(0, 3).forEach((e, i) => { const x = (e.a[0] + e.b[0]) / 2, z = (e.a[1] + e.b[1]) / 2; sash(f, x, z, ...e.n, 5.98, i === 1 ? 1.75 : 0.82, 2.2, { bars: [i === 1 ? 2 : 0, 0], drape: 1, depth: 0.12, rail: 0.72 }); });
  for (const [x, z] of low.slice(1, 3)) p.limb([x, 5.9, z], [x, 8.35, z], 0.08, 0.08, OLIVE, 6);
  const z1 = D + 0.3, G = (x, y, z) => [x, y, z]; // its roof runs up to the sill course of the next floor, with a flat gable in front
  f.quad(OLIVE, G(a - 0.2, 8.62, 0.1), G(b + 0.2, 8.62, 0.1), G(b - 0.6, 8.62, z1), G(a + 0.6, 8.62, z1), UP);
  f.tri(OLIVE, G(c - 1.3, 8.6, z1), G(c + 1.3, 8.6, z1), G(c, 9.08, z1), N); for (const s of [-1, 1]) f.quad(OLIVE, G(c + s * 1.35, 8.6, z1), G(c, 9.1, z1), G(c, 9.1, 0), G(c + s * 1.35, 8.6, 0), UP);
  const sq = rect(a, b, -0.05, 0.8);
  f.walls(sq, 9.15, EAVE, YELLOW); f.quad(YELLOW, G(a, 9.15, 0), G(b, 9.15, 0), G(b, 9.15, 0.8), G(a, 9.15, 0.8), DOWN);
  f.block(c, 0, 0, 1, b - a + 0.24, 10.02, 10.2, 0.94, OLIVE); f.block(c, 0, 0, 1, b - a + 0.1, 12.55, 12.7, 0.86, OLIVE);
  for (const [x, l, n] of [[a + 0.6, 0.62, 0], [c, 1.5, 3], [b - 0.6, 0.62, 0]]) sash(f, x, 0.8, 0, 1, 10.35, l, 2.1, { bars: [n, 0], depth: 0.12, rail: 0.7 });
  for (const x of [a + 0.1, a + 1.07, b - 1.07, b - 0.1]) f.block(x, 0.8, 0, 1, 0.14, 10.2, 12.6, 0.08, OLIVE);
  for (const s of [-1, 1]) sash(f, s < 0 ? a : b, 0.38, s, 0, 10.35, 0.45, 2.1, { bars: [0, 0], depth: 0.1, rail: 0.7 });
  soffit(a - 0.2, b + 0.2, 1.65); for (let x = a + 0.1; x < b; x += 0.85) console_(x, 0.8, 0.72);
  slates(f, a - 0.1, b + 0.1, EAVE + 0.32, 1.6, 16.65, 0.9);
  for (const [x, s] of [[a - 0.1, -1], [b + 0.1, 1]]) f.quad(SLATE, G(x, EAVE + 0.32, 0.3), G(x, EAVE + 0.32, 1.6), G(x, 16.65, 0.9), G(x, 16.65, 0), [s, 0, 0]);
  f.block(c, 0, 0, 1, b - a + 0.3, 16.65, 16.78, 1.06, OLIVE); f.block(c, 0, 0, 1, b - a + 0.45, 16.78, 16.9, 1.2, OLIVE);
  // The round window in that slope, in a frame with a flared foot.
  const ring = (r, z, hex, n = 14) => Array.from({ length: n }, (_, i) => { const q = (i / n) * 2 * Math.PI, s = ((i + 1) / n) * 2 * Math.PI, O = (k) => [c + Math.cos(k) * r, 15.25 + Math.sin(k) * r, z]; f.tri(hex, [c, 15.25, z], O(q), O(s), N); });
  f.block(c, 0.9, 0, 1, 1.0, EAVE + 0.35, 14.9, 0.66, OLIVE); f.walls(Array.from({ length: 14 }, (_, i) => { const q = (i / 14) * 2 * Math.PI; return [c + Math.cos(q) * 0.75, 0.9 + (Math.sin(q) > 0 ? 0.66 : 0)]; }), 14.85, 15.6, OLIVE);
  ring(0.8, 1.6, OLIVE); ring(0.52, 1.62, SASH); ring(0.45, 1.64, UNLIT); p.ball(0.12, WHITE, c, 16.2, 1.45);
  for (const x of [15.7, 17.75]) { sash(f, x, 0, 0, 1, 5.35, 1.05, 2.35, { drape: 1 }); casing(f, x, 0, 0, 1, 5.35, 1.05, 2.35, OLIVE, 'gable'); sash(f, x, 0, 0, 1, 9.95, 1.05, 2.0); casing(f, x, 0, 0, 1, 9.95, 1.05, 2.0, OLIVE); }
  // Ground floor: two windows, an oak door under a fanlight, a window under a red hood.
  for (const x of [11.15, 13.35]) sash(f, x, 0, 0, 1, 0.75, 1.15, 2.3, { lit: 1, glass: LIT });
  f.window(15.7, 0, 0, 1, 0.05, 1.5, 3.05, { door: true, glass: OAK, bar: OAK, frame: OAK, fw: 0.12, bars: [1, 0], panes: true, lit: 0.8 });
  sash(f, 17.8, 0, 0, 1, 0.75, 1.15, 2.3, { lit: 1, glass: LIT });
  for (const x of [11.15, 13.35, 15.7, 17.8]) f.block(x, 0, 0, 1, 0.3, 3.4, 3.85, 0.1, STONE);
  const [h0, h1] = [17.05, 18.55]; let last = [3.3, 0.02]; for (let i = 1; i <= 4; i++) { const q = (i / 4) * (Math.PI / 2), at = [3.3 - (1 - Math.cos(q)) * 0.85, 0.02 + Math.sin(q) * 0.9]; f.quad(AWNING, G(h0, ...last), G(h1, ...last), G(h1, ...at), G(h0, ...at), [0, 1, 1]); for (const [x, s] of [[h0, -1], [h1, 1]]) f.tri(AWNING, G(x, ...last), G(x, ...at), G(x, 2.45, 0.02), [s, 0, 0]); last = at; }
  for (const x of [15, 16.6]) { p.limb([x, FLOOR + 0.05, 0.1], [x, FLOOR + 0.1, 0.5], 0.02, 0.02, IRON, 4); p.cyl(0.05, 0.16, 0.18, 8, IRON, x, FLOOR, 0.52); }
}

/** Corrugated sheets on a wall from (x0, z0) to (x1, z1): ribs near by, rusty seams and streaks. */
function sheets(f, x0, z0, x1, z1, nx, nz, y0, y1, seed, door = null) { // door: [from, to, height] along the wall
  const l = Math.hypot(x1 - x0, z1 - z0), at = (t) => [x0 + ((x1 - x0) * t) / l, z0 + ((z1 - z0) * t) / l];
  f.quad(RUST, [x0, y0, z0], [x1, y0, z1], [x1, y1, z1], [x0, y1, z0], [nx, 0, nz]);
  const from = (t) => (door && t > door[0] && t < door[1] ? door[2] : y0);
  for (let t = 0.09; t < l; t += 0.18) f.fine.block(...at(t), nx, nz, 0.07, from(t), y1, 0.025, RUST_LINE);
  for (let i = 0; i < l * 1.1; i++) { const r = (k) => hash01(seed * 31 + i * 7.7 + k), t = 0.1 + r(2) * (l - 0.2), y = Math.max(from(t), y0 + r(1) * (y1 - y0 - 3)); f.fine.block(...at(t), nx, nz, 0.05 + r(3) * 0.09, y, y + 1 + r(4) * 2.4, 0.03, STREAK); }
  for (let y = Math.max(y0 + 2.6, door ? door[2] + 0.4 : 0); y < y1 - 1; y += 2.6) f.fine.block(...at(l / 2), nx, nz, l, y, y + 0.03, 0.032, STREAK);
}

function storehouse(p, f, drop) {
  const m = (B + C) / 2, back = -26.8;
  sheets(f, B, 0, C, 0, 0, 1, -drop, TOP - 0.4, 1, [2.95, 4.95, 3.2]); sheets(f, C, back, C, 0, 1, 0, -drop, TOP - 0.4, 2);
  const block = (x, z, nx, nz, y, w, h) => f.block(x, z, nx, nz, w + 0.16, y - 0.08, y + h + 0.08, 0.03, PLATE);
  const shutters = (x, z, nx, nz, y, w, h) => { block(x, z, nx, nz, y, w, h); for (const s of [-1, 1]) { f.block(x + nz * s * w * 0.25, z - nx * s * w * 0.25, nx, nz, w / 2 - 0.04, y, y + h, 0.09, SHUTTER); for (const v of [0.12, h * 0.5, h - 0.22]) f.fine.block(x + nz * s * w * 0.25, z - nx * s * w * 0.25, nx, nz, w / 2 - 0.08, y + v, y + v + 0.09, 0.13, BATTEN); } };
  const panes = (x, y, w, h, n, k) => { // small blind panes in all the colours of dirt; some let light through at night
    block(x, 0, 0, 1, y, w, h);
    for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) { const u = x - w / 2 + (w * (i + 0.5)) / n, v = y + (h * j) / k, q = hash01(x * 3 + i * 5.3 + j * 11.9); f.quad(q > 0.72 ? LIT : PANES[Math.floor(q * 5.5) % 4], [u - w / n / 2 + 0.03, v + 0.03, 0.05], [u + w / n / 2 - 0.03, v + 0.03, 0.05], [u + w / n / 2 - 0.03, v + h / k - 0.03, 0.05], [u - w / n / 2 + 0.03, v + h / k - 0.03, 0.05], N); }
  };
  const X = [20.35, 22.75, 25.15];
  panes(X[0], 14.7, 1.7, 2.7, 4, 5); panes(X[2], 14.7, 1.7, 2.7, 4, 5); block(X[1], 0, 0, 1, 14.9, 2, 2.5);
  for (const [i, y, h] of [[0, 9.6, 3.7], [1, 10.2, 3], [2, 10.2, 3]]) shutters(X[i], 0, 0, 1, y, 1.75, h);
  panes(X[0], 5.4, 1.75, 3.3, 4, 5); shutters(X[1], 0, 0, 1, 5.4, 1.85, 3.3);
  p.limb([X[1], 14.9, 0], [X[1], 17.5, 1.5], 0.07, 0.07, PLATE, 5);
  p.limb([25.3, 7.4, 0], [25.3, 7.4, 1], 0.42, 0.42, PLATE, 12); p.limb([24.95, 6.1, 0], [24.95, 6.1, 0.5], 0.17, 0.17, ZINC, 8); p.limb([24.95, 6.15, 0.42], [24.95, 5.6, 0.7], 0.17, 0.17, ZINC, 8);
  painted(f, 'TULL PACKHUS', 20.2, 4.4, 0.5, 0.04);
  f.block(20.5, 0, 0, 1, 2.3, -drop, 3.5, 0.04, PLATE);
  f.window(22.95, 0, 0, 1, 0.05, 1.75, 3.0, { frame: SHUTTER, glass: LIT, door: false, bars: [0, 0], fw: 0.1, depth: 0.4 });
  for (const [x, s] of [[22.02, -1], [23.88, 1]]) { const P = (d, y, o = 0) => [x + s * d * 0.35 + o, y, 0.05 + d]; for (const o of [-0.04, 0.04]) f.quad(SHUTTER, P(0, 0.05, o), P(1.05, 0.05, o), P(1.05, 3, o), P(0, 3, o), [o, 0, 0]); f.quad(SHUTTER, P(1.05, 0.05, -0.04), P(1.05, 0.05, 0.04), P(1.05, 3, 0.04), P(1.05, 3, -0.04), N); }
  p.limb([22.95, 3.75, 0], [22.95, 3.85, 0.45], 0.02, 0.02, IRON, 4); p.cyl(0.05, 0.2, 0.14, 8, IRON, 22.95, 3.76, 0.5);
  for (const [y0, y1, d] of [[TOP - 0.4, TOP - 0.15, 0.1], [TOP - 0.15, TOP, 0.28]]) { f.block(m, 0, 0, 1, C - B, y0, y1, d, RUST); f.block(C, back / 2, 1, 0, -back, y0, y1, d, RUST); }
  f.block(m, 0, 0, 1, C - B, TOP, TOP + 0.08, 0.34, LEAD); f.block(C, back / 2, 1, 0, -back, TOP, TOP + 0.08, 0.34, LEAD);
  for (let i = 0; i < 9; i++) { const z = -1.9 - i * 2.85; f.block(C, z, 1, 0, 1.9, 13.9, 17, 0.05, PLATE); for (let y = 14; y < 16.9; y += 0.22) f.fine.block(C, z, 1, 0, 1.75, y, y + 0.12, 0.12, SHUTTER); if (i % 3 !== 2) shutters(C, z, 1, 0, 9.3, 1.75, 3); }
  // The lean-to of the queue, at the corner.
  const [x0, x1, z0, z1] = [24.6, 30, -4.6, 3.6];
  sheets(f, x0, z1, x1, z1, 0, 1, -drop, 5.2, 3, [0.8, 2.6, 2.6]); sheets(f, x0, 0, x0, z1, -1, 0, -drop, 5.2, 4); sheets(f, x1, z0, x1, z1, 1, 0, -drop, 5.2, 5); sheets(f, C, z0, x1, z0, 0, -1, -drop, 5.2, 6);
  const o = 0.3, Y = (z) => 5.15 + ((z1 - z) * 1.9) / (z1 - z0);
  for (const s of [1, -1]) f.quad(s > 0 ? PLATE : LEAD, [x0 - o, Y(z1 + o) + s * 0.04, z1 + o], [x1 + o, Y(z1 + o) + s * 0.04, z1 + o], [x1 + o, Y(z0 - o) + s * 0.04, z0 - o], [x0 - o, Y(z0 - o) + s * 0.04, z0 - o], [0, s, 0]);
  f.block((x0 + x1) / 2, z1 + o - 0.05, 0, 1, x1 - x0 + 2 * o, Y(z1 + o) - 0.12, Y(z1 + o) + 0.05, 0.07, PLATE);
  for (const [x, s] of [[x0, -1], [x1, 1]]) f.tri(RUST, [x, 5.15, z1], [x, 5.15, z0], [x, Y(z0), z0], [s, 0, 0]); f.quad(RUST, [C, 5.15, z0], [x1, 5.15, z0], [x1, Y(z0), z0], [C, Y(z0), z0], [0, 0, -1]);
  f.window(26.3, z1, 0, 1, 0.05, 1.6, 2.4, { frame: SHUTTER, glass: UNLIT, door: false, bars: [0, 0], fw: 0.1, depth: 0.3, lit: 0 });
  p.limb([26.3, 3.2, z1], [26.3, 3.3, z1 + 0.4], 0.02, 0.02, IRON, 4); p.cyl(0.05, 0.2, 0.14, 8, IRON, 26.3, 3.2, z1 + 0.45);
}

/** The plastered house on the corner, and the plain sides behind the fronts. */
function cornerHouse(p, f, drop) {
  const x0 = -7.4, z1 = 7.85, H = 20.6, body = rect(x0, 0, -0.9, z1), white = { hex: WHITE, bars: [1, 0], rail: 0.7 };
  f.walls(body, -drop, H, STONE); f.band(body, -drop, 0.5, 0.1, STONE_DARK); f.band(body, 4.45, 4.75, 0.16, STONE_DARK); f.band(body, 12.4, 12.7, 0.14, STONE_DARK); f.band(body, 16.9, 17.1, 0.1, STONE_DARK); f.band(body, H - 0.35, H, 0.35, LEAD);
  f.hip(x0, 0, -0.9, z1, H, H + 1.3, LEAD, { over: 0.55 });
  const [, east, south, west] = edges(body);
  for (const e of [east, south, west]) {
    const at = (t) => [e.a[0] + ((e.b[0] - e.a[0]) * t) / e.len, e.a[1] + ((e.b[1] - e.a[1]) * t) / e.len];
    courses(f, ...at(e.len / 2), ...e.n, e.len, 0.5, 4.4, 0.55, STONE_DARK);
    for (let y = 4.8, i = 0; y < H - 0.6; y += 0.62, i++) for (const t of [0.6, e.len - 0.6]) f.fine.block(...at(t), ...e.n, 1.2, y, y + 0.56, 0.035, STONE); // rusticated corners
    const n = e === south ? 2 : 3;
    for (let i = 0; i < n; i++) { // on the park's side only the upper floor has windows
      const t = (e.len * (i + 0.5)) / n + (n === 2 ? (i ? -0.35 : 0.35) : 0), q = at(t); if (n === 3 && q[1] < 1) continue;
      sash(f, ...q, ...e.n, 13.1, 1.25, 2.9, white); f.window(...q, ...e.n, 18.1, 0.55, 0.55, { frame: STONE_DARK, fw: 0.1, bars: [0, 0], lit: 0 });
    }
  }
  // The rest: beige plaster, three rows of plain windows.
  const n0 = -29.3, back = -26.8, north = -2.3 + 3.2;
  const long = [[[n0, back], [n0, north]], [[n0, north], [x0, north]], [[C, back], [n0, back]]];
  for (const [a, b] of long) {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = a[0] === b[0] ? [-1, 0] : [0, a[1] === back ? -1 : 1], N3 = [n[0], 0, n[1]], at = (t) => [a[0] + ((b[0] - a[0]) * t) / l, a[1] + ((b[1] - a[1]) * t) / l], k = Math.round(l / 3.6);
    f.quad(STONE, [a[0], -drop, a[1]], [b[0], -drop, b[1]], [b[0], TOP, b[1]], [a[0], TOP, a[1]], N3);
    for (const [y0, y1, d, hex] of [[-drop, 0.5, 0.1, STONE_DARK], [4.45, 4.7, 0.12, STONE_DARK], [TOP - 0.5, TOP, 0.3, STONE_DARK], [TOP, TOP + 0.08, 0.36, LEAD]]) f.block(...at(l / 2), ...n, l, y0, y1, d, hex);
    for (let i = 0; i < k; i++) for (const y of [1.1, 5.6, 10, 14.2]) if (y > 2 || i % 2) sash(f, ...at((l * (i + 0.5)) / k), ...n, y, 1.2, 2.1, white);
  }
  f.quad(STONE, [n0, TOP, back], [C, TOP, back], [C, TOP, 0], [n0, TOP, 0], UP);
  // Pale metal roof, hipped, with a flat top full of fans.
  const o = 0.3, lip = rect(n0 - o, C + o, back - o, 0.1), top = rect(n0 + 11, C - 11, back + 9, -10);
  f.slope(lip, top, TOP + 0.05, TOP + 3, ZINC); f.quad(ZINC, ...top.map(([x, z]) => [x, TOP + 3, z]), UP);
  for (const [x, z, w, d, h] of [[-8, -20.5, 3, 2.2, 1.6], [-3, -20.5, 3.4, 2.4, 1.3], [4, -21, 9, 2.6, 1], [-6, -13, 1.2, 1.2, 1], [10, -14, 1.4, 1.2, 1.2]]) p.box(w, h + 1, d, LEAD, x, TOP + 2.4 + h / 2, z);
}

function quayside(p, f, drop, ground) {
  // The terrace before the fronts: a low granite edge, an iron railing with flowers, tables, a red parasol.
  const Z = 6.2, y = (x, z) => ground(x, z);
  for (const [a, b] of [[[0.6, Z], [6.4, Z]], [[8.4, Z], [14.4, Z]]]) {
    p.box(b[0] - a[0], 0.5, 0.35, KERB, (a[0] + b[0]) / 2, y(a[0], Z) - 0.05, Z); railing(p, f, [a, b], y(a[0], Z) + 0.18, 0, 0.95);
    for (let x = a[0] + 1; x < b[0]; x += 2.2) trough(p, x, Z - 0.32, y(x, Z) + 0.62, 1.3, Math.round(x * 7));
  }
  for (const [x, z] of [[1.6, 4.6], [4, 4.7], [6, 4.4], [9.8, 4.7], [11.9, 4.2], [13.6, 4.8]]) {
    const g = y(x, z); p.cyl(0.42, 0.42, 0.04, 12, OAK, x, g + 0.74, z); p.limb([x, g, z], [x, g + 0.73, z], 0.03, 0.03, IRON, 5); p.cyl(0.2, 0.22, 0.03, 8, IRON, x, g + 0.02, z);
    for (const s of [-1, 1]) { p.box(0.4, 0.04, 0.4, OAK, x + s * 0.72, g + 0.45, z); p.box(0.04, 0.42, 0.4, OAK, x + s * 0.92, g + 0.72, z); for (const [q, r] of [[0.55, 0.16], [0.9, 0.16], [0.55, -0.16], [0.9, -0.16]]) p.limb([x + s * q, g, z + r], [x + s * q, g + 0.44, z + r], 0.014, 0.014, IRON, 4); }
  }
  const px = 11.9, pz = 4.2, g = y(px, pz), eight = Array.from({ length: 8 }, (_, i) => [px + Math.cos((i * Math.PI) / 4) * 1.75, pz + Math.sin((i * Math.PI) / 4) * 1.75]);
  p.limb([px, g, pz], [px, g + 2.9, pz], 0.03, 0.03, OAK, 6); lid(f, eight, [px, pz], (a, c) => g + 2.9 - Math.hypot(a - px, c - pz) * 0.32, RED_CLOTH); eight.forEach((a, i) => { const b = eight[(i + 1) % 8]; f.tri(RED_CLOTH, [a[0], g + 2.34, a[1]], [b[0], g + 2.34, b[1]], [px, g + 2.88, pz], DOWN); });
  // Along the water: a deck of planks with mooring posts, a rope between them, benches and old lanterns.
  const row = (line, step) => { const pts = []; for (let i = 0; i + 1 < line.length; i++) { const [a, b] = [line[i], line[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(l / step); for (let k = i ? 1 : 0; k <= n; k++) pts.push([a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n]); } return pts; };
  const posts = row([[-7.5, 14.6], [6.9, 14.1]], 2.4).concat(row([[8.6, 10.5], [20.8, 9.2]], 2.4));
  posts.forEach(([x, z], i) => {
    const h = y(x, z) + 0.95 + hash01(i * 3.3) * 0.12; p.cyl(0.13, 0.15, 1.6, 8, TIMBER, x, h - 0.8, z);
    const b = posts[i + 1]; if (!b || Math.abs(b[0] - x) > 2.6 || Math.abs(b[1] - z) > 1) return;
    let q = [x, h - 0.2, z]; for (let k = 1; k <= 5; k++) { const t = k / 5, r = [x + (b[0] - x) * t, h - 0.2 - Math.sin(t * Math.PI) * 0.22, z + (b[1] - z) * t]; p.limb(q, r, 0.022, 0.022, ROPE, 4); q = r; }
  });
  for (let i = 0; i < 38; i++) { const x = 8.9 + i * 0.31; p.box(0.28, 0.05, 2.6, DECK, x, y(x, 8.6) + 0.045, 8.75 - i * 0.034); }
  for (const x of [-4.5, 0, 4, 11, 14.5, 18]) { const z = x < 7 ? 13.2 : 8.4 - (x - 11) * 0.1, q = y(x, z); p.box(1.8, 0.06, 0.42, DECK, x, q + 0.46, z); p.box(1.8, 0.34, 0.05, DECK, x, q + 0.8, z - 0.24); for (const s of [-0.7, 0.7]) for (const [a, b, c, d] of [[0.18, 0, 0.18, 0.44], [-0.2, 0, -0.26, 0.95], [-0.2, 0.42, 0.2, 0.42]]) p.limb([x + s, q + b, z + a], [x + s, q + d, z + c], 0.025, 0.025, IRON, 5); }
  for (const [x, z] of [[-6.4, 13.4], [2, 13.2], [7.4, 9.6], [16.3, 8.2], [21.4, 8.4]]) lantern(p, x, z, y(x, z));
}

function row(p, f, drop, ground) {
  creamHouse(p, f, drop); yellowHouse(p, f, drop); storehouse(p, f, drop); cornerHouse(p, f, drop);
  const front = edges(rect(0, C, -1, 0))[2]; // rainwater pipes where the fronts meet
  for (const x of [B + 0.12, C - 0.15]) f.drain(front, front.a[0] > front.b[0] ? C - x : x, -drop, TOP - 0.45, { out: 0.12, hex: SLATE });
  quayside(p, f, drop, ground);
}

/** The hall on the north side: cream plaster, a hipped roof of green copper, small red awnings and five big shades towards the water. */
function hall(p, f, drop) {
  const X = 15.8, Z = 9.85, H = 15.3, body = rect(-X, X, -Z, Z), [north, east, south, west] = edges(body);
  f.walls(body, -drop, H, CREAM); f.band(body, -drop, 0.6, 0.08, GRANITE); f.band(body, 4.6, 4.95, 0.14, CREAM_TRIM); f.band(body, H - 0.9, H - 0.5, 0.18, CREAM_TRIM); f.band(body, H - 0.5, H, 0.45, CREAM_TRIM);
  f.hip(-X, X, -Z, Z, H, H + 3.6, COPPER, { over: 0.6, end: 9 });
  for (const e of [north, east, south, west]) {
    const n = e.len > 25 ? 7 : 4, at = (t) => [e.a[0] + ((e.b[0] - e.a[0]) * t) / e.len, e.a[1] + ((e.b[1] - e.a[1]) * t) / e.len];
    for (const t of [0.45, e.len - 0.45]) f.block(...at(t), ...e.n, 0.9, 0.6, H - 0.9, 0.07, CREAM_TRIM);
    for (let i = 0; i < n; i++) {
      const q = at((e.len * (i + 0.5)) / n);
      sash(f, ...q, ...e.n, 5.9, 1.4, 2.5); casing(f, ...q, ...e.n, 5.9, 1.4, 2.5, CREAM_TRIM, 'gable');
      sash(f, ...q, ...e.n, 10.5, 1.4, 2.2); casing(f, ...q, ...e.n, 10.5, 1.4, 2.2, CREAM_TRIM, 'flat');
      if (i === (n - 1) / 2 || (n === 4 && i === 1)) f.window(...q, ...e.n, 0.05, 1.7, 3.1, { door: true, glass: DOOR, bar: DOOR, frame: CREAM_TRIM, fw: 0.14, bars: [1, 0], panes: true, lit: 0.8 });
      else if (e === south) sash(f, ...q, ...e.n, 0.75, 2, 2.4, { bars: [2, 0], lit: 1, glass: LIT }); else if (e !== north || i % 2) sash(f, ...q, ...e.n, 1.1, 1.5, 2.1);
      if (e !== south) continue;
      const [x, z] = q; f.quad(RED_CLOTH, [x - 1.25, 4.4, z + 0.05], [x + 1.25, 4.4, z + 0.05], [x + 1.25, 3.6, z + 1.05], [x - 1.25, 3.6, z + 1.05], [0, 1, 1]); f.quad(RED_CLOTH, [x - 1.25, 4.38, z + 0.05], [x + 1.25, 4.38, z + 0.05], [x + 1.25, 3.58, z + 1.05], [x - 1.25, 3.58, z + 1.05], [0, -1, -1]); f.quad(RED_CLOTH, [x - 1.25, 3.35, z + 1.05], [x + 1.25, 3.35, z + 1.05], [x + 1.25, 3.6, z + 1.05], [x - 1.25, 3.6, z + 1.05], N);
    }
  }
  for (const [x, z, w, h] of [[-3.4, -3, 1, 1.4], [-1, -4, 1.4, 1.8], [4, -3, 0.9, 1.3]]) p.box(w, h + 2, 0.9, LEAD, x, H + 2 + h / 2, z);
  for (let i = 0; i < 5; i++) { // cloth stretched over a ridge in the middle
    const x0 = -9.6 + i * 4.35, x1 = x0 + 4.05, m = (x0 + x1) / 2, z0 = Z + 1.25, z1 = Z + 5.2;
    for (const s of [UP, DOWN]) { f.quad(SHADE, [x0, 2.75, z0], [m, 3.2, z0], [m, 3.2, z1], [x0, 2.75, z1], s); f.quad(SHADE, [x1, 2.75, z0], [m, 3.2, z0], [m, 3.2, z1], [x1, 2.75, z1], s); }
    for (const z of [z0, z1]) f.tri(SHADE, [x0, 2.75, z], [x1, 2.75, z], [m, 3.2, z], [0, 0, z === z0 ? -1 : 1]); f.quad(SHADE, [x0, 2.5, z1], [x1, 2.5, z1], [x1, 2.76, z1], [x0, 2.76, z1], N);
    for (const z of [z0 + 0.2, z1 - 0.2]) p.limb([m, 0, z], [m, 3.2, z], 0.045, 0.045, WHITE, 6);
  }
}

/** The boat: dark hull with a white rail, a low deckhouse, two masts with furled sails. y = 0 on the quay, the water WET below it. */
function boat(p, f) {
  const WET = -2.65, L = 8, K = 18, deck = (t) => WET + 1.15 + t * t * 0.55, half = (t) => 2.35 * Math.sqrt(Math.max(0, 1 - Math.abs(t) ** 2.6));
  const S = (i) => -1 + (2 * i) / K, P = (t, s, k, y) => [t * L * (k < 1 ? 0.95 : 1), y, s * half(t) * k];
  for (let i = 0; i < K; i++) {
    const a = S(i), b = S(i + 1);
    for (const s of [-1, 1]) {
      const out = [0, 0.1, s];
      f.quad(HULL, P(a, s, 0.72, WET - 0.5), P(b, s, 0.72, WET - 0.5), P(b, s, 1, deck(b)), P(a, s, 1, deck(a)), out);
      f.quad(WHITE, P(a, s, 1, deck(a)), P(b, s, 1, deck(b)), P(b, s, 1.03, deck(b) + 0.42), P(a, s, 1.03, deck(a) + 0.42), out); f.quad(WHITE, P(a, s, 0.96, deck(a)), P(b, s, 0.96, deck(b)), P(b, s, 0.99, deck(b) + 0.42), P(a, s, 0.99, deck(a) + 0.42), [0, 0, -s]);
      f.quad(OAK, P(a, s, 0.93, deck(a) + 0.42), P(b, s, 0.93, deck(b) + 0.42), P(b, s, 1.08, deck(b) + 0.42), P(a, s, 1.08, deck(a) + 0.42), UP);
      f.quad(DECK, P(a, 0, 1, deck(a)), P(b, 0, 1, deck(b)), P(b, s, 1, deck(b)), P(a, s, 1, deck(a)), UP);
    }
  }
  const D = deck(0); p.box(3, 0.95, 1.9, WHITE, -3, D + 0.47, 0); p.box(3.3, 0.08, 2.2, OAK, -3, D + 0.98, 0); for (const s of [-1, 1]) for (const x of [-4, -3, -2]) f.window(x, s * 0.95, 0, s, D + 0.42, 0.45, 0.32, { frame: OAK, fw: 0.05, bars: [0, 0], depth: 0.04, lit: 0.6 });
  p.box(1.5, 0.35, 1.2, OAK, 3.4, D + 0.2, 0);
  for (const [x, h, r] of [[1.3, 9.5, 0.12], [-5, 7.2, 0.1]]) {
    p.limb([x, D - 0.2, 0], [x, D + h, 0], r, r * 0.45, OAK, 8); p.limb([x - 0.1, D + 1.6, 0], [x - (h > 8 ? 4 : 2.6), D + 1.75, 0], 0.07, 0.06, OAK, 6); p.limb([x - 0.2, D + 1.8, 0], [x - (h > 8 ? 3.8 : 2.4), D + 1.92, 0], 0.17, 0.12, SHADE, 7);
    for (const s of [-1, 1]) for (const d of [-0.7, 0.5]) p.limb([x + d, D + 0.3, s * half((x + d) / L) * 0.98], [x, D + h * 0.86, 0], 0.014, 0.014, IRON, 3);
  }
  p.limb([7, deck(0.9) + 0.3, 0], [10.4, deck(1) + 1.2, 0], 0.09, 0.05, OAK, 6); p.limb([10.3, deck(1) + 1.18, 0], [1.3, D + 8.6, 0], 0.014, 0.014, IRON, 3); p.limb([1.3, D + 9.2, 0], [-5, D + 7, 0], 0.014, 0.014, IRON, 3);
}

export default [
  { name: 'The harbour row in Liseberg', at: [1750, 1360], origin: [1736.5, 1363.2], heading: -79.15, door: [15.7, 2], fine: true, build: row,
    solids: [rect(0.6, 6.4, 6, 6.4), rect(8.4, 14.4, 6, 6.4), rect(24.6, 30, -4.6, 3.6), rect(-7.5, 6.9, 14.1, 14.7), rect(8.6, 20.8, 9.2, 10.6)] },
  { name: 'The hall by the harbour in Liseberg', at: [1704, 1345], origin: [1704.6, 1344.65], heading: 8.2, door: [0, 11], fine: true, build: hall },
  { name: 'The boat in the harbour of Liseberg', at: [1709, 1363], origin: [1709.6, 1362.75], heading: 9, door: [0, -6], build: boat },
];
