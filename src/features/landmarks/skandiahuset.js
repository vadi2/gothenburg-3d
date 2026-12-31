// Skandiahuset, Västra Hamngatan 2 on the corner of Södra Hamngatan, built 1909 to 1911 for an insurance company after drawings by Gustaf Wickman: six floors of stone, smooth and rock-faced
// in turns, a round corner over the door, columns on hanging consoles along the top floor, a balustrade with urns, and behind it a floor clad in copper under a copper roof.
// After docs/reference/skandiahuset.md: one photograph in the national register, the edge of the roof (22.9 m over the street) from the city's base map, the roof from the air photo of 2025.
// Guesses: the height of the copper floor and its ridge, the light court to the east below the roof, the plain walls over the neighbours, the inside of the ground floor.
// Local frame, shared with number 4 next door: z along Västra Hamngatan to the south, -x the street; -z Södra Hamngatan. y = 0 lies 3 m over the sea, at the pavement.
import { paint } from '../../core/landmark-kit.js';
import { onto } from './corner-turrets.js';
import { UP, belt, sheet, skylight, wallTo } from './lilla-torget.js';
import { archivolt, dome } from './sveahuset.js';

export const CORNER = { origin: [-212, 176], heading: 16.2, sea: 3, fine: true };

const STONE = paint('#b3aea4', 'ochre'), ROUGH = paint('#a29c92', 'granite'), DEEP = paint('#979186', 'ochre'), FIELD = paint('#a19b8f', 'ochre'), FOOT = paint('#918c82', 'granite'), PLAIN = paint('#afa99d', 'ochre');
const SASH = paint('#3b302b', 0), OAK = paint('#3e2c22', 'wood'), COPPER = paint('#5f7264', 'copper'), ROOF = paint('#7dab95', 'copper'), DARK = paint('#4c6a5d', 'copper'), DECK = paint('#8c918c', 'roofing');
const CLOTH = paint('#ddd8cc', 0), IRON = paint('#25282a', 0), POT = paint('#34373a', 0), BUSH = paint('#33482f', 0), LAMP = paint('#e9dfc6', 'paneLit');

const W = -1.6, N = 1.5, E = 13.15, S = 22.2, R = 2.4, NORTH = [0, -1], WEST = [-1, 0], H = Math.SQRT1_2, DIAG = [-H, -H];
const TURN = [0, 13, 26, 64, 77, 90].map((g) => { const a = (g * Math.PI) / 180; return [W + R - R * Math.cos(a), N + R - R * Math.sin(a)]; }), MID = [(TURN[2][0] + TURN[3][0]) / 2, (TURN[2][1] + TURN[3][1]) / 2];
const LINE = [[W, S], ...TURN, [E, N]]; // the fronts from the south round the corner to the east
const FLOORS = [[6.15, 2.15], [9.85, 2.05], [13.1, 2.05], [16.35, 2]], TOP = 22.15, RAIL = 22.95, EAVES = 24.75, RIDGE = 27.4;
const nStep = (E - W - R) / 4, wStep = (S - N - R) / 7, northAt = (i) => W + R + nStep * i, westAt = (i) => N + R + wStep * i;
const COURSE = 0.46;

/** A pier of blocks, rock-faced and smooth in turns, between smooth edges. */
function pier(f, x, z, n, w, y0, y1) {
  const g = f.fine, P = (u) => { const q = onto(x, z, n)(u, 0); return [q[0], q[2]]; };
  f.block(x, z, ...n, w, y0, y1, 0.08, STONE);
  for (const s of [-1, 1]) g.block(...P(s * (w / 2 - 0.06)), ...n, 0.12, y0, y1, 0.16, STONE);
  for (let y = y0 + 0.14; y + 0.26 < y1; y += COURSE) f.block(x, z, ...n, w - 0.3, y, y + 0.26, 0.2, ROUGH);
}
const pane = { frame: STONE, bar: SASH, fw: 0.1, out: 0.05, bars: [1, 0], thick: 0.045, depth: 0.32 };
/** A window whose cross-bar sits high, two leaves below it. */
function tall(f, x, z, n, y, w, h, o = {}) {
  f.window(x, z, ...n, y, w, h, { ...pane, lit: 0.4, ...o });
  const q = onto(x, z, n)(0, 0, -0.27); f.block(q[0], q[2], ...n, w, y + h * 0.68, y + h * 0.68 + 0.1, 0.05, SASH);
}

