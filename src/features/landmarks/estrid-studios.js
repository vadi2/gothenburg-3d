// The studio houses of Valand's art school on Syster Estrids gata, 1956: two rows built into the foot of the rock below Guldheden's water tower.
// After a photo of the northern row from the street in the city museum's book on the modern city, and the text beside it. Towards the street a
// closed floor of brown-pink render, then a band of studio windows between red sheet, and a second row of windows where the roof jumps up;
// towards the rock terraced homes of two floors with timber fronts and small gardens. Heights are measured in the photo.
// Guesses: the timber fronts and decks (only described), the step in the southern row, which follows the street down, and the ends in the south-east.
import { paint } from '../../core/landmark-kit.js';
import { hash01 } from '../../core/geo.js';
import { LIT, edges, wall } from './facade.js';
import { body, leaves } from './planters.js';

const PINK = paint('#8b7a73', 'trim'), GREY = paint('#787b7e', 'trim'), SHEET = paint('#7b5855', 0), RIB = paint('#8b6662', 0), MULLION = paint('#6b4846', 0), DARK = paint('#4a5053', 0), FELT = paint('#4b4f51', 'roofing');
const GARAGE = paint('#79858a', 0), GROOVE = paint('#59646a', 0), WHITE = paint('#d9d8d2', 0), BOARDS = paint('#6b463c', 'wood'), DECK = paint('#857c6f', 'wood'), VENT = paint('#4a4f52', 0), SOIL = paint('#4a3d31', 0), KERB = paint('#8f8d87', 'granite'), ASPHALT = paint('#8a8885', 'step');
const LEAVES = [['#6d7850', '#86915f'], ['#77604f', '#8e6f5c'], ['#626f4a', '#7d8a58']].map((l) => l.map((c) => paint(c, 0)));

const D = 18.3, STEP = -5.6, BACK = 2.6; // depth of the house, where the roof jumps up, depth of the decks
const box = (x0, x1, z0, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];

// Origin in the south-east corner towards the street; +x along the street to the north-west, y = 0 in front of the garage.
export default [
  { name: 'Studio houses, north', at: [246, 2981], origin: [262.2, 2990.3], heading: 120.1, door: [33.5, -7.5], fine: true, solids: [box(0, 32, -D - BACK, -D)],
    build(p, f, drop) { row(p, f, -drop - 0.5, 0, 32, 2.8, 6); bed(p, f, 1, 30.8, 1); drive(p, f, 32, 3); } },
  { name: 'Studio houses, south', at: [273, 3028], origin: [293.9, 3046], heading: 120.14, door: [53.9, -7.5], fine: true, solids: [box(0, 52.4, -D - BACK, -D)],
    build(p, f, drop) { row(p, f, -drop - 0.5, 26.2, 52.4, 2.6, 5); row(p, f, -drop - 0.5, 0, 26.2, 1.3, 5, true); bed(p, f, 28, 51.2, 50); drive(p, f, 52.4, 3); } },
];

