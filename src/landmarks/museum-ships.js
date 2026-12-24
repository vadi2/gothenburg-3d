// The ships and floating decks of the museum at Packhuskajen, after the museum's own photo from straight above and some from the quay
// (docs/reference/torget-library-kuggen.md). Places, lengths and headings are the map's; what stands where on a deck is read off the photo
// from above, heights off the others: guesses to about a metre. Local frame as in ship-parts.js: u to the bow, v to port, y up from the water.
import { DROP } from '../core/low-water.js';
import { DECK, DECK_A, DECK_B, GANGWAYS, HALF, TABLES } from '../bridges/museum-decks.js';
import { BLACK, BUFF, CREAM, STEEL, WOOD, ensign, funnel, gangway, hatch, house, lettering, lifeboat, mast, ports, rails, tyres } from './ship-parts.js';

const NAVY = '#9ca6ab', PALE = '#b4bcbf', DECKING = '#66737a', IRON = '#4b5053', RADAR = '#3c4245'; // the destroyer
const OLIVE = '#5a5040', EARTH = '#84714f', SOOT = '#403b34', CAMO = [OLIVE, EARTH, SOOT, OLIVE];
const SUBGREY = '#5d6a70', SUBDECK = '#6f7b80', GREEN = '#2c5a45', TAR = '#4d4a47', HULK = '#3d4041', RAIL = '#c9cdcc', HUT = '#8e2f2a', TARP = '#d6dbdc';
const SHIPSIDE = '#b9c0c1', TUGGREEN = '#17704a', RUST = '#a3552c', BLUEBAND = '#2f5f9c', RINGS = '#d8dcdc', LIGHTRED = '#b02a26', TIMBER = '#6b4a32';
export const MUSEUM_PAINT = [NAVY, PALE, DECKING, IRON, RADAR, OLIVE, EARTH, SOOT, SUBGREY, SUBDECK, GREEN, HULK, RAIL, HUT, SHIPSIDE, TUGGREEN, RUST, BLUEBAND, LIGHTRED];
const BULB = { hex: '#fff1cf', g: 0.02, lit: 3 };

const chance = (i) => { const x = Math.sin(i * 12.9898 + 4.1) * 43758.5453; return x - Math.floor(x); };
const round = (u, v, r, n = 12, k = 1) => Array.from({ length: n }, (_, i) => { const a = ((i + 0.5) / n) * 2 * Math.PI; return [u + Math.cos(a) * r * k, v + Math.sin(a) * r]; });
/** Rounded gun house on a ring, `long` metres of barrel towards dir (1: bow). */
function gun(s, u, v, y, r, h, dir, long, twin, k, bore = 0.1) {
  const at = (f, g) => round(u - dir * r * (1 - f) * 0.5, v, r * f, 14, g);
  s.beam([u, v, y - 0.1], [u, v, y + 0.35], r * 1.02, r * 1.02, IRON, 16, true);
  s.loft([[at(0.98, 1.12), y + 0.35], [at(1, 1.12), y + h * 0.55], [at(0.88, 1.12), y + h * 0.86], [at(0.62, 1.1), y + h]], k, k);
  for (const w of twin ? [-0.32, 0.32] : [0]) {
    const a = [u + dir * r * 0.8, v + w * r, y + h * 0.6], b = [u + dir * (r + long), v + w * r, y + h * 0.6 + long * 0.13], m = a.map((x, i) => x + (b[i] - x) * 0.4);
    s.beam(a, m, bore * 1.7, bore * 1.5, IRON, 9, true); s.beam(m, b, bore, bore * 0.8, IRON, 8, true);
  }
}
/** Line of small bulbs that hangs from a to b. */
function lights(s, a, b, sag, step = 2.4) {
  const n = Math.max(3, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / step)), P = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t - 4 * sag * t * (1 - t)];
  for (let i = 0; i < n; i++) { s.rope(P(i / n), P((i + 1) / n)); if (i) { const p = P(i / n); s.beam([p[0], p[1], p[2] - 0.16], p, 0.075, 0.05, BULB, 5); } }
}