/** The floors over the ground floor in one bay `w` wide round (x, z). */
function bay(p, f, x, z, n, step, w, gable) {
  const at = onto(x, z, n), g = f.fine;
  for (const [i, [y, h]] of FLOORS.entries()) {
    tall(f, x, z, n, y, w, h); f.block(x, z, ...n, w + 0.2, y - 0.14, y, 0.15, DEEP);
    if (i > 1) { f.block(x, z, ...n, w + 0.18, FLOORS[i - 1][0] + FLOORS[i - 1][1] + 0.1, y - 0.14, 0.02, FIELD); p.disc(0.1, DEEP, ...at(0, y - 0.62, 0.02), ...n, 0.07); }
  }
  // The top floor: a round-headed window in a ring of stones.
  const a = w * 0.76, r = a / 2, y = 19.72, h = 1.95, s = y + h - r;
  f.window(x, z, ...n, y, a, h, { ...pane, arch: true, lit: 0.4 }); archivolt(f, x, z, n, s, r + 0.1, 0.17, 0.12, 9, STONE); g.block(x, z, ...n, 0.2, y + h + 0.05, y + h + 0.36, 0.2, DEEP);
  { const b = onto(x, z, n)(0, 0, -0.27); g.block(b[0], b[2], ...n, a, s - 0.06, s + 0.04, 0.05, SASH); }
  // Bars like a fan in its round head: half a ring and two spokes.
  { const q = (c, l) => at(Math.cos(c) * l, s + Math.sin(c) * l, -0.24), o = [n[0], 0, n[1]], half = r * 0.5; for (let i = 0; i < 6; i++) g.quad(SASH, q((i * Math.PI) / 6, half), q(((i + 1) * Math.PI) / 6, half), q(((i + 1) * Math.PI) / 6, half + 0.04), q((i * Math.PI) / 6, half + 0.04), o); for (const c of [0.25, 0.75].map((v) => v * Math.PI)) { const t = 0.025; g.quad(SASH, q(c - t / half, half), q(c + t / half, half), q(c + t / r, r), q(c - t / r, r), o); } }
  for (const k of [-1, 1]) { const q = at(k * (r + 0.19), 0); f.block(q[0], q[2], ...n, 0.18, 19.55, s, 0.11, STONE); }
  if (gable) { const b = 8.55, t = 9.12, k = w / 2 + 0.3; f.block(x, z, ...n, k * 2, b - 0.14, b, 0.3, STONE); f.tri(STONE, at(-k, b, 0.24), at(k, b, 0.24), at(0, t, 0.24), [n[0], 0, n[1]]); for (const q of [-1, 1]) f.quad(DEEP, at(q * k, b, 0), at(q * k, b, 0.3), at(0, t, 0.3), at(0, t, 0), [n[1] * q, 1, -n[0] * q]); }
}
/** What stands on each pier along the top: a console with a hanging drop, a column, the cornice stepping out over it, a pedestal and an urn. */
function order(p, f, x, z, n) {
  const at = onto(x, z, n), q = at(0, 0, 0.3);
  p.limb(at(0, 18.75, 0.2), at(0, 17.9, 0.14), 0.2, 0.1, DEEP, 6); p.ball(0.12, DEEP, ...at(0, 17.8, 0.14));
  f.block(x, z, ...n, 0.62, 18.75, 19.55, 0.56, STONE); f.fine.block(x, z, ...n, 0.34, 18.92, 19.36, 0.61, DEEP); f.block(x, z, ...n, 0.76, 19.36, 19.55, 0.64, STONE);
  p.cyl(0.17, 0.2, 1.85, 8, STONE, q[0], 20.55, q[2]); f.block(x, z, ...n, 0.52, 19.55, 19.7, 0.54, STONE); f.block(x, z, ...n, 0.54, 21.42, 21.62, 0.55, DEEP);
  f.block(x, z, ...n, 0.66, 21.62, 21.95, 0.6, STONE); f.block(x, z, ...n, 0.86, 21.95, TOP, 0.78, STONE);
  { const b = at(0, 0, -0.06); f.block(b[0], b[2], ...n, 0.56, TOP, RAIL + 0.1, 0.52, STONE); f.back(b[0], b[2], ...n, 0.56, TOP, RAIL + 0.1, STONE); } f.block(x, z, ...n, 0.66, RAIL + 0.1, RAIL + 0.18, 0.5, DEEP);
  const c = at(0, 0, 0.2); p.cyl(0.2, 0.1, 0.24, 8, STONE, c[0], RAIL + 0.3, c[2]); p.cyl(0.04, 0.2, 0.16, 8, STONE, c[0], RAIL + 0.5, c[2]); p.ball(0.08, DEEP, c[0], RAIL + 0.62, c[2]);
}
/** A shop window under a flat arch over two bays, with cellar lights below and the café's awning. */
function shop(p, f, x, z, n, w) {
  const at = onto(x, z, n), h = 4.05;
  f.window(x, z, ...n, 0.95, w, h, { frame: STONE, bar: SASH, fw: 0.14, out: 0.1, arch: 1.7, bars: [2, 0], thick: 0.05, lit: 1, depth: 0.45 });
  f.block(x, z, ...n, w + 0.3, 0.83, 0.95, 0.2, STONE);
  for (let i = 0; i < 15; i++) { const a = (Math.PI * (i + 0.5)) / 15, q = at(-Math.cos(a) * (w / 2 + 0.32), 3.3 + Math.sin(a) * 2.02, 0.03); p.ball(0.1, STONE, ...q); }
  for (const u of [-w / 3, 0, w / 3]) { const q = at(u, 0); f.window(q[0], q[2], ...n, 0.3, w * 0.24, 0.34, { frame: DEEP, bar: IRON, fw: 0.05, out: 0.14, bars: [3, 0], thick: 0.02, lit: 0, proud: 0.12, depth: 0 }); }
  dome(f, x, z, n, w + 0.75, 3.2, 2.02, 1.35, CLOTH, 18);
  for (let i = 1; i <= 18; i++) { const c = (i / 18) * Math.PI, c1 = ((i - 1) / 18) * Math.PI, P = (a, y) => at(-Math.cos(a) * (w / 2 + 0.375), y, Math.sin(a) * 1.35 + 0.16); for (const s of [1, -1]) f.quad(CLOTH, P(c1, 2.98), P(c, 2.98), P(c, 3.2), P(c1, 3.2), at(-Math.cos(c) * s, 0, Math.sin(c) * s).map((v, k) => v - at(0, 0, 0)[k])); }
}
/** The rounded corner: courses right round, curved windows on four floors, the café's door below and a carved shield on top. */
function corner(p, f, drop) {
  const [x, z] = MID, n = DIAG, at = onto(x, z, n), g = f.fine, sides = [TURN.slice(0, 3), TURN.slice(3)];
  const free = (a, b) => a > 5.98 && FLOORS.every(([y, h]) => b < y - 0.1 || a > y + h + 0.1);
  for (let y = 1.1; y < 18.5; y += COURSE) { if (y > 5.3 && y < 6) continue; if (y > 9 && y < 9.5) continue; const o = 0.12; if (free(y, y + 0.26)) belt(f, TURN, y, y + 0.26, o, ROUGH); else for (const s of sides) belt(f, s, y, y + 0.26, o, ROUGH); }
  for (const [y, h] of FLOORS) { tall(f, x, z, n, y, 1.3, h, { lit: 0.5 }); belt(f, TURN.slice(1, 5), y - 0.16, y, 0.2, DEEP); belt(f, TURN.slice(2, 4), y + h + 0.1, y + h + 0.22, 0.18, DEEP); }
  f.door(x, z, ...n, 3.25, 1.25, { frame: STONE, fw: 0.14, out: 0.16, glass: OAK, panes: true, fan: true, arch: 0.35, bars: [1, 1], depth: 0.6 });
  f.block(x, z, ...n, 0.95, 3.5, 4.35, 0.32, STONE); p.disc(0.3, DEEP, ...at(0, 3.95, 0.3), ...n, 0.08); f.block(x, z, ...n, 1.45, 4.35, 4.75, 0.28, ROUGH); belt(f, TURN.slice(1, 5), 4.75, 4.95, 0.42, STONE); belt(f, TURN.slice(1, 5), 4.95, 5.55, 0.1, FIELD);
  // The shield under a crown of leaves, in a sunk panel.
  f.block(x, z, ...n, 1.42, 19.65, 21.45, 0.05, FIELD); g.block(x, z, ...n, 1.16, 19.8, 20.75, 0.1, STONE); g.block(x, z, ...n, 1.3, 20.8, 20.92, 0.13, DEEP); p.disc(0.34, DEEP, ...at(0, 20.27, 0.1), ...n, 0.06); g.block(x, z, ...n, 0.86, 20.92, 21.1, 0.1, STONE); p.disc(0.16, STONE, ...at(0, 21.2, 0.05), ...n, 0.08);
  // Two small conifers in pots beside the door.
  for (const s of [-1, 1]) { const q = at(s * 1.25, 0, 0.62), y = p.ground(q[0], q[2]); p.cyl(0.26, 0.2, 0.5, 8, POT, q[0], y + 0.25, q[2]); p.cyl(0.02, 0.24, 1.05, 8, BUSH, q[0], y + 1.02, q[2]); }
  void drop;
}