/** One row between x0 and x1; `y` = the floor above the garages, `glass` = studios with large windows at the ground towards the street. */
function row(p, f, foot, x0, x1, y, homes, glass = false) {
  const ring = box(x0, x1, -D, 0), [back, , front] = edges(ring), len = x1 - x0, unit = len / homes;
  const EAVE = y + 3.5, LOW = y + 3.9, PEAK = y + 6.9, REAR = y + 5.55;
  const over = (x, z) => (z > STEP ? EAVE + ((LOW - EAVE) * z) / STEP : PEAK + ((REAR - PEAK) * (z - STEP)) / (-D - STEP));
  const ribs = (y0, y1) => { for (let x = x0 + 0.15; x < x1; x += 0.3) f.fine.quad(RIB, [x - 0.03, y0, 0.05], [x + 0.03, y0, 0.05], [x + 0.03, y1, 0.05], [x - 0.03, y1, 0.05], [0, 0, 1]); };

  // ---- towards the street
  wall(f, front, foot, y, PINK); wall(f, front, y, EAVE, SHEET);
  f.block((x0 + x1) / 2, 0, 0, 1, len, y, y + 1.05, 0.04, SHEET); ribs(y + 0.02, y + 1.03); ribs(y + 3.12, EAVE);
  const pane = { frame: MULLION, bar: MULLION, fw: 0.05, out: 0.06, depth: 0.14, thick: 0.04, lit: 0.45 };
  for (let i = 0; i < homes; i++) {
    const s = x0 + i * unit, k = unit / 5.2, w = 3.1 * k, n = 0.85 * k;
    f.window(s + 0.12 + w / 2, 0, 0, 1, y + 1.12, w, 1.93, { ...pane, bars: [3, 0] });
    f.window(s + 0.24 + w + n / 2, 0, 0, 1, y + 1.12, n, 1.93, { ...pane, bars: [0, i % 2 ? 1 : 0] });
    if (hash01(i * 7 + x1) > 0.35) f.window(s + 0.36 + w + n * 1.5, 0, 0, 1, y + 1.12, n, 1.93, { ...pane, bars: [0, i % 2 ? 0 : 1] });
    // The second row of windows, in the jump of the roof, lights the back of the studio.
    f.window(s + unit / 2, STEP, 0, 1, LOW + 0.3, unit - 0.3, 1.95, { ...pane, bars: [5, 0] });
    if (glass) f.window(s + unit / 2, 0, 0, 1, y - 2.95, unit - 1, 2.6, { ...pane, bars: [3, 1], lit: 0.6 });
  }
  wall(f, { a: [x0, STEP], b: [x1, STEP], n: [0, 1], len }, LOW - 0.3, PEAK, DARK);
  for (const t of [0.2, len - 0.2]) f.drain(front, t, Math.max(foot, p.ground(front.a[0] + (front.b[0] > front.a[0] ? t : -t), 0.3)), EAVE, { hex: DARK, out: 0.05 });

  // ---- the ends: grey render over the pink, framed in dark sheet where the roof jumps
  for (const [x, s] of [[x0, -1], [x1, 1]]) {
    const part = (z0, z1, a, b, hex, out = 0) => f.quad(hex, [x + s * out, a(z0), z0], [x + s * out, a(z1), z1], [x + s * out, b(z1), z1], [x + s * out, b(z0), z0], [s, 0, 0]), at = (h) => () => h;
    part(0, -D, at(foot), at(y), PINK);
    part(0, STEP, at(y), (z) => EAVE + ((LOW - EAVE) * z) / STEP, GREY); part(STEP, -D, at(y), (z) => over(x, z - 1e-6), GREY);
    const rear = (d) => (z) => PEAK + ((REAR - PEAK) * (z - STEP)) / (-D - STEP) - d, low = (d) => (z) => EAVE + ((LOW - EAVE) * z) / STEP - d;
    part(0, STEP, low(0.28), low(0), DARK, 0.05); part(STEP, -D, rear(0.28), rear(0), DARK, 0.05); part(STEP, STEP - 0.45, at(LOW - 0.28), rear(0), DARK, 0.05);
    if (s < 0 && glass === false && homes === 5) continue; // the lower half of the southern row stands here
    for (const [z, v] of [[-10.9, 4.0], [-13.7, 3.35], [-11.8, 1.85]]) f.window(x, z, s, 0, y + v, 0.45, 0.65, { frame: WHITE, fw: 0.07, out: 0.04, bars: [0, 0], depth: 0.15, lit: 0.3 });
    if (s < 0) continue;
    // Garage, a door beside it, a white panel with two windows above, and a grille.
    const g = (z) => Math.max(-0.3, p.ground(x + 0.4, z)), top = y - 0.42;
    f.block(x, -9.1, 1, 0, 2.95, foot, top + 0.06, 0.03, DARK); f.block(x, -9.1, 1, 0, 2.8, g(-9.1) - 0.3, top, 0.06, GARAGE);
    for (let i = 1; i < 6; i++) f.block(x, -9.1 + (i - 3) * 0.467, 1, 0, i === 3 ? 0.05 : 0.025, g(-9.1) - 0.3, top, 0.066, GROOVE);
    f.block(x, -6.9, 1, 0, 1.1, foot, g(-6.9) + 2.12, 0.03, DARK); f.block(x, -6.9, 1, 0, 0.95, g(-6.9) - 0.2, g(-6.9) + 2.05, 0.06, GARAGE); f.block(x, -6.57, 1, 0, 0.05, g(-6.9) + 0.95, g(-6.9) + 1.1, 0.13, WHITE);
    f.block(x, -9.6, 1, 0, 2.2, y + 0.02, y + 2.4, 0.05, WHITE);
    for (const o of [-0.52, 0.52]) f.window(x, -9.6 + o, 1, 0, y + 1.15, 0.86, 1.1, { frame: WHITE, fw: 0.05, out: 0.08, bars: [0, 0], depth: 0.04, proud: 0.05, lit: 0.5 });
    f.block(x, -1.8, 1, 0, 1.2, y - 1.05, y - 0.15, 0.04, DARK); for (let v = 0; v < 7; v++) f.block(x, -1.8, 1, 0, 1.1, y - 1 + v * 0.12, y - 0.94 + v * 0.12, 0.08, VENT);
    f.block(x, -7.8, 1, 0, 0.16, y + 0.12, y + 0.34, 0.2, DARK); // lamp
  }

  // ---- roofs with a thin dark edge
  const slope = (za, ya, zb, yb) => {
    const T = 0.2, a = x0 - 0.12, b = x1 + 0.12, P = (x, z, h) => [x, h, z];
    f.quad(FELT, P(a, za, ya + T), P(b, za, ya + T), P(b, zb, yb + T), P(a, zb, yb + T), [0, 1, 0]); f.quad(DARK, P(a, za, ya), P(b, za, ya), P(b, zb, yb), P(a, zb, yb), [0, -1, 0]);
    for (const [z, h, s] of [[za, ya, 1], [zb, yb, -1]]) f.quad(DARK, P(a, z, h - 0.08), P(b, z, h - 0.08), P(b, z, h + T), P(a, z, h + T), [0, 0, s]);
    for (const [x, s] of [[a, -1], [b, 1]]) f.quad(DARK, P(x, za, ya), P(x, zb, yb), P(x, zb, yb + T), P(x, za, ya + T), [s, 0, 0]);
  };
  slope(0.22, EAVE, STEP, LOW); slope(STEP + 0.25, PEAK, -D - 0.3, REAR);
  for (let i = 0; i < homes; i += 2) { const x = x0 + (i + 0.8) * unit, z = -12, h = over(x, z); p.block(x - 0.45, x + 0.45, h, h + 1, z - 0.35, z + 0.35, DARK); }

  // ---- towards the rock: a home every few metres, mirrored in pairs, each with a deck and steps down to its garden
  wall(f, back, foot, y, PINK); wall(f, back, y, REAR, BOARDS);
  const Z = -D, far = Z - BACK, clear = { frame: WHITE, fw: 0.08, out: 0.05, depth: 0.1, lit: 0.4 };
  p.block(x0, x1, y - 0.16, y - 0.02, far, Z, DECK);
  for (let i = 0; i <= homes; i++) {
    const x = Math.min(x1 - 0.05, Math.max(x0 + 0.05, x0 + i * unit));
    p.block(x - 0.05, x + 0.05, y - 0.02, y + 1.8, far, Z, BOARDS); p.block(x - 0.07, x + 0.07, foot, y - 0.16, far, far + 0.14, DECK); // screen and post
    if (i === homes) break;
    const m = x0 + (i + 0.5) * unit, s = i % 2 ? 1 : -1, door = m + s * (unit / 2 - 0.95);
    f.window(door, Z, 0, -1, y + 0.03, 0.85, 2.08, { ...clear, bars: [0, 0] }); f.window(m - s * 0.65, Z, 0, -1, y + 0.8, 2.1, 1.3, { ...clear, bars: [1, 0] });
    for (const o of [-1.25, 1.25]) f.window(m + o, Z, 0, -1, y + 3.35, 1.3, 1.2, { ...clear, bars: [1, 0] });
    p.steps(door, far, 0, -1, 1, y - 0.02, 0.31);
    const [a, b] = s > 0 ? [m - unit / 2, door - 0.55] : [door + 0.55, m + unit / 2];
    for (const h of [0.2, 0.5, 0.8]) p.block(a, b, y + h, y + h + 0.16, far, far + 0.05, DECK);
    p.block((a + b) / 2 - 0.05, (a + b) / 2 + 0.05, y - 0.1, y + 0.96, far + 0.05, far + 0.13, DECK);
  }
}