/** HMS Småland, destroyer of 1956: missiles and a twin gun on the high foredeck, tall bridge with a ball on its roof, one stout mast, two slim funnels. */
export const DESTROYER = { deck: 3, bow: 2.3, stern: 0.1, hull: NAVY, boot: BLACK, floor: DECKING, transom: 0.78, fine: 1.75, raised: [0.03, 1.9] };
export function destroyer(m) {
  const { s, L, B, deck, side, rail } = m, y = deck(L * 0.3), low = deck(-L * 0.2), at = (t) => t * L;
  // Rocket launchers and the forward gun.
  for (const t of [0.83, 0.755]) {
    const u = at(t), d = deck(u); s.beam([u, 0, d - 0.1], [u, 0, d + 1.3], 0.9, 0.7, NAVY, 10, true);
    for (const v of [-0.62, 0.62]) { s.beam([u - 1.7, v, d + 1.2], [u + 2.1, v, d + 2.8], 0.5, 0.5, NAVY, 10, true); s.beam([u + 2.1, v, d + 2.8], [u + 2.4, v, d + 2.93], 0.4, 0.2, EARTH, 8, true); }
  }
  gun(s, at(0.6), 0, deck(at(0.6)), 2.7, 2.9, 1, 5.4, true, PALE, 0.15);
  s.prism([[at(0.4), -3], [at(0.49), -2.6], [at(0.505), 0], [at(0.49), 2.6], [at(0.4), 3]], y - 0.4, y + 2.5, NAVY, DECKING);
  gun(s, at(0.45), 0, y + 2.5, 2.2, 2.4, 1, 3.6, true, PALE, 0.09);
  // The bridge, a tower in three steps; a row of small ports under its flat roof.
  const block = (t0, t1, w, y0, y1, nose = 0.8, k = NAVY, top = DECKING) => { const p = [[at(t0), -w], [at(t1) - nose, -w], [at(t1), -w * 0.6], [at(t1), w * 0.6], [at(t1) - nose, w], [at(t0), w]]; s.prism(p, y0, y1, k, top); return p; };
  block(0.05, 0.41, B * 0.8, y - 0.5, y + 2.5); const mid = block(0.12, 0.375, B * 0.62, y + 2.5, y + 5.1);
  const tower = block(0.16, 0.352, B * 0.56, y + 5.1, y + 8.6, 1); block(0.155, 0.36, B * 0.6, y + 8.6, y + 8.8, 1); const wall = block(0.17, 0.355, B * 0.57, y + 8.8, y + 9.9, 1);
  s.windows(tower, y + 7.7, y + 8.1, m.glass, { step: 0.95, gap: 0.55, out: 0.04 }); s.windows(mid, y + 3.6, y + 4, m.glass, { step: 3, gap: 2.5, out: 0.04 });
  s.box(at(0.18), at(0.34), -B * 0.5, B * 0.5, y + 9.86, y + 9.92, SOOT); void wall;
  s.beam([at(0.255), 0, y + 9.8], [at(0.255), 0, y + 11.6], 1, 0.8, NAVY, 12, true); ball(s, at(0.255), 0, y + 12.8, 1.5, PALE);
  // Mast: a stout tube with a dark crown of aerials.
  const M = at(0.175), top = y + 17.4; s.beam([M, 0, y + 5], [M, 0, top], 0.75, 0.6, NAVY, 12, true); s.beam([M - 1.6, 0, y + 5], [M - 0.2, 0, top - 4], 0.3, 0.25, NAVY, 8, true);
  s.beam([M, 0, top], [M, 0, top + 0.5], 1.7, 2, RADAR, 10); for (const [h, w] of [[1.2, 3.4], [2.6, 2.4], [-1.6, 2.6]]) s.beam([M, -w, top + h], [M, w, top + h], 0.09, 0.09, RADAR, 5);
  grille(s, M - 0.4, top + 1.9, 2.6, 1.1, RADAR); s.beam([M, 0, top + 0.3], [M, 0, top + 6.4], 0.13, 0.05, RADAR, 6); for (const [a, b] of [[1.3, 1.3], [-1.3, 0.9]]) s.beam([M + a, 0, top + 0.4], [M + a, 0, top + 1.9 + b], 0.06, 0.04, RADAR, 4);
  // Two funnels with ribs round them.
  for (const [t, y0, h, r] of [[0.075, y + 2.4, 7.2, 1.35], [-0.215, low + 2, 8.6, 1.05]]) {
    const u = at(t); s.beam([u, 0, y0 - 0.3], [u - 0.5, 0, y0 + h], r, r * 0.94, NAVY, 14, true); s.beam([u - 0.5, 0, y0 + h - 0.05], [u - 0.5, 0, y0 + h + 0.06], r * 0.8, r * 0.8, SOOT, 12);
    for (let i = 1; i < 6; i++) { const q = u - 0.5 * (i / 6); s.beam([q, 0, y0 + (h * i) / 6], [q, 0, y0 + (h * i) / 6 + 0.12], r * 1.05, r * 1.05, PALE, 14, true); }
  }
  // Amidships: torpedo tubes under blue covers, deckhouses, a second set of tubes.
  s.box(at(-0.3), at(-0.13), -2.6, 2.6, low - 0.3, low + 2.1, NAVY, DECKING);
  for (const [t, k] of [[-0.075, BLUEBAND], [-0.36, NAVY]]) { const u = at(t); s.beam([u, 0, low - 0.1], [u, 0, low + 0.7], 1.6, 1.4, NAVY, 12, true); for (const v of [-1.3, -0.65, 0, 0.65, 1.3]) { s.beam([u - 3.9, v, low + 1.05], [u + 3.9, v, low + 1.05], 0.3, 0.3, NAVY, 8, true); s.beam([u - 1.2, v, low + 1.07], [u + 1.2, v, low + 1.07], 0.33, 0.33, k, 8, true); } }
  // Light guns in tubs along the sides.
  for (const [t, v, h, d] of [[0.3, -4.7, y + 2.5, 1], [0.3, 4.7, y + 2.5, 1], [-0.215, -4.3, low, 1], [-0.215, 4.3, low, 1], [-0.545, -2.2, low + 2.4, -1], [-0.545, 2.2, low + 2.4, -1]]) {
    if (h > low) s.beam([at(t), v, h - 2.4], [at(t), v, h], 1.6, 2, NAVY, 12, true);
    s.beam([at(t), v, h - 0.05], [at(t), v, h + 0.9], 2.05, 2.05, NAVY, 16, true); gun(s, at(t), v, h + 0.1, 1.3, 1.9, d, 2, false, PALE, 0.06);
  }
  // Aft: the tower with the big search radar, gun, a white awning over the quarterdeck.
  s.box(at(-0.6), at(-0.42), -3, 3, low - 0.3, low + 2.4, NAVY, DECKING); s.beam([at(-0.455), 0, low + 2.3], [at(-0.455), 0, low + 7.2], 1.5, 1.1, NAVY, 10, true);
  s.beam([at(-0.455), 0, low + 7.2], [at(-0.455), 0, low + 8.6], 0.4, 0.3, IRON, 8, true); grille(s, at(-0.455), low + 10.4, 5, 3.2, IRON);
  gun(s, at(-0.685), 0, low, 2.7, 2.9, -1, 5.4, true, PALE, 0.15);
  s.box(at(-0.945), at(-0.83), -3, 3, low + 2.3, low + 2.42, TARP); for (const u of [-0.94, -0.835]) for (const v of [-2.9, 2.9]) s.beam([at(u), v, low - 0.1], [at(u), v, low + 2.35], 0.04, 0.04, RAIL, 4);
  lifeboat(s, at(0.0), -B * 0.7, low + 0.9, 7.6); lifeboat(s, at(-0.02), B * 0.7, low + 0.9, 6);
  for (const d of [-1, 1]) lettering(m, 'J19', at(0.47), d, 3, 2.2, '#eef0ef', 0.085);
  for (const d of [-1, 1]) s.beam([at(0.9), d * (side(at(0.9), 4.6) + 0.1), 5.2], [at(0.885), d * (side(at(0.885), 3.9) + 0.12), 3.9], 0.16, 0.3, IRON, 6); // anchors
  rails(m, at(-0.985), at(0.015), RAIL, 2.8); rails(m, at(0.1), at(0.955), RAIL, 2.8); ports(m, at(-0.8), at(0.0), 4.4, 1.7, 0.17); ports(m, at(0.08), at(0.75), 4.4, 2.6, 0.17); ensign(s, at(-0.985), rail(at(-1)));
  lights(s, [at(0.985), 0, rail(at(0.98)) + 0.8], [M, 0, top - 0.6], 1.6); lights(s, [M, 0, top - 0.6], [at(-0.455), 0, low + 8.4], 1.6); lights(s, [at(-0.455), 0, low + 8.4], [at(-0.985), 0, low + 2.4], 0.9);
}
function ball(s, u, v, y, r, k) {
  const N = 12, R = 7, rows = Array.from({ length: R + 1 }, (_, i) => { const a = -Math.PI / 2 + (Math.PI * i) / R; return Array.from({ length: N + 1 }, (_, j) => { const b = (j / N) * 2 * Math.PI; return [u + r * Math.cos(a) * Math.cos(b), v + r * Math.cos(a) * Math.sin(b), y + r * Math.sin(a)]; }); });
  s.grid(rows, () => k, true);
}
/** Radar aerial: a tilted curved grille `w` wide and `h` high round (u, 0, y). */
function grille(s, u, y, w, h, k) {
  const P = (i, j) => { const a = i / 6 - 0.5, b = j / 4 - 0.5; return [u - 0.9 * a * a * 2 + b * h * 0.3, a * w, y + b * h]; };
  for (let j = 0; j <= 4; j++) for (let i = 0; i < 6; i++) s.beam(P(i, j), P(i + 1, j), 0.05, 0.05, k, 4);
  for (let i = 0; i <= 6; i++) s.beam(P(i, 0), P(i, 4), 0.05, 0.05, k, 4);
  s.beam([u + 0.7, 0, y - h * 0.5], P(3, 2), 0.07, 0.07, k, 4);
}