function skandia(p, f, drop) {
  for (let i = 0; i + 1 < LINE.length; i++) { const a = LINE[i], b = LINE[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]); wallTo(f, STONE, a, b, -drop, TOP, [(b[1] - a[1]) / l, -(b[0] - a[0]) / l]); }
  // Foot, broken at the two doors.
  const last = westAt(6.5), gap = (pts, y0, y1, out, hex) => belt(f, pts, y0, y1, out, hex);
  gap([[W, last - 0.75], ...TURN.slice(0, 3)], -drop, 0.83, 0.12, FOOT); gap([[W, S], [W, last + 0.75]], -drop, 0.83, 0.12, FOOT); gap([...TURN.slice(3), [E, N]], -drop, 0.83, 0.12, FOOT);
  // Ground floor: two arches to the north, three to the west, then the door of the stairs.
  for (const i of [1, 3]) shop(p, f, northAt(i), N, NORTH, nStep * 2 - 1.15); for (const i of [1, 3, 5]) shop(p, f, W, westAt(i), WEST, wStep * 2 - 1.1);
  for (const i of [2, 3.86]) pier(f, northAt(i), N, NORTH, i === 2 ? 0.96 : 0.62, 0.83, 3.6); for (const i of [2, 4]) pier(f, W, westAt(i), WEST, 0.92, 0.83, 3.6); pier(f, W, westAt(6.03), WEST, 0.62, 0.83, 4.4);
  f.door(W, last, ...WEST, 3.4, 1.3, { frame: STONE, fw: 0.12, out: 0.12, glass: OAK, panes: true, fan: true, bars: [1, 1], depth: 0.5 });
  for (const s of [-1, 1]) { const q = [W - 0.3, last + s * 0.93]; p.cyl(0.13, 0.15, 2.5, 8, STONE, q[0], 2.2, q[1]); f.block(W, q[1], ...WEST, 0.42, -drop, 0.95, 0.5, FOOT); f.block(W, q[1], ...WEST, 0.4, 3.45, 3.65, 0.48, DEEP); } f.block(W, last, ...WEST, 2.4, 3.65, 3.95, 0.55, STONE); f.block(W, last, ...WEST, 2.6, 3.95, 4.08, 0.66, STONE);
  // Upper floors.
  for (let i = 0; i < 4; i++) bay(p, f, northAt(i + 0.5), N, NORTH, nStep, 1.78); for (let i = 0; i < 7; i++) bay(p, f, W, westAt(i + 0.5), WEST, wStep, 1.36, i === 6);
  for (const [y0, y1] of [[5.98, 9.15], [9.5, 18.6]]) {
    for (let i = 1; i < 4; i++) pier(f, northAt(i), N, NORTH, nStep - 2.02, y0, y1); for (let i = 1; i < 7; i++) pier(f, W, westAt(i), WEST, wStep - 1.6, y0, y1);
    pier(f, E - (nStep - 2.02) / 4 - 0.05, N, NORTH, (nStep - 2.02) / 2 + 0.1, y0, y1); pier(f, W, S - 0.29, WEST, 0.56, y0, y1); pier(f, northAt(0) + 0.27, N, NORTH, 0.5, y0, y1); pier(f, W, westAt(0) + 0.25, WEST, 0.46, y0, y1);
  }
  for (let i = 0; i < 5; i++) order(p, f, i === 4 ? E - 0.42 : northAt(i) + (i ? 0 : 0.27), N, NORTH); for (let i = 0; i < 8; i++) order(p, f, W, i === 7 ? S - 0.42 : westAt(i) + (i ? 0 : 0.25), WEST);
  belt(f, LINE, 5.62, 5.78, 0.16, STONE); belt(f, LINE, 5.78, 5.98, 0.28, STONE); belt(f, LINE, 9.15, 9.3, 0.16, STONE); belt(f, LINE, 9.3, 9.5, 0.3, DEEP);
  belt(f, LINE, 18.72, 18.92, 0.3, STONE); belt(f, LINE, 19.36, 19.55, 0.26, STONE); belt(f, LINE, 21.62, 21.95, 0.14, STONE); belt(f, LINE, 21.95, TOP, 0.46, STONE);
  corner(p, f, drop);
  // The balustrade between the pedestals.
  const off = (x, z, n) => [x + n[0] * 0.12, z + n[1] * 0.12], rail = (a, b) => f.balustrade(a, b, TOP, STONE, RAIL - TOP, 0.34);
  for (let i = 0; i < 4; i++) rail(off(northAt(i) + (i ? 0.3 : 0.57), N, NORTH), off(i === 3 ? E - 0.72 : northAt(i + 1) - 0.3, N, NORTH)); for (let i = 0; i < 7; i++) rail(off(W, westAt(i) + (i ? 0.3 : 0.55), WEST), off(W, i === 6 ? S - 0.72 : westAt(i + 1) - 0.3, WEST));
  for (const [a, b] of [[TURN[0], TURN[2]], [TURN[2], TURN[3]], [TURN[3], TURN[5]]]) rail(a, b);
  crown(p, f);
}