/** Shrubs in a bed with a kerb, along the closed wall towards the street. */
function bed(p, f, x0, x1, seed) {
  const W = 2, N = Math.ceil((x1 - x0) / 3), y = (x, z) => p.ground(x, z) + 0.27, P = (x, z, up = 0) => [x, y(x, z) + up, z];
  for (let i = 0; i < N; i++) {
    const a = x0 + ((x1 - x0) * i) / N, b = x0 + ((x1 - x0) * (i + 1)) / N;
    f.quad(SOIL, P(a, 0), P(b, 0), P(b, W), P(a, W), [0, 1, 0]);
    f.quad(KERB, P(a, W, 0.05), P(b, W, 0.05), P(b, W + 0.12, 0.05), P(a, W + 0.12, 0.05), [0, 1, 0]); f.quad(KERB, P(a, W + 0.12, -0.3), P(b, W + 0.12, -0.3), P(b, W + 0.12, 0.05), P(a, W + 0.12, 0.05), [0, 0, 1]);
  }
  for (const [x, s] of [[x0, -1], [x1, 1]]) f.quad(KERB, P(x, 0, -0.3), P(x, W + 0.12, -0.3), P(x, W + 0.12, 0.05), P(x, 0, 0.05), [s, 0, 0]);
  p.bare([x0, 0], [x1, 0], [x1, W + 0.1], [x0, W + 0.1]);
  for (let i = 0, n = Math.round((x1 - x0) * 1.1); i < n; i++) {
    const r = (k) => hash01(seed + i * 13.7 + k * 91.3), big = r(1) > 0.6, tall = big ? 1.3 + r(2) * 0.7 : 0.5 + r(2) * 0.35, w = big ? 0.6 + r(3) * 0.25 : 0.45 + r(3) * 0.2;
    const x = x0 + 0.7 + ((x1 - x0 - 1.4) * (i + 0.6 * r(4))) / n, z = big ? 0.85 : 1.3 + 0.2 * r(5), o = P(x, z, -0.05), hexes = LEAVES[big ? (i % 3 ? 0 : 2) : Math.floor(r(6) * 3)];
    const at = big ? (h) => w * (0.5 + 0.9 * h) * Math.sqrt(Math.max(0, 1 - h ** 2.2)) : (h) => w * Math.sqrt(Math.max(0, 1 - h * h));
    body(f, o, tall, at, big ? [0.1, 0.45, 0.75, 0.95] : [0, 0.5, 0.9], hexes[0]); leaves(f, big ? 480 : 220, o, tall, at, big ? 0.17 : 0.12, hexes, seed + i * 17);
  }
}