/** Patches of three colours, different on the two sides. */
const camouflage = (seed) => (r, c, d) => CAMO[Math.floor(chance(Math.floor((c + r * 1.5) / 3) * 7 + (r > 2 ? 3 : 0) + (d > 0 ? 40 : 0) + seed) * 4)];
/** HMS Hugin, patrol boat of the Norwegian type: round bubble of a gun, a wheelhouse, a tripod with radar. */
export const PATROL = { deck: 1.9, bow: 1.5, stern: 0, hull: OLIVE, boot: BLACK, floor: '#5c6d70', transom: 0.85, fine: 1.9, coat: camouflage(3) };
export function patrolBoat(m) {
  const { s, L, deck, rail } = m, y = deck(0), h = y + 2;
  gun(s, L * 0.44, 0, deck(L * 0.44), 1.75, 2.3, 1, 3, false, SOOT, 0.09);
  const hump = (u0, u1, w, y0, y1, k) => s.loft([[[[u0, -w], [u1 - 1, -w], [u1, -w * 0.5], [u1, w * 0.5], [u1 - 1, w], [u0, w]], y0], [[[u0, -w], [u1 - 1.1, -w], [u1 - 0.15, -w * 0.5], [u1 - 0.15, w * 0.5], [u1 - 1.1, w], [u0, w]], y0 + (y1 - y0) * 0.7], [[[u0 + 0.3, -w * 0.8], [u1 - 1.5, -w * 0.8], [u1 - 0.8, -w * 0.4], [u1 - 0.8, w * 0.4], [u1 - 1.5, w * 0.8], [u0 + 0.3, w * 0.8]], y1]], k, k);
  hump(-L * 0.4, L * 0.02, 2.2, y - 0.3, h, OLIVE); hump(-L * 0.12, L * 0.3, 2.3, y - 0.3, h + 0.1, EARTH);
  house(m, L * 0.02, L * 0.22, 1.7, h, 1.7, OLIVE, SOOT, { step: 0.8, sill: 0.5, nose: 0.5, over: 0.1 });
  const u = -L * 0.06, t = h + 5.6; for (const [a, v] of [[1.2, 0], [-1, -1], [-1, 1]]) s.beam([u + a, v, h - 0.1], [u, 0, t - 1.2], 0.1, 0.08, SOOT, 5);
  for (const [f, w] of [[0.35, 0.7], [0.65, 0.4]]) s.beam([u, -w, h + 4.4 * f], [u, w, h + 4.4 * f], 0.06, 0.06, SOOT, 4);
  s.beam([u, 0, t - 1.3], [u, 0, t], 0.75, 0.7, SOOT, 10); s.beam([u, 0, t], [u, 0, t + 2.6], 0.07, 0.03, SOOT, 5); s.beam([u - 1, 0, t - 1.6], [u + 1, 0, t - 1.6], 0.1, 0.1, SOOT, 4);
  ball(s, L * 0.09, 0, h + 2.3, 0.7, EARTH);
  for (const d of [-1, 1]) for (const q of [-0.6, -0.8]) s.beam([L * q - 1.5, d * 1.4, y + 0.7], [L * q + 1.5, d * 2, y + 1.3], 0.42, 0.42, q < -0.7 ? OLIVE : SOOT, 8, true);
  for (const d of [-1, 1]) lettering(m, 'P151', L * 0.52, d, 1.05, 0.95, '#cdb98f');
  rails(m, -L * 0.97, L * 0.95, EARTH); ensign(s, -L + 0.4, rail(-L));
}
/** Kalmarsund, minelayer: the same paint, high square houses aft of the middle, a crane on the quarterdeck. */
export const TENDER = { deck: 2.2, bow: 1.7, stern: 0.2, hull: OLIVE, boot: BLACK, floor: '#4f5c5c', transom: 0.75, bulwark: 0.6, coat: camouflage(11) };
export function navalTender(m) {
  const { s, L, B, deck, rail } = m, y = deck(0);
  const a = house(m, -L * 0.42, L * 0.3, B * 0.66, y, 2.3, OLIVE, SOOT, { step: 3.6, nose: 0.9 }), b = house(m, -L * 0.3, L * 0.24, B * 0.58, a, 2.2, EARTH, SOOT, { step: 2.8, nose: 0.9 }), c = house(m, L * 0.0, L * 0.22, B * 0.62, b, 2, OLIVE, SOOT, { step: 0.95, sill: 0.42, nose: 0.9 });
  s.box(-L * 0.34, -L * 0.28, -1, 1, a, b + 1.7, OLIVE, SOOT); const u = L * 0.02, t = c + 6;
  for (const [p, v] of [[0.8, 0], [-0.8, -0.8], [-0.8, 0.8]]) s.beam([u + p, v, c - 0.1], [u, 0, t], 0.09, 0.07, SOOT, 5);
  for (const [f, w] of [[0.4, 1.4], [0.62, 1.9], [0.85, 1.2]]) s.beam([u, -w, c + 6 * f], [u, w, c + 6 * f], 0.06, 0.06, SOOT, 4); s.beam([u, 0, t - 0.2], [u, 0, t + 2.2], 0.06, 0.03, SOOT, 5);
  s.beam([-L * 0.55, 1, y], [-L * 0.55, 1, y + 2.4], 0.28, 0.24, EARTH, 8, true); s.beam([-L * 0.55, 1, y + 2.3], [-L * 0.72, 0.6, y + 3.6], 0.2, 0.15, EARTH, 6); s.beam([-L * 0.72, 0.6, y + 3.6], [-L * 0.8, 0.4, y + 1], 0.13, 0.1, EARTH, 6);
  for (const d of [-1, 1]) lettering(m, '13', L * 0.68, d, 2, 1, '#d9dad6');
  rails(m, -L * 0.96, -L * 0.45, EARTH, 2); ports(m, -L * 0.3, L * 0.5, 3, 1.35); ensign(s, -L + 0.6, rail(-L));
}

