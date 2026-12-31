// The big passenger and car ferry at Majnabbe, 239 x 29 m: bow to the north-east, starboard along the quay and the pier beyond it. A different ship lies there on each of the city's aerial photos;
// this one follows the photo of April 2025 (CC0; docs/reference/majorna-west-from-above.md): outline, the bridge right across, court, landing mark, deck houses, sun deck, open car deck, funnels, lifeboats.
// Heights are worked out from the shadows (side 27 m, stern 18 m, bridge 30 m over the water). Guesses: the sides with their windows and doors. No name, no company's colours or letters.
// Drawn with the sculptor of landmarks-river.js: u points to the bow, v to port, y up from the water. Shared with boats.js, so no three.js or ctx here.
import { BLACK, STEEL, ensign, hull } from './ship-parts.js';

const WHITE = '#e8eae8', BLUE = '#41678f', SKY = '#4f83ad', BOOT = '#2b3f58', LINE = '#c9d0d2', TEAK = '#96704f', SEAT = '#4d3b32', ORANGE = '#d9702a', SEAM = '#9aa3a7', CASING = '#54626e', GRILLE = '#2a2e31', DOOR = '#cfd4d4', DARK = '#30373c', YELLOW = '#d8b23c';
const GLASS = { hex: '#2f4350', g: 0.9, lit: 0.45 }, both = [-1, 1];
export const L = 119.5, B = 14.3;
const ANGLE = (36.2 * Math.PI) / 180, E = -3217, N = -1333.3;
const CAR = 15.5, RAIL = 18, AFT = 24, TOP = 27, ROOF = 30.4, LEAN = 4.6; // m over the water: car deck and foredeck, the hull's edge, the sun deck, the upper deck, the bridge's roof; how far the front leans back
export const SPEC = { deck: CAR, bow: 1.6, stern: 0, bulwark: RAIL - CAR, hull: WHITE, boot: BOOT, floor: BLUE, transom: 0.91, fine: 8, blunt: 0.5 };

const world = ([u, v]) => [E + u * Math.cos(ANGLE) - v * Math.sin(ANGLE), N + u * Math.sin(ANGLE) + v * Math.cos(ANGLE)];
/** Whether something at world x, z would lie in or right beside the ferry: the small boats of boats.data.json there give way. */
export const byFerry = (x, z) => {
  const p = x - E, q = -z - N, c = Math.cos(ANGLE), k = Math.sin(ANGLE);
  return Math.abs(p * c + q * k) < L + 12 && Math.abs(q * c - p * k) < B + 5;
};

/** Panes on both sides from u0 to u1, about `step` apart with `gap` between; `wide(u, y)` is half the ship's width there. */
const rows = (s, wide) => (u0, u1, step, gap, y0, y1, k = GLASS) => {
  const n = Math.max(1, Math.round((u1 - u0) / step)), w = (u1 - u0) / n;
  for (const d of both) for (let i = 0; i < n; i++) {
    const a = u0 + i * w + gap / 2, b = a + w - gap, [p, q] = d < 0 ? [a, b] : [b, a], P = (u, y) => [u, d * (wide(u, y) + 0.05), y];
    s.quad(P(p, y0), P(q, y0), P(q, y1), P(p, y1), k);
  }
};

/** Railing on both sides from u0 to u1, and across the ends that are named. */
function guard(s, wide, u0, u1, y, ends = []) {
  const n = Math.round((u1 - u0) / 4), P = (i, d, h) => { const u = u0 + ((u1 - u0) * i) / n; return [u, d * wide(u), y + h]; };
  for (const d of both) for (let i = 0; i <= n; i++) { s.beam(P(i, d, 0), P(i, d, 1.1), 0.04, 0.04, WHITE, 3); if (i < n) for (const h of [0.4, 0.75, 1.1]) s.beam(P(i, d, h), P(i + 1, d, h), 0.03, 0.03, WHITE, 3); }
  for (const i of ends) for (const h of [0.4, 0.75, 1.1]) s.beam(P(i * n, -1, h), P(i * n, 1, h), 0.03, 0.03, WHITE, 3);
}
const flat = (s, u0, u1, v0, v1, y, k) => s.quad([u0, v0, y], [u1, v0, y], [u1, v1, y], [u0, v1, y], k);
const disc = (s, u, r, y, k) => s.poly(Array.from({ length: 28 }, (_, i) => [u + r * Math.cos((i * Math.PI) / 14), r * Math.sin((i * Math.PI) / 14), y]), k);