/** Asphalt from the garage along the end of the house down to the street, laid on the slope. */
function drive(p, f, x, z1) {
  const z0 = -11.2, X = [x, x + 1.9, x + 3.8], N = 9, P = (a, z, up = 0.07) => [a, p.ground(a, z) + up, z], at = (i) => z0 + ((z1 - z0) * i) / N;
  for (let i = 0; i < N; i++) {
    const a = at(i), b = at(i + 1);
    for (let k = 0; k < 2; k++) f.quad(ASPHALT, P(X[k], a), P(X[k + 1], a), P(X[k + 1], b), P(X[k], b), [0, 1, 0]);
    f.quad(KERB, P(X[2], a, 0.1), P(X[2] + 0.12, a, 0.1), P(X[2] + 0.12, b, 0.1), P(X[2], b, 0.1), [0, 1, 0]); f.quad(KERB, P(X[2] + 0.12, a, -0.2), P(X[2] + 0.12, b, -0.2), P(X[2] + 0.12, b, 0.1), P(X[2] + 0.12, a, 0.1), [1, 0, 0]);
  }
  f.quad(KERB, P(X[0], z0, -0.2), P(X[2] + 0.12, z0, -0.2), P(X[2] + 0.12, z0, 0.1), P(X[0], z0, 0.1), [0, 0, -1]);
  p.bare([x, z0], [X[2] + 0.1, z0], [X[2] + 0.1, z1], [x, z1]);
}