/** Nordkaparen, submarine: grey, a flat walk on top, a sail with periscopes and two white hatches for the visitors. */
export function submarine({ s, L, B }) {
  const r = (t) => B * Math.sqrt(Math.max(0, 1 - Math.abs(t) ** (t > 0 ? 3.4 : 2.1))), top = (t) => 1.55 * Math.sqrt(Math.max(0, 1 - Math.abs(t) ** (t > 0 ? 6 : 3)));
  const T = Array.from({ length: 25 }, (_, i) => Math.sin(((i / 12 - 1) * Math.PI) / 2)), N = 10, w = B * 0.3;
  s.grid(Array.from({ length: N + 1 }, (_, j) => { const a = -0.35 + ((Math.PI + 0.7) * j) / N; return T.map((t) => [t * L, -Math.cos(a) * r(t), Math.sin(a) * top(t) - 0.05]); }), (j) => (j === 0 || j === N - 1 ? '#3a3230' : SUBGREY), true);
  for (let i = 0; i < 12; i++) { const a = -L * 0.72 + i * L * 0.125; s.box(a, a + L * 0.125, -w, w, 0.9, 1.68, SUBGREY, SUBDECK); }
  const fin = (g, h = 0) => [[-4.2 - g + h, 0], [-1.6 + h, -0.9 - g], [2.6 + h, -0.9 - g], [4 + g + h, -0.35], [4 + g + h, 0.35], [2.6 + h, 0.9 + g], [-1.6 + h, 0.9 + g]].map(([a, b]) => [a - L * 0.02, b]);
  s.loft([[fin(0.25), 1.4], [fin(0.05), 3], [fin(-0.05), 4.9]], SUBGREY, SUBDECK);
  for (const [u, h, q] of [[0.4, 8, 0.12], [-0.7, 7.4, 0.15], [-1.9, 6.4, 0.2]]) s.beam([-L * 0.02 + u, 0, 4.7], [-L * 0.02 + u, 0, h], q, q * 0.8, STEEL, 7, true);
  for (const u of [L * 0.27, -L * 0.62]) s.box(u - 1.5, u + 1.5, -0.95, 0.95, 1.6, 3.5, TARP, '#e8ecec');
  for (const d of [-1, 1]) { for (let u = -L * 0.68; u < L * 0.76; u += L * 0.06) s.beam([u, d * w, 1.6], [u, d * w, 2.6], 0.025, 0.025, RAIL, 3); s.rope([-L * 0.68, d * w, 2.55], [L * 0.75, d * w, 2.55]); s.rope([-L * 0.68, d * w, 2.1], [L * 0.75, d * w, 2.1]); }
  ensign(s, -L * 0.72, 1.7);
}

/** Sölve, monitor of 1875: hardly any freeboard, pale grey, a long low coaming and what is left of the tower. */
export const MONITOR = { deck: 0.85, bow: 0.2, stern: 0.15, hull: SHIPSIDE, boot: IRON, floor: '#a8b0b1', transom: 0.35, fine: 2.6 };
export function monitor(m) {
  const { s, L, B, deck } = m, y = deck(0);
  s.box(-L * 0.45, L * 0.18, -B * 0.42, B * 0.42, y - 0.1, y + 0.55, SHIPSIDE, '#c4cacb'); s.beam([L * 0.38, 0, y - 0.2], [L * 0.38, 0, y + 0.7], 2.3, 2.3, SHIPSIDE, 20, true); s.beam([L * 0.38, 0, y + 0.7], [L * 0.38, 0, y + 0.76], 2.1, 2.1, IRON, 20);
  for (const [u, v] of [[-0.3, 0.6], [-0.05, -0.5], [0.1, 0.4]]) s.box(L * u - 0.6, L * u + 0.6, v - 0.45, v + 0.45, y + 0.5, y + 1.05, STEEL, IRON);
  for (const u of [-0.55, 0.24]) { s.beam([L * u, 0, y], [L * u, 0, y + 1.3], 0.22, 0.2, SHIPSIDE, 8, true); s.beam([L * u, 0, y + 1.25], [L * u + 0.45, 0, y + 1.5], 0.24, 0.32, SHIPSIDE, 8, true); }
  rails(m, -L * 0.93, L * 0.93, RAIL, 2.4); ensign(s, -L + 1, y);
}