/** A closed lifeboat under its davits, outside the side at u. */
function lifeboat(s, u, v, d) {
  const ring = (f, w) => [[-1, 0.35], [-0.8, 0.8], [0, 1], [0.8, 0.8], [1, 0.35]].flatMap(([a, b]) => [[u + a * 5.2 * f, v - b * w]]).concat([[1, 0.35], [0.8, 0.8], [0, 1], [-0.8, 0.8], [-1, 0.35]].map(([a, b]) => [u + a * 5.2 * f, v + b * w]));
  s.cap(ring(0.8, 0.5), 18.9, WHITE, true);
  s.loft([[ring(0.8, 0.5), 18.9], [ring(0.97, 1.5), 19.7], [ring(1, 1.6), 20.4]], WHITE, ORANGE);
  s.loft([[ring(1, 1.62), 20.4], [ring(0.92, 1.35), 21.4], [ring(0.8, 0.7), 21.9]], ORANGE, ORANGE);
  for (const a of [-3.6, 3.6]) { s.beam([u + a, v - d * 2.4, 22.9], [u + a, v + d * 0.3, 22.9], 0.16, 0.13, WHITE, 5); s.beam([u + a, v, 22.9], [u + a, v, 21.4], 0.04, 0.04, DARK, 3); }
}

function funnel(s, d) {
  const box = (u0, u1, w, y0, y1, k) => { const v = d * 10.6, p = [[u0, v - w], [u1 - 2.5, v - w], [u1, v - w * 0.4], [u1, v + w * 0.4], [u1 - 2.5, v + w], [u0, v + w]]; s.prism(p, y0, y1, k, k); return p; };
  box(-90, -67, 2.3, CAR, 31, CASING); const p = box(-88.5, -74.5, 1.9, 31, 33.2, GRILLE); box(-89, -72, 2.1, 33.2, 33.6, CASING);
  s.windows(p.map(([u, v]) => [u, d * 10.6 + (v - d * 10.6) * 1.25]), 24.5, 29.8, GRILLE, { step: 3, gap: 0.5, out: 0.06, filter: (a, b) => Math.abs(b[0] - a[0]) > 5 });
  for (const u of [-86, -83, -80, -77]) s.beam([u, d * 10.6, 33.5], [u - 0.6, d * 10.6, 35.4], 0.45, 0.42, BLACK, 9, true);
}