/** The copper floor behind the balustrade, its roof, and the light court cut into the eastern slope. */
function crown(p, f) {
  const x0 = -0.35, z0 = 2.75, z1 = S - 0.15, m = 6.4, cx = 8.6, c0 = 8.7, c1 = 15.2, floor = 13, o = 0.32, k = (RIDGE - EAVES) / (E - m), r = 4.9;
  // Terrace.
  for (let i = 0; i + 1 < LINE.length; i++) f.tri(DECK, [x0, TOP, z0], [LINE[i][0], TOP, LINE[i][1]], [LINE[i + 1][0], TOP, LINE[i + 1][1]], UP); f.tri(DECK, [x0, TOP, z0], [x0, TOP, S], [W, TOP, S], UP); f.tri(DECK, [x0, TOP, z0], [E, TOP, N], [E, TOP, z0], UP);
  // Walls of copper to the streets, plain ones over the neighbours and in the court.
  wallTo(f, COPPER, [x0, S], [x0, z0], TOP, EAVES, WEST); wallTo(f, COPPER, [x0, z0], [E, z0], TOP, EAVES, NORTH);
  for (const [a, b] of [[z0, c0], [c1, S]]) wallTo(f, PLAIN, [E, a], [E, b], 9, EAVES, [1, 0]); wallTo(f, PLAIN, [E, N], [E, z0], 9, TOP, [1, 0]); wallTo(f, PLAIN, [E, c0], [E, c1], 9, floor, [1, 0]);
  wallTo(f, PLAIN, [W, S], [x0, S], 12, TOP, [0, 1]); wallTo(f, PLAIN, [x0, S], [E, S], 12, EAVES, [0, 1]);
  wallTo(f, PLAIN, [cx, c0], [cx, c1], floor, EAVES + (E - cx) * k, [1, 0]); for (const [z, n] of [[c0, 1], [c1, -1]]) sheet(f, PLAIN, [[cx, floor, z], [E, floor, z], [E, EAVES, z], [cx, EAVES + (E - cx) * k, z]], [0, 0, n]);
  f.quad(DECK, [cx, floor, c0], [E, floor, c0], [E, floor, c1], [cx, floor, c1], UP);
  for (const y of [13.6, 16.8, 19.9, 22.7]) for (const z of [c0 + 1.5, (c0 + c1) / 2, c1 - 1.5]) f.window(cx, z, 1, 0, y, 1.1, 1.7, { frame: STONE, bar: SASH, fw: 0.06, out: 0.03, bars: [1, 0], lit: 0.35 });
  for (let i = 0; i < 4; i++) f.window(x0 + ((E - x0) * (i + 0.5)) / 4, z0, ...NORTH, TOP + 0.75, 2, 1.35, { frame: DARK, bar: SASH, fw: 0.08, out: 0.04, bars: [1, 0], lit: 0.4 }); for (let i = 0; i < 7; i++) f.window(x0, z0 + ((z1 - z0) * (i + 0.5)) / 7, ...WEST, TOP + 0.75, 1.75, 1.35, { frame: DARK, bar: SASH, fw: 0.08, out: 0.04, bars: [1, 0], lit: 0.4 });
  // Eaves of dark copper and the hipped roof.
  const lip = [[x0, S], [x0, z0], [E, z0]]; belt(f, lip, EAVES - 0.32, EAVES - 0.12, 0.12, DARK); belt(f, lip, EAVES - 0.12, EAVES, o, DARK);
  const a = [x0 - o, EAVES, z0 - o], b = [E, EAVES, z0 - o], c = [E, EAVES, S], d = [x0 - o, EAVES, S], n = [m, RIDGE, z0 + r], s = [m, RIDGE, S - r];
  f.tri(ROOF, a, b, n, [0, 1, -0.6]); f.quad(ROOF, d, a, n, s, [-0.4, 1, 0]); f.tri(ROOF, c, d, s, [0, 1, 0.6]);
  const e = (x, z) => [x, EAVES + (E - x) * k, z]; sheet(f, ROOF, [n, b, e(E, c0), e(m, c0)], [0.4, 1, 0]); sheet(f, ROOF, [e(m, c0), e(cx, c0), e(cx, c1), e(m, c1)], [0.4, 1, 0]); sheet(f, ROOF, [e(m, c1), e(E, c1), c, s], [0.4, 1, 0]);
  f.quad(DARK, [W + 1.25, EAVES, S], [E, EAVES, S], [E, EAVES - 0.1, S], [W + 1.25, EAVES - 0.1, S], [0, 0, 1]);
  p.limb(n, s, 0.07, 0.07, DARK, 5); for (const q of [a, d, b, c]) p.limb(q, q === a || q === b ? n : s, 0.05, 0.05, DARK, 4);
  for (const [z, x] of [[7.4, 2.6], [12, 3.4]]) skylight(f, x, EAVES + ((x - x0 + o) * (RIDGE - EAVES)) / (m - x0 + o), z, [1, 0], (RIDGE - EAVES) / (m - x0 + o), 0.7, 0.8, DARK);
  p.box(5.6, 1.6, 4.6, ROOF, 10, EAVES + 0.6, S - 3.6); // a raised flat piece in the south-east
}

export default [{ name: 'Skandiahuset', at: [-204, 187], ...CORNER, solids: [[...LINE, [E, S]]], door: [MID[0] - 0.4, MID[1] - 0.4], build: skandia }];