/** Dan Broström, harbour ferry: white saloon with a row of square windows on a black hull, green sun deck, wheelhouse on top. The bow lies to the quay. */
export function ferry({ s, L, B, glass, e, n, angle }) {
  if (Math.cos(angle) < 0) s.at(e, n, angle + Math.PI); // u to the quay
  const ring = (g, u0 = -L * 0.86, u1 = L * 0.88) => [[u0, -B * 0.62 + g], [u0 + 1.6, -B * 0.86 + g], [u1 - 4.5, -B * 0.86 + g], [u1 - 1.2, -B * 0.55 + g], [u1 - g, -B * 0.2], [u1 - g, B * 0.2], [u1 - 1.2, B * 0.55 - g], [u1 - 4.5, B * 0.86 - g], [u0 + 1.6, B * 0.86 - g], [u0, B * 0.62 - g]];
  const hullRing = ring(0), sal = ring(0.06, -L * 0.6, L * 0.8), y = 1.25, top = 3.55;
  s.prism(hullRing, -1, 0.15, '#5a2c28', BLACK); s.prism(hullRing, 0.15, y, BLACK, GREEN); s.prism(sal, y, top, CREAM, GREEN);
  s.windows(sal, y + 1.05, y + 1.75, glass, { step: 2.1, gap: 1.3, out: 0.04 }); s.skin(ring(-0.02, -L * 0.6 - 0.02, L * 0.8 + 0.02), () => y + 1.98, ring(-0.02, -L * 0.6 - 0.02, L * 0.8 + 0.02), () => top + 0.02, BLUEBAND);
  s.railing(ring(0.15, -L * 0.6, L * 0.8), top, 1.05, RAIL, 1.9);
  // Wheelhouse, with a second one on its roof.
  const p = [[-L * 0.34, -1.9], [L * 0.2, -1.9], [L * 0.26, -1], [L * 0.26, 1], [L * 0.2, 1.9], [-L * 0.34, 1.9]]; s.prism(p, top, top + 2.3, CREAM, '#dfe2e0'); s.windows(p, top + 1.05, top + 1.8, glass, { step: 1.5, gap: 0.7, out: 0.04 });
  const q = [[-L * 0.05, -1.5], [L * 0.16, -1.5], [L * 0.2, -0.8], [L * 0.2, 0.8], [L * 0.16, 1.5], [-L * 0.05, 1.5]]; s.prism(q, top + 2.3, top + 4.3, CREAM, '#dfe2e0'); s.windows(q, top + 3.2, top + 3.95, glass, { step: 0.95, gap: 0.3, out: 0.04 });
  s.railing([[-L * 0.34, -1.85], [-L * 0.06, -1.85], [-L * 0.06, 1.85], [-L * 0.34, 1.85]], top + 2.3, 1, RAIL, 1.8); s.beam([-L * 0.02, 0, top + 4.2], [-L * 0.03, 0, top + 9], 0.09, 0.04, CREAM, 6, true); s.beam([-L * 0.027, -1.1, top + 7.2], [-L * 0.027, 1.1, top + 7.2], 0.04, 0.04, CREAM, 4);
  for (const v of [-2.6, 2.6]) for (const u of [-0.45, 0.42]) s.box(L * u - 1, L * u + 1, v - 0.25, v + 0.25, top, top + 0.45, TIMBER);
  // Landing at the outer end, under a white roof on posts: the gangways meet here.
  const o = ring(0.1, -L * 0.86, -L * 0.56).filter((_, i) => i < 2 || i > 7), pl = [...o.slice(0, 2), [-L * 0.6, -B * 0.84], [-L * 0.6, B * 0.84], ...o.slice(2)]; s.prism(pl, y, LANDING, CREAM, DECKING); s.prism(pl, LANDING + 2.35, LANDING + 2.5, CREAM, TARP);
  for (const [a, b] of [pl[0], pl[1], pl.at(-1), pl.at(-2)]) s.beam([a + 0.1, b * 0.97, LANDING], [a + 0.1, b * 0.97, LANDING + 2.4], 0.05, 0.05, RAIL, 5);
}
const LANDING = 2.3;