function ferry(s) {
  s.finish([WHITE, BLUE, SKY, ORANGE, CASING, DOOR, BOOT], 0.45);
  s.at(E, N, ANGLE);
  const { side: edgeAt, plate } = hull(s, L, B, SPEC);
  const side = (u, y = 99) => { let t = u / L; for (let i = 0; u && i < 6; i++) t = Math.max(-1, Math.min(1, (t * u) / plate(t, y)[0])); return edgeAt(t * L, y); }; // half as wide as the plating at u: bow and stern lean out, so low down they end sooner
  const wide = (u) => side(u) - 0.12, row = rows(s, (u, y) => (y > RAIL ? wide(u) : side(u, y)));
  // The house from the car deck to the bridge: flush with the hull, its front leaning back; lower round the sun deck.
  const edge = (u0, u1, n) => Array.from({ length: n + 1 }, (_, i) => u0 + ((u1 - u0) * i) / n), along = (us) => [...us.map((u) => [u, -wide(u)]), ...us.toReversed().map((u) => [u, wide(u)])];
  const body = (y) => {
    const back = (LEAN * (y - CAR)) / (TOP - CAR), us = [...edge(-29, 60, 3), ...edge(66, 98 - back, 8)], w = (u) => Math.min(wide(u), side(u, y) - 0.12);
    return [[...us.map((u) => [u, -w(u)]), [108 - back, -6], [108 - back, 6], ...us.toReversed().map((u) => [u, w(u)])], y];
  };
  s.loft([body(CAR), body(RAIL), body(TOP)], WHITE, BLUE);
  s.prism(along(edge(-54, -29, 2)), CAR, AFT, WHITE, BLUE);
  for (const d of both) { const p = edge(-92, -54, 4), low = [...p.map((u) => [u, d * wide(u)]), ...p.toReversed().map((u) => [u, d * 8.6])]; s.prism(d < 0 ? low : low.reverse(), CAR, 21, WHITE, BLUE); }

  // The sides: cabins, saloons, doors, a strake, and a line where the house begins.
  row(-114, 111, 225 / 70, 0, -0.2, 1.1, BOOT); row(-96, 104, 200 / 60, 0, 4.7, 5.05, SEAM); row(-90, 98, 188 / 50, 0, 17.55, 17.8, LINE);
  row(-24, 92, 3.1, 2.1, 12.2, 13.2); row(34, 93, 2.6, 0.45, 18.7, 20.3); row(-20, 12, 2.6, 0.45, 18.7, 20.3); row(-26, 92, 3.1, 2, 21.9, 23); row(34, 92, 3.1, 2, 24.7, 25.8); row(-26, 12, 3.1, 2, 24.7, 25.8);
  row(-88, -57, 7, 2.5, 15.9, 17.1, DARK); row(-46, -34, 12, 0, 6, 9.4, DOOR); row(-45.6, -34.4, 11.2, 0, 9.4, 9.55, DARK); row(70, 78, 8, 0, 6, 9.2, DOOR); row(104.5, 107.5, 1, 0, 9, 11, DARK);
  for (const [u0, u1] of [[-52, -27.5], [15, 31]]) row(u0, u1, 30, 0, 18.4, 23.2, SEAM);
  for (const d of both) for (const u of [-45.6, -33.6, 23]) lifeboat(s, u, d * (wide(u) + 1.5), d);
  // The front below the bridge, and what is behind it.
  const nose = (y) => 108 - (LEAN * (y - CAR)) / (TOP - CAR) + 0.06;
  for (const [y0, y1] of [[19, 20.2], [22, 23.1], [24.8, 25.9]]) for (let v = -5.6; v < 5; v += 1.6) s.quad([nose(y0), v, y0], [nose(y0), v + 1.2, y0], [nose(y1), v + 1.2, y1], [nose(y1), v, y1], GLASS);
  const bridge = [[94.5, -17.4], [99.4, -17.4], [100.8, -8.5], [105, -4.8], [105, 4.8], [100.8, 8.5], [99.4, 17.4], [94.5, 17.4]];
  s.prism(bridge, TOP, ROOF, WHITE, WHITE, WHITE); s.windows(bridge, 28.3, 29.7, GLASS, { step: 1.5, gap: 0.14, out: 0.05 });
  s.beam([97.5, 0, ROOF], [96.8, 0, 38], 0.45, 0.22, WHITE, 8, true); for (const [y, w] of [[33, 2.6], [35.2, 1.8]]) { s.beam([97.2, -w, y], [97.2, w, y], 0.12, 0.12, WHITE, 5); s.box(97.5, 97.9, -w * 0.8, w * 0.8, y + 0.4, y + 0.65, WHITE); }
  for (const v of [-7.5, 7.5]) { s.beam([97, v, ROOF], [97, v, ROOF + 0.8], 0.3, 0.3, WHITE, 6); s.loft([0.75, 1, 0.75, 0.2].map((r, i) => [Array.from({ length: 10 }, (_, j) => [97 + r * Math.cos((j * Math.PI) / 5), v + r * Math.sin((j * Math.PI) / 5)]), ROOF + 0.8 + i * 0.6]), WHITE, WHITE); }

  // The upper deck, from the bow: court, a house with skylights, the landing mark, seats, the long white house with its mast.
  const y = TOP + 0.03;
  flat(s, 78, 90, -7.6, 7.6, y, SKY); flat(s, 78, 90, -0.12, 0.12, y + 0.02, BLUE);
  for (const v of [-7.6, 7.6]) for (let u = 78; u <= 90; u += 3) { s.beam([u, v, TOP], [u, v, TOP + 3], 0.05, 0.05, WHITE, 4); if (u < 90) for (const h of [1.5, 3]) s.beam([u, v, TOP + h], [u + 3, v, TOP + h], 0.03, 0.03, WHITE, 3); }
  s.box(65, 74, -1, 4.4, TOP - 0.1, TOP + 2.4, WHITE); s.box(64, 74.5, -5.4, -3.8, TOP - 0.1, TOP + 0.6, WHITE); for (let u = 64.7; u < 74; u += 2) flat(s, u, u + 1.2, -5.1, -4.1, TOP + 0.62, DARK);
  disc(s, 45.4, 8.4, y, SKY); disc(s, 45.4, 6, y + 0.02, WHITE); disc(s, 45.4, 5.65, y + 0.04, SKY);
  for (const [u0, u1, v0, v1] of [[44, 46.8, -1.3, -0.8], [44, 46.8, 0.8, 1.3], [45.15, 45.65, -0.8, 0.8]]) flat(s, u0, u1, v0, v1, y + 0.06, WHITE);
  for (const d of both) flat(s, 16, 31, d > 0 ? 9.6 : -13, d > 0 ? 13 : -9.6, y, TEAK);
  const saloon = [[-10, -6.8], [15.5, -6.8], [15.5, 6.8], [-10, 6.8]], after = [[-21, -4], [-10, -4], [-10, 3.4], [-21, 3.4]];
  for (const p of [saloon, after]) { s.prism(p, TOP - 0.1, TOP + 2.9, WHITE, '#dddfd4'); s.windows(p, TOP + 1.1, TOP + 2.2, GLASS, { step: 2.8, gap: 0.9, out: 0.05 }); }
  for (let u = -7; u < 15; u += 4) for (const v of [-4.5, 4.5]) s.box(u, u + 0.9, v - 0.45, v + 0.45, TOP + 2.8, TOP + 3.5, STEEL);
  s.beam([3, 0, TOP + 2.8], [1.8, 0, TOP + 11.5], 0.4, 0.2, WHITE, 8, true); s.beam([2.2, -2, TOP + 8.5], [2.2, 2, TOP + 8.5], 0.09, 0.09, WHITE, 5);
  for (const [u0, u1, v] of [[-25, -13, -9], [-25, -13, 9], [-4, 12, -10.2], [-4, 12, 10.2], [56, 62, -7], [56, 62, 7], [78, 90, -11]]) for (let u = u0; u < u1; u += 2.4) { s.box(u, u + 1.4, v - 0.3, v + 0.3, TOP, TOP + 0.45, SEAT); }
  guard(s, (u) => wide(u) - 0.15, -28.8, 94, TOP, [0]);
  // The sun deck with its bar, a step above the deck round it.
  s.box(-46.5, -31.5, -8.5, 8.5, AFT - 0.1, AFT + 1.1, WHITE, TEAK); s.railing([[-46.3, -8.3], [-31.7, -8.3], [-31.7, 8.3], [-46.3, 8.3]], AFT + 1.1, 1.05, WHITE, 3);
  s.box(-42.5, -39, -1.8, 1.8, AFT + 1.1, AFT + 3.5, WHITE); for (const v of [-6, -4, 4, 6]) for (const u of [-44, -37.5, -34.5]) s.box(u, u + 1.5, v - 0.3, v + 0.3, AFT + 1.1, AFT + 1.55, SEAT);
  guard(s, (u) => wide(u) - 0.15, -53.8, -29.5, AFT, [0]); guard(s, (u) => wide(u) - 0.15, -91.5, -54.5, 21, []);

  // The open car deck: lanes, the way in under the house, funnels on both sides.
  for (let v = -7.6; v < 8; v += 3.04) flat(s, -114, -55, v - 0.08, v + 0.08, CAR + 0.02, LINE);
  s.quad([-54.06, 8.2, CAR], [-54.06, -8.2, CAR], [-54.06, -8.2, 20.6], [-54.06, 8.2, 20.6], DARK);
  for (const d of both) funnel(s, d);
  s.box(-118.2, -116.6, -11, 11, CAR - 0.1, CAR + 1, DARK); // the ramps' winches
  // The stern: two ramps, folded up, and the holes the ropes come out of.
  const back = (v0, v1, y0, y1, out, k) => { const P = (v, h) => { const [u, w] = plate(-1, h); return [u - out, Math.max(-w, Math.min(w, v)), h]; }; s.quad(P(v1, y0), P(v0, y0), P(v0, y1), P(v1, y1), k); };
  for (const [a, b] of [[0.6, 9.2], [-9.2, -0.6]]) { back(a, b, 2.2, 13.4, 0.04, SEAM); for (let i = 0; i < 3; i++) back(a + 0.2, b - 0.2, 2.4 + i * 3.7, 5.9 + i * 3.7, 0.07, DOOR); }
  for (const v of [-9.9, 8.5]) back(v, v + 1.4, 14, 15.2, 0.05, DARK);
  ensign(s, -L + 0.06, RAIL);

  // Foredeck: a raised hatch, winches, and the ropes to the quay.
  const fore = CAR + 1.3; s.box(109.5, 116, -3, 3, CAR, fore + 0.4, TEAK);
  for (const [u, v] of [[110, 7], [113, 5], [110, -7], [113, -5]]) { s.beam([u, v - 0.9, fore + 0.4], [u, v + 0.9, fore + 0.4], 0.5, 0.5, STEEL, 8, true); s.box(u - 0.4, u + 0.4, v + 0.9, v + 1.5, fore - 0.6, fore + 0.9, YELLOW); }
  for (const [u, h, to] of [[107, 10, [100, -20]], [105, 10, [94, -20]], [60, 9, [66, -20]], [-6, 9, [-12, -20]], [-8, 9, [2, -20]]]) {
    const [a, b] = to; s.rope([u, -side(u, h), h], [a, b, 2]); s.beam([a, b, 1.5], [a, b, 2.1], 0.22, 0.28, BLACK, 7, true);
  }
  for (const u of [0, 25, 50, 75]) { s.box(u - 1.3, u + 1.3, -18.4, -15.6, 0.2, 2.6, BLACK); s.box(u - 1.5, u + 1.5, -15.6, -15, 0, 3.4, CASING); } // the quay's fenders
  return ferryOutlines();
}
/** The outline [east, north] at the height of its edge. */
export const ferryOutlines = () => {
  const { side } = hull({ grid() {}, quad() {} }, L, B, SPEC), us = Array.from({ length: 25 }, (_, i) => Math.sin(((i / 12 - 1) * Math.PI) / 2) * L);
  return [[...us.map((u) => [u, -side(u)]), ...us.toReversed().slice(1).map((u) => [u, side(u)])].map(world)];
};
export const MAJNABBE_FERRY = { name: 'The ferry at Majnabbe', e: E, n: N, afloat: true, build: ferry };