/** Fladen, lightship: white house, the lantern on a red foot that widens upwards. */
export const LIGHTSHIP = { deck: 2.6, bow: 1.5, stern: 0.8, hull: LIGHTRED, boot: BLACK, floor: '#8f7f69', transom: 0.35, bulwark: 0.8 };
export function lightship(m) {
  const { s, L, B, deck, rail } = m, y = deck(0), a = house(m, -L * 0.42, L * 0.34, B * 0.5, y, 2.1, CREAM, '#8f7f69', { frame: WOOD }), u = L * 0.1, t = a + 4.6;
  s.beam([u, 0, a - 0.2], [u, 0, a + 1.4], 0.75, 0.62, LIGHTRED, 14, true); s.beam([u, 0, a + 1.4], [u, 0, a + 3.2], 0.62, 1.35, LIGHTRED, 14, true); s.beam([u, 0, a + 3.2], [u, 0, t], 1.35, 1.35, LIGHTRED, 14, true); s.beam([u, 0, t - 0.1], [u, 0, t], 1.85, 1.85, LIGHTRED, 14);
  s.beam([u, 0, t], [u, 0, t + 1.9], 1.15, 1.15, m.glass, 12); for (let i = 0; i < 12; i++) { const c = (i / 12) * 2 * Math.PI, p = [u + 1.17 * Math.cos(c), 1.17 * Math.sin(c)]; s.beam([...p, t], [...p, t + 1.9], 0.03, 0.03, LIGHTRED, 4); }
  s.beam([u, 0, t + 1.9], [u, 0, t + 2.7], 1.35, 0.3, LIGHTRED, 12, true); s.beam([u, 0, t + 2.7], [u, 0, t + 3.2], 0.28, 0.24, LIGHTRED, 8, true); s.railing(round(u, 0, 1.75, 10), t, 0.9, RAIL, 2);
  const f = mast(s, L * 0.6, y, 15, CREAM), k = mast(s, -L * 0.6, y, 13, CREAM); for (const [q, w] of [[f, 1.6], [k, 1.3]]) s.beam([q[0], -w, q[2] - 3], [q[0], w, q[2] - 3], 0.05, 0.05, CREAM, 4);
  s.quad([-L * 0.75, -B * 0.62, a + 0.5], [-L * 0.3, -B * 0.72, a + 0.4], [-L * 0.3, B * 0.72, a + 0.4], [-L * 0.75, B * 0.62, a + 0.5], '#d9d2bf', true); // awning
  for (const d of [-1, 1]) { lifeboat(s, -L * 0.05, d * B * 0.8, a + 0.4, 5); lettering(m, 'FLADEN', 0, d, 1.15, 1.35, '#efe9dd', 0.1); }
  s.rope(f, k); s.rope(f, [L * 0.95, 0, rail(L * 0.95)]); s.rope(k, [-L * 0.95, 0, rail(-L * 0.95)]); ensign(s, -L + 0.4, rail(-L));
}

/** Flodsprutan II, fire boat: low and dark green, a flat house with a round hump, red water cannons. */
export const FIREBOAT = { deck: 1.5, bow: 0.9, stern: 0.3, hull: '#2a3d35', boot: BLACK, floor: GREEN, transom: 0.5, bulwark: 0.45 };
export function fireBoat(m) {
  const { s, L, B, deck, rail } = m, y = deck(0);
  const a = house(m, -L * 0.42, L * 0.3, B * 0.55, y, 1.5, '#2a3d35', GREEN, { frame: CREAM, step: 1.7 }); s.beam([-L * 0.05, 0, a], [-L * 0.05, 0, a + 0.7], 1.35, 1.2, GREEN, 14, true);
  for (const [u, h] of [[L * 0.42, y], [-L * 0.36, a], [L * 0.22, a]]) for (const v of [-0.55, 0.55]) { s.beam([u, v, h - 0.1], [u, v, h + 0.9], 0.2, 0.17, LIGHTRED, 8, true); s.beam([u, v, h + 0.85], [u + 1.2, v * 1.2, h + 1.45], 0.12, 0.07, BUFF, 7, true); }
  hatch(s, L * 0.5, L * 0.62, 0.6, deck(L * 0.55), GREEN); ensign(s, -L + 0.4, rail(-L));
}

/** Herkules, harbour tug: green, a round wheelhouse of varnished wood on a red-brown house, blue and yellow bands on the funnel. */
export const TUG = { deck: 1.5, bow: 1.5, stern: 0.5, hull: TUGGREEN, boot: '#6e2f28', floor: PLANKS(), transom: 0.5, bulwark: 0.6 };
function PLANKS() { return '#8a7458'; }
export function herkules(m) {
  const { s, L, B, deck, rail } = m, y = deck(0), a = house(m, -L * 0.35, L * 0.34, B * 0.55, y, 1.9, '#7a3226', '#d5d2c6', { step: 1.6, frame: CREAM });
  const w = round(L * 0.24, 0, B * 0.5, 14); s.prism(w, a, a + 0.95, '#8c4a26', CREAM); s.prism(round(L * 0.24, 0, B * 0.44, 14), a + 0.9, a + 2.1, '#8c4a26', CREAM); s.windows(round(L * 0.24, 0, B * 0.44, 14), a + 1.05, a + 1.9, m.glass, { step: 0.9, gap: 0.12, out: 0.03 }); s.prism(round(L * 0.24, 0, B * 0.5, 14), a + 2.1, a + 2.22, CREAM, CREAM);
  funnel(s, -L * 0.1, a, 3.2, 0.72, BUFF, BLUEBAND); const k = mast(s, L * 0.06, a, a + 6.5, BUFF, 0.09); s.rope(k, [L * 0.95, 0, rail(L * 0.95)]); s.rope(k, [-L * 0.95, 0, rail(-L * 0.95)]);
  s.quad([-L * 0.85, -B * 0.55, a + 0.4], [-L * 0.3, -B * 0.7, a + 0.3], [-L * 0.3, B * 0.7, a + 0.3], [-L * 0.85, B * 0.55, a + 0.4], TARP, true); for (const v of [-1, 1]) for (const [u, q] of [[-0.84, 0.53], [-0.5, 0.62]]) s.beam([L * u, v * B * q, y], [L * u, v * B * q, a + 0.4], 0.035, 0.035, RAIL, 4);
  tyres(m, [-0.5, -0.2, 0.15, 0.45].map((u) => u * L), 1.1); ensign(s, -L + 0.3, rail(-L));
}
/** The floating workshop: black hull with tyres, rust-brown wheelhouse forward, tall black funnel, a mast that leans. */
export const WORKSHOP = { deck: 1.1, bow: 1.5, stern: 0.7, hull: '#1e2224', boot: '#5a2c28', floor: '#4f5a4c', transom: 0.6, bulwark: 0.35 };
export function workshopBoat(m) {
  const { s, L, B, deck, rail } = m, y = deck(0), a = y + 0.95;
  s.box(-L * 0.62, L * 0.16, -B * 0.5, B * 0.5, y - 0.2, a, RUST, '#5d6b58'); for (const u of [-0.45, -0.25, -0.05]) s.box(L * u - 0.45, L * u + 0.45, -0.5, 0.5, a, a + 0.14, '#7a2f24');
  house(m, L * 0.16, L * 0.5, B * 0.5, y, 2.5, RUST, '#d5d2c6', { step: 0.85, sill: 0.55, nose: 0.35, over: 0.1 });
  s.beam([L * 0.06, 0, y], [L * 0.05, 0, y + 4.1], 0.42, 0.4, '#1e2224', 12, true); s.beam([L * 0.05, 0, y + 4.05], [L * 0.05, 0, y + 4.3], 0.52, 0.5, '#1e2224', 12, true); s.beam([-L * 0.08, 0, a], [-L * 0.08, 0, a + 1.1], 0.5, 0.5, TARP, 10, true);
  const k = mast(s, L * 0.4, y + 2.5, y + 6.6, '#7a3226', 0.08); s.rope(k, [L * 0.95, 0, rail(L * 0.95)]); s.rope(k, [-L * 0.9, 0, rail(-L * 0.9)]);
  rails(m, -L * 0.93, L * 0.1, '#3a3f3f', 1.6); tyres(m, [-0.7, -0.35, 0.2, 0.5].map((u) => u * L), 0.85); s.beam([L * 0.78, -0.5, deck(L * 0.78) + 0.4], [L * 0.78, 0.5, deck(L * 0.78) + 0.4], 0.35, 0.35, '#1e2224', 10, true);
}

/** The two floating decks with what stands on them, and every gangway of the museum. Coordinates are metres east and north. Returns the outlines a bike bumps into. */
export function museumDecks(s) {
  const y = DECK + DROP, solids = [], ccw = (r) => r, W = (p) => [p[0], p[1], p[2] + DROP];
  s.at(0, 0, 0);
  const ends = GANGWAYS.map(([, b]) => b).concat([[-383.4, 266.6], [-398.3, 242], [-404.5, 236], [-419.4, 209.6], [-417, 204.5], [-404.4, 223.7]]);
  for (const ring of [DECK_A, DECK_B]) {
    const cx = ring.reduce((a, p) => a + p[0], 0) / ring.length, cy = ring.reduce((a, p) => a + p[1], 0) / ring.length, inn = (p, d) => { const l = Math.hypot(p[0] - cx, p[1] - cy); return [p[0] - ((p[0] - cx) / l) * d, p[1] - ((p[1] - cy) / l) * d]; };
    const area = ring.reduce((a, p, i) => { const q = ring[(i + 1) % ring.length]; return a + p[0] * q[1] - q[0] * p[1]; }, 0), r = area > 0 ? ring : [...ring].reverse();
    s.skin(r, () => -0.8, r, () => 0.35, HULK); s.skin(r, () => 0.35, r, () => y - 0.16, '#6a655d'); s.skin(r.map((p) => inn(p, -0.08)), () => y - 0.2, r.map((p) => inn(p, -0.08)), () => y, TIMBER); s.cap(r.map((p) => inn(p, -0.08)), y, TAR);
    // Planks across: a dark line every so often, by the long side.
    for (let i = 0; i < r.length; i++) {
      const a = r[i], b = r[(i + 1) % r.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / 1.8)), P = (t) => inn([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], 0.12);
      for (let j = 0; j < n; j++) {
        const p = P(j / n), q = P((j + 1) / n), mid = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; s.beam([...p, y], [...p, y + 1.05], 0.03, 0.03, RAIL, 4);
        if (ends.some((g) => Math.hypot(g[0] - mid[0], g[1] - mid[1]) < 1.5)) continue;
        for (const h of [0.35, 0.7, 1.05]) s.beam([...p, y + h], [...q, y + h], 0.022, 0.022, RAIL, 4);
      }
      if (l > 20) for (let u = 3; u < l; u += 6.5) { const o = [(b[1] - a[1]) / l * 0.22, -(b[0] - a[0]) / l * 0.22], p = P(u / l), t = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; for (let k = 0; k < 9; k++) { const c = (k / 9) * 2 * Math.PI, d = ((k + 1.1) / 9) * 2 * Math.PI, T = (w) => [p[0] + o[0] * 1.6 + t[0] * 0.36 * Math.cos(w), p[1] + o[1] * 1.6 + t[1] * 0.36 * Math.cos(w), 0.55 + 0.36 * Math.sin(w)]; s.beam(T(c), T(d), 0.11, 0.11, '#1c1e1f', 5); } }
    }
  }
  // Deck A: red hut with awnings on two sides, tables along both rails, a red box with a life ring by the end.
  const [a0, a1] = [[-377.4, 263.6], [-357, 297.4]], g = Math.atan2(a1[1] - a0[1], a1[0] - a0[0]), c = Math.cos(g), k = Math.sin(g), box = (u, v) => [-370.2 + u * c - v * k, 281.6 + u * k + v * c]; // u along the deck to the north-east, v to the river
  s.at(-370.2, 281.6, g);
  const h = [[-13.2, -1.7], [-7.4, -1.7], [-7.4, 1.6], [-13.2, 1.6]]; s.prism(h, y, y + 2.35, HUT, '#8a3630'); s.box(-13.5, -7.1, -2, 1.9, y + 2.35, y + 2.5, '#9b3b34');
  s.windows(h, y + 1, y + 2, '#2b2f31', { step: 2.2, gap: 0.7, out: 0.03 }); s.quad([-14.4, 1.6, y + 2.3], [-14.4, 3, y + 2.05], [-4.6, 3, y + 2.05], [-4.6, 1.6, y + 2.3], TARP, true); s.quad([-7.4, -1.7, y + 2.3], [-5.6, -1.7, y + 2.1], [-5.6, 1.6, y + 2.1], [-7.4, 1.6, y + 2.3], TARP, true);
  for (const [u, v] of [[-14.3, 2.95], [-9.5, 2.95], [-4.7, 2.95]]) s.beam([u, v, y], [u, v, y + 2.06], 0.035, 0.035, RAIL, 4);
  solids.push(h.map(([u, v]) => box(u, v)));
  s.box(19.2, 20.4, -1.7, -0.5, y, y + 2.1, HUT, '#7a2a26'); solids.push([[19.2, -1.7], [20.4, -1.7], [20.4, -0.5], [19.2, -0.5]].map(([u, v]) => box(u, v)));
  for (const u of [-4, 6, 16]) { s.beam([u, -3.4, y], [u, -3.4, y + 3.6], 0.045, 0.04, RAIL, 5); s.beam([u, 3.4, y], [u, 3.4, y + 3.6], 0.045, 0.04, RAIL, 5); }
  for (const v of [-3.4, 3.4]) { lights(s, [-4, v, y + 3.5], [6, v, y + 3.5], 0.5, 1.3); lights(s, [6, v, y + 3.5], [16, v, y + 3.5], 0.5, 1.3); } for (const u of [-4, 6, 16]) lights(s, [u, -3.4, y + 3.5], [u, 3.4, y + 3.5], 0.4, 1.3);
  s.at(0, 0, 0);
  for (const [i, [e, n]] of TABLES.entries()) {
    s.at(e, n, g + (chance(i) - 0.5) * 0.3); s.box(-0.35, 0.35, -0.35, 0.35, y + 0.7, y + 0.74, TIMBER); for (const q of [-0.28, 0.28]) { s.beam([q, -0.28, y], [-q, -0.28, y + 0.7], 0.02, 0.02, TIMBER, 4); s.beam([q, 0.28, y], [-q, 0.28, y + 0.7], 0.02, 0.02, TIMBER, 4); }
    for (const d of [-1, 1]) { const u = d * 0.72; s.box(u - 0.2, u + 0.2, -0.2, 0.2, y + 0.42, y + 0.46, TIMBER); s.box(u + d * 0.18 - 0.02, u + d * 0.18 + 0.02, -0.2, 0.2, y + 0.55, y + 0.9, TIMBER); for (const v of [-0.17, 0.17]) { s.beam([u - 0.17, v, y], [u + 0.17, v, y + (d > 0 ? 0.9 : 0.45)], 0.016, 0.016, TIMBER, 4); s.beam([u + 0.17, v, y], [u - 0.17, v, y + (d < 0 ? 0.9 : 0.45)], 0.016, 0.016, TIMBER, 4); } }
  }
  // Deck B: nearly empty: a boat under a white sheet, black bins, a steel frame, benches.
  s.at(-406, 224, Math.atan2(2394 - 2046, -3923 + 4137)); lifeboat(s, 1.8, -1.6, y, 5.2); s.loft([[[[-0.9, -2.6], [4.5, -2.6], [4.5, -0.7], [-0.9, -0.7]], y + 0.8], [[[-0.6, -1.7], [4.2, -1.7], [4.2, -1.6], [-0.6, -1.6]], y + 1.5]], TARP, TARP);
  s.box(12, 14.2, 1.3, 2.7, y, y + 1.1, '#2b2e30'); s.box(15, 16.3, 1.4, 2.6, y, y + 1.5, '#2b2e30'); for (const [u0, v0, u1, v1] of [[-3, 1, -1, 1], [-1, 1, -1, 2.6], [-1, 2.6, -3, 2.6], [-3, 2.6, -3, 1]]) { s.beam([u0, v0, y], [u0, v0, y + 1.7], 0.05, 0.05, STEEL, 4); s.beam([u0, v0, y + 1.7], [u1, v1, y + 1.7], 0.05, 0.05, STEEL, 4); s.beam([u0, v0, y], [u1, v1, y + 1.7], 0.03, 0.03, STEEL, 4); }
  for (const u of [-14, -9, 8]) { s.box(u, u + 1.8, 2.3, 2.75, y + 0.4, y + 0.48, TIMBER); for (const q of [0.2, 1.6]) s.box(u + q - 0.05, u + q + 0.05, 2.35, 2.7, y, y + 0.4, IRON); }
  const a = Math.atan2(348, 214), cb = Math.cos(a), sb = Math.sin(a), at = (u, v) => [-406 + u * cb - v * sb, 224 + u * sb + v * cb]; for (const [u0, u1, v0, v1] of [[-0.9, 4.5, -2.6, -0.7], [12, 16.3, 1.3, 2.7], [-3, -1, 1, 2.6]]) solids.push([at(u0, v0), at(u1, v0), at(u1, v1), at(u0, v1)]);
  s.at(0, 0, 0);
  for (const [p, q] of GANGWAYS) gangway(s, W(p), W(q), HALF);
  // Not for bikes: to the ferry, the destroyer, the monitor, the submarine and the lightship.
  const land = LANDING + 0.03;
  for (const [p, q, half] of [[[-383, 266.5, y], [-394.4, 264.6, land]], [[-398.1, 241.8, y], [-397.6, 257.6, land]], [[-398, 262.4, land], [-402.4, 265.6, 5]], [[-402.6, 235.4, y], [-415.8, 242.9, 3.1]], [[-419.4, 209.2, y], [-433.4, 215.6, 3.15]], [[-416.6, 204.4, y], [-422.3, 196, 1.15]], [[-434, 214, 3.1], [-428.3, 211, 1.75], 0.5], [[-404.6, 223.6, y], [-402.6, 224.7, 2.7], 0.5]]) gangway(s, p, q, half ?? 0.65);
  for (const v of [-0.95, 0.95]) { const d = [v * 0.517, v * 0.856]; gangway(s, [-371 + d[0], 245.4 + d[1], DROP + 0.04], [-376.6 + d[0], 249.4 + d[1], 1.4], 0.75, { side: BLUEBAND, floor: '#3e5f97', high: 0.9 }); }
  return solids.map(ccw);
}
