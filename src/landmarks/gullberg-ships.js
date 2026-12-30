// The old ships at Gullbergskajen that people live on: 45 of them in a row of 700 m between the hotel ship and the end of the quay, in places two abreast. Place, length, beam, which
// way the bow points, what kind of boat and the colours of decks, roofs and tarpaulins are read off the city's aerial photo of 2025 (CC0): docs/reference/gullbergskajen-ships.md.
// Guesses: every height, the colours of most hulls, windows, rigs. No names on them.
// Drawn with the sculptor of landmarks-river.js: u points to the bow, v to port, y up from the water. No three.js or ctx here.
import { DROP } from '../core/low-water.js';
import { ANTIFOUL, BLACK, CREAM, DARK, GREY, PLANK, STEEL, WOOD, funnel, hatch, house, hull, mast, ports, rails, tyres } from './ship-parts.js';

const WHITE = '#e9e9e4', NAVY = '#2b4a72', BLUE = '#5f87a8', SKY = '#2b8fc4', MOSS = '#8fa58c', GREEN = '#3f6350', MINT = '#8fc0a6', RUST = '#8a5a4e', ROSE = '#a8605c', SAND = '#c9ad84', TAR = '#33302e', FELT = '#8b8f8d', CANVAS = '#cfcab8', OAK = '#66503f', SPAR = '#80684f', AQUA = '#7fb0bb', SLATE = '#59605f';
const PANE = { hex: '#3f5a68', g: 1, lit: 0.5 }, SOLAR = { hex: '#1b2a44', g: 0.6, lit: 0 };

/** The photo's frame: s along the quay from its bend in the west, v out over the river, m. */
const A = [497, 1070], TURN = Math.atan2(309, 533), C = Math.cos(TURN), K = Math.sin(TURN);
const world = (s, v) => [A[0] + s * C - v * K, A[1] + s * K + v * C];

/** Along s0 to s1, across v0 to v1, bow to the east (1) or west (-1), degrees turned from the quay's line, what stands on it; colours of the hull, the deck, the houses, and roofs or covers. */
const ROWS = [
  [-103, -71, 4, 11.4, 1, 0, coaster, SLATE, FELT, WHITE, CANVAS],
  [-85, -75, 12, 15, 1, 0, cabin, NAVY, BLUE, WHITE, WHITE],
  [-66.5, -50.5, 4.2, 8.2, -1, 2, cabin, WHITE, CANVAS, WHITE, WHITE],
  [-9, 17, -5.8, 0.9, 1, 1, threeMaster, TAR, MOSS, CREAM, MINT],
  [2, 16, -9.6, -6.3, 1, -1, covered, NAVY, PLANK, WHITE, SKY],
  [20, 34, -8.8, -3.6, 1, 4, trawler, SLATE, AQUA, CREAM, BLUE],
  [40, 57.5, -5, -0.8, 1, 2, cabin, NAVY, FELT, WHITE, WHITE],
  [38.5, 56, -9.3, -5.5, 1, 0, barge, RUST, FELT, CREAM, ROSE],
  [61.7, 76.2, -4.2, 0.3, 1, 4, trawler, OAK, PLANK, OAK, CREAM],
  [60, 78.3, -8.7, -4.7, 1, 2, cabin, MINT, MINT, WHITE, WHITE],
  [81, 98.5, -2.8, 1.6, 1, -1, ketch, ROSE, PLANK, WOOD, CREAM],
  [83.7, 107, -7.6, -3, 1, 0, coaster, GREEN, MOSS, WHITE, WHITE],
  [110.3, 135.5, -7.1, -2.5, 1, -1, barge, SLATE, CANVAS, CANVAS, BLUE],
  [138.4, 153.3, -1.2, 2.4, 1, 4, cabin, MOSS, MOSS, WHITE, WHITE],
  [137.3, 156.6, -6.4, -1.5, 1, 1, trawler, NAVY, SAND, OAK, SAND],
  [159.4, 186.8, -5.7, -0.6, 1, 0, barge, GREEN, MINT, WHITE, AQUA],
  [189, 206, -0.6, 3.6, 1, -7, solar, WHITE, CANVAS, WHITE, WHITE],
  [189, 204.8, -5.2, -1.3, 1, 0, cabin, CANVAS, CANVAS, CREAM, WHITE],
  [207.7, 223.4, -4.8, -1, 1, 1, cabin, WHITE, FELT, WHITE, WHITE],
  [226, 238.3, -0.6, 3.6, 1, 0, trawler, OAK, SAND, WHITE, WHITE],
  [227, 237.6, -4.2, -1, 1, 2, cabin, SLATE, FELT, WHITE, CANVAS],
  [240, 254.6, 0.1, 4.3, 1, 0, trawler, ROSE, AQUA, AQUA, AQUA],
  [239, 263.6, -3.4, -0.1, 1, 0, barge, GREEN, FELT, CANVAS, SLATE],
  [266, 275.2, 1, 4.5, 1, -4, covered, BLUE, PLANK, WHITE, WHITE],
  [265.6, 277.3, -3, 0.7, 1, 0, cabin, CANVAS, CANVAS, WHITE, WHITE],
  [280, 297.5, -3, 1, 1, 2, barge, RUST, MOSS, OAK, ROSE],
  [302.7, 326, -3, 2.3, 1, 1, barge, BLUE, BLUE, BLUE, GREEN],
  [305.7, 321, 2.9, 6.3, 1, 4, cabin, GREEN, MINT, WHITE, WHITE],
  [333.6, 345.6, -1.9, 2.5, 1, 1, low, FELT, FELT, CANVAS, SLATE],
  [349.2, 387, -0.9, 5.6, 1, 0, coaster, NAVY, MOSS, WHITE, CANVAS],
  [389, 407, 5, 11, 1, -1, ketchCovered, NAVY, WHITE, WHITE, WHITE],
  [393.5, 405.4, -0.2, 4.3, 1, 0, cabin, WHITE, CANVAS, WHITE, WHITE],
  [412, 422.6, 0.2, 4.2, 1, 1, trawler, WHITE, CANVAS, OAK, WHITE],
  [429.5, 444.7, 1, 6.2, 1, -2, low, TAR, SLATE, SLATE, ROSE],
  [432.2, 442.6, 6.9, 9.9, 1, -2, covered, FELT, PLANK, WHITE, FELT],
  [445, 466.6, 6, 10.6, 1, 0, ketchCovered, WHITE, CANVAS, WHITE, NAVY],
  [449, 465.4, 1.2, 5.4, 1, 0, barge, GREEN, MOSS, CREAM, SLATE],
  [467.6, 489.6, 1.5, 5.8, 1, -1, barge, TAR, SLATE, FELT, STEEL],
  [474.4, 486.8, 6.3, 10.2, 1, -6, covered, WHITE, PLANK, WHITE, CANVAS],
  [491.6, 508.5, 2, 6.4, 1, 1, trawler, WHITE, SAND, WHITE, SAND],
  [511.8, 530.6, 3, 8.8, 1, 4, coaster, NAVY, WHITE, WHITE, CANVAS],
  [533.2, 556.4, 10.6, 15.6, 1, 3, ketch, TAR, GREEN, SLATE, AQUA],
  [536.3, 560.2, 4, 9.7, 1, 1, trawler, OAK, SAND, WHITE, SAND],
  [568.6, 598.4, 4.4, 10.3, -1, 1, twoDecks, TAR, ROSE, WHITE, MINT],
  [584.4, 598.4, 11.2, 15.5, 1, 0, covered, WHITE, PLANK, WHITE, SLATE],
];
const SHIPS = ROWS.map(([s0, s1, v0, v1, bow, tilt, build, paint, floor, wall, roof]) => {
  const [e, n] = world((s0 + s1) / 2, (v0 + v1) / 2), half = (s1 - s0) / 2;
  return { s: (s0 + s1) / 2, v: (v0 + v1) / 2, e, n, angle: TURN + (tilt * Math.PI) / 180 + (bow < 0 ? Math.PI : 0), half, beam: v1 - v0, build, paint, floor, wall, roof };
});

/** A colour, darker or lighter by the factor f. */
const shade = (hex, f) => `#${[1, 3, 5].map((i) => Math.min(255, Math.round(parseInt(hex.slice(i, i + 2), 16) * f)).toString(16).padStart(2, '0')).join('')}`;
const mixed = (a, b) => `#${[1, 3, 5].map((i) => Math.round((parseInt(a.slice(i, i + 2), 16) + parseInt(b.slice(i, i + 2), 16)) / 2).toString(16).padStart(2, '0')).join('')}`;
/** Old paint, touched up here and there: plates a little apart in tone, darker towards the water. */
const worn = (hex) => [0.86, 0.89, 0.92, 0.95, 0.975, 1].map((f) => shade(hex, f));
const RUSTY = '#7d5a45', BOTTOMS = [ANTIFOUL, '#3d4a45', '#5b3a37', '#2f3437'];

const shape = ({ s, half, beam, paint, floor, build }) => {
  const steel = [coaster, barge, twoDecks].includes(build), tones = worn(paint), seed = Math.round(s) + 200;
  const coat = (row, column, d) => tones[Math.min(5, (row > 1 ? 2 : 0) + ((((seed + column * 7 + row * 3 + d) * 13) >> 1) % 4))];
  return { deck: 0.65 + half * 0.065, bow: 0.4 + half * 0.05, stern: 0.15 + half * 0.02, hull: paint, boot: BOTTOMS[seed % 4], floor, coat, transom: steel ? 0.62 : build === cabin || build === solar ? 0.55 : 0.4, bulwark: half > 6.5 ? 0.35 : 0.15, fine: build === barge ? 4 + beam * 0.1 : 2.6 };
};

/** Four models rather than one of 700 m, so that those out of sight are not drawn. */
export const GULLBERG_SHIPS = [[-110, 120], [120, 290], [290, 430], [430, 610]].map(([from, to], i) => {
  const here = SHIPS.filter(({ s }) => s >= from && s < to), [e, n] = world((from + to) / 2, 25);
  return { name: `Gullbergskajen, ships ${i + 1}`, e, n, afloat: true, build: (s) => row(s, here) };
});

function row(s, ships) {
  s.finish([WHITE, NAVY, BLUE, MOSS, GREEN, MINT, ROSE, TAR, SLATE, CREAM, ANTIFOUL, AQUA, DARK, BLACK, GREY, STEEL, ...BOTTOMS, ...ships.flatMap(({ paint }) => worn(paint))], 0.48);
  const drawn = ships.map((ship) => {
    const { e, n, angle, half, beam } = ship, c = Math.cos(angle), k = Math.sin(angle);
    s.at(e, n, angle);
    const m = { s, L: half, B: beam / 2, glass: PANE, wall: ship.wall, roof: ship.roof, floor: ship.floor, seed: Math.round(ship.s) + 200, ...hull(s, half, beam / 2, shape(ship)) };
    ship.build(m);
    // Rust and dirt run down from the scuppers.
    for (const d of [-1, 1]) for (let j = 0; j < half * 0.7; j++) {
      const t = -0.85 + (1.6 * (j + ((m.seed + j * 5) % 7) / 9)) / (half * 0.7), y1 = m.deck(t * half) - 0.05, y0 = y1 * (0.25 + 0.09 * ((m.seed + j * 3) % 5)), w = 0.02 + 0.012 * ((m.seed + j) % 3);
      const P = (o, y) => { const [u, v] = m.plate(t + o / half, y); return [u, d * (v + 0.02), y]; }, q = [P(-w, y0), P(w, y0), P(w * 1.6, y1), P(-w * 1.6, y1)];
      s.quad(...(d < 0 ? q : q.reverse()), j % 3 ? mixed(ship.paint, RUSTY) : shade(ship.paint, 0.72));
    }
    if (half > 8 && ship.build !== ketch) ports(m, -half * 0.6, half * 0.55, 2.1, m.deck(0) * 0.62, 0.15);
    if (m.seed % 3 === 0) tyres(m, [-half * 0.45, half * 0.1, half * 0.5], m.deck(0) * 0.7, BLACK, 0.34);
    const place = (u, v, y) => [e + u * c - v * k, n + u * k + v * c, y], us = Array.from({ length: 13 }, (_, i) => (i / 6 - 1) * half * 0.995);
    return { ship, m, place, ring: [...us.map((u) => [u, -m.side(u)]), ...us.reverse().map((u) => [u, m.side(u)])].map(([u, v]) => place(u, v).slice(0, 2)) };
  });
  s.at(0, 0, 0);
  for (const one of drawn) moor(s, one);
  return drawn.map(({ ring }) => ring);
}

/** The quay's edge in the game, m out over the river from the photo's line: it lies up to 2 m further in than in the photo. */
const EDGE = [[-110, 1.6], [-52.6, 3.3], [-52.4, -2], [-42.6, -1.7], [-42.4, -4.6], [-32.6, -4.2], [-32.4, -7.3], [-14.4, -6.8], [-14, -12.7], [60, -9.3], [150, -6.8], [270, -3.5], [310, -3.7], [370, -2.6], [430, -1.4], [490, 0.1], [602, 4.1]];
function quayAt(s) {
  const i = Math.max(1, EDGE.findIndex(([at]) => at > s)), [a, x] = EDGE[i - 1], [b, y] = EDGE[i];
  return x + ((y - x) * (s - a)) / (b - a);
}
/** Lines fore and aft to bollards, and a plank ashore, unless another ship lies between this one and the quay. */
function moor(s, { ship: { s: at, v, half, beam, floor, angle }, m, place }) {
  if (SHIPS.some((o) => o.v < v - 1 && Math.abs(o.s - at) < (o.half + half) * 0.8)) return;
  const top = DROP + 0.35, P = (t, w, y) => [...world(t, w), y], side = v - beam / 2, high = m.deck(0), east = Math.cos(angle - TURN) > 0 ? 1 : -1;
  for (const d of [-1, 1]) {
    const y = m.rail(d * east * half * 0.86), [u, w] = m.plate(d * east * 0.86, y), t = at + d * (half + 1.5), q = quayAt(t) - 0.4;
    s.rope(place(u, -east * w, y), P(t, q, top + 0.3)); s.beam(P(t, q, top - 0.05), P(t, q, top + 0.35), 0.13, 0.16, BLACK, 8, true);
  }
  const t = at - half * 0.12, a = P(t, quayAt(t) - 0.7, top + 0.05), b = P(t, side + 0.5, high + 0.45), w = [C * 0.3, K * 0.3];
  s.quad([a[0] - w[0], a[1] - w[1], a[2]], [a[0] + w[0], a[1] + w[1], a[2]], [b[0] + w[0], b[1] + w[1], b[2]], [b[0] - w[0], b[1] - w[1], b[2]], floor === PLANK ? WOOD : PLANK, true);
  s.beam([a[0] + w[0], a[1] + w[1], a[2] + 0.9], [b[0] + w[0], b[1] + w[1], b[2] + 0.9], 0.025, 0.025, STEEL, 4);
  for (const p of [a, b]) s.beam([p[0] + w[0], p[1] + w[1], p[2]], [p[0] + w[0], p[1] + w[1], p[2] + 0.9], 0.025, 0.025, STEEL, 4);
}

// ---------- What stands on deck

/** Shrouds and stays of a mast at u with its top `t`; the one aft ends on deck, or on the bridge where that stands in the way. */
function stays({ s, L, side, rail }, u, t, aft = [-L * 0.92, 0, rail(-L * 0.92)]) {
  for (const d of [-1, 1]) for (const o of [-1.1, 0]) s.rope([t[0], 0, t[2] * 0.92], [u + o, d * side(u + o) * 0.95, rail(u + o)]);
  s.rope(t, [L * 0.95, 0, rail(L * 0.95)]); s.rope(t, aft);
}
/** The pipe of a stove. */
const pipe = (s, u, v, y) => { s.beam([u, v, y - 0.1], [u, v, y + 0.9], 0.07, 0.07, DARK, 6); s.beam([u, v, y + 0.86], [u, v, y + 0.98], 0.12, 0.12, DARK, 6, true); };
/** What people who live aboard keep on a roof or a hatch: chests, tubs with plants, a bench. */
function things({ s, seed }, u0, u1, w, y) {
  const paint = [WOOD, GREEN, STEEL, SKY, CANVAS, RUST];
  for (let i = 0; i < 4; i++) {
    const r = (k) => ((seed * 7 + i * 13 + k * 5) % 11) / 11, u = u0 + (u1 - u0) * (0.1 + 0.24 * i + 0.06 * r(1)), v = (r(2) - 0.5) * 1.3 * w, a = 0.25 + 0.4 * r(3);
    s.box(u - a, u + a, v - 0.25, v + 0.25, y - 0.02, y + 0.25 + 0.4 * r(4), paint[(seed + i) % 6]);
  }
}
/** A fishing boat: low house aft with the wheelhouse on it, hatch, mast and boom. */
function trawler(m) {
  const { s, L, B, deck, wall, roof, seed } = m, y = deck(-L * 0.4);
  const a = house(m, -L * 0.72, -L * 0.12, B * 0.6, y, 1.3, wall, roof, { step: 1.5, over: 0.1 }), b = house(m, -L * 0.36, -L * 0.08, B * 0.5, a, 1.75, wall, roof, { step: 0.9, nose: 0.4, over: 0.12 });
  pipe(s, -L * 0.6, B * 0.2, a); s.beam([-L * 0.3, 0, b], [-L * 0.32, 0, b + 2.4], 0.05, 0.03, CREAM, 5);
  s.box(L * 0.08, L * 0.36, -B * 0.42, B * 0.42, deck(L * 0.2) - 0.1, deck(L * 0.2) + 0.55, wall, roof); things(m, L * 0.08, L * 0.36, B * 0.42, deck(L * 0.2) + 0.55);
  const u = L * 0.46, h = 6 + (seed % 4) * 0.7, t = mast(s, u, deck(u), deck(u) + h, SPAR, 0.1);
  stays(m, u, t, [-L * 0.1, 0, b]); s.beam([u - 0.2, 0, deck(u) + 1.6], [L * 0.02, 0, deck(u) + 3.1], 0.07, 0.05, SPAR, 5, true);
}
/** An old cargo barge: one long hatch in three parts, the skipper's house aft. */
function barge(m) {
  const { s, L, B, deck, wall, roof } = m, w = B * 0.66, y = deck(0);
  const a = house(m, -L * 0.84, -L * 0.52, B * 0.62, deck(-L * 0.7), 2.1, wall, wall, { step: 1.2, nose: 0.3, over: 0.12 }); pipe(s, -L * 0.75, -B * 0.25, a);
  s.box(-L * 0.46, L * 0.66, -w, w, y - 0.1, y + 0.75, wall, FELT);
  [[-0.45, -0.1, roof], [-0.08, 0.28, m.floor], [0.3, 0.65, roof]].forEach(([p, q, k], i) => s.box(L * p, L * q, -w - 0.08, w + 0.08, y + 0.75, y + 0.86 + 0.08 * (i % 2), k));
  s.windows([[-L * 0.46, -w], [L * 0.66, -w], [L * 0.66, w], [-L * 0.46, w]], y + 0.2, y + 0.6, PANE, { step: 2.4, gap: 1.5, out: 0.03 });
  things(m, -L * 0.42, L * 0.6, w, y + 0.9); const u = L * 0.74, t = mast(s, u, deck(u), deck(u) + 5, SPAR, 0.08); s.rope(t, [L * 0.96, 0, m.rail(L * 0.96)]);
  s.beam([L * 0.85, -0.5, deck(L * 0.85) + 0.3], [L * 0.85, 0.5, deck(L * 0.85) + 0.3], 0.25, 0.25, STEEL, 8, true);
}
/** An old passenger or duty boat: a long glazed house, the bridge before it on top. */
function cabin(m) {
  const { s, L, B, deck, wall, roof } = m, y = deck(0) - 0.05;
  const a = house(m, -L * 0.7, L * 0.38, B * 0.62, y, 1.75, wall, roof, { step: 1.25, nose: L * 0.08, over: 0.1 });
  if (L > 5.5) { const b = house(m, L * 0.02, L * 0.3, B * 0.52, a - 0.05, 1.5, wall, roof, { step: 0.9, nose: 0.4, over: 0.12 }); s.beam([L * 0.12, 0, b], [L * 0.1, 0, b + 1.9], 0.05, 0.03, CREAM, 5); }
  things(m, -L * 0.66, -L * 0.08, B * 0.6, a); pipe(s, -L * 0.2, B * 0.3, a);
  if (L > 7) rails(m, L * 0.45, L * 0.92, '#b9bdbb', 1.8);
}
/** The same with its roof full of solar panels. */
function solar(m) {
  const { s, L, B, deck, wall, roof } = m, a = house(m, -L * 0.72, L * 0.56, B * 0.7, deck(0) - 0.05, 2.1, wall, roof, { step: 1.4, nose: L * 0.1, over: 0.1 });
  for (let i = 0; i < 6; i++) for (const d of [-1, 1]) { const u = L * (-0.64 + 0.19 * i), [v, w] = [d * 0.12, d * B * 0.62].sort((p, q) => p - q); s.box(u, u + L * 0.15, v, w, a, a + 0.1, WHITE, SOLAR); }
  pipe(s, L * 0.5, 0, a);
}
/** Two masts, booms with furled sails, a pole at the bow. */
function sails(m, k, tall) {
  const { s, L, deck, rail } = m;
  for (const [u, h] of [[L * 0.3, tall], [-L * 0.42, tall * 0.8]]) {
    stays(m, u, mast(s, u, deck(u), h, SPAR, 0.12));
    s.beam([u - 0.3, 0, deck(u) + 2.5], [u - L * 0.42, 0, deck(u) + 2.7], 0.14, 0.1, k, 7, true);
  }
  s.beam([L * 0.85, 0, rail(L * 0.85)], [L * 1.35, 0, rail(L) + 1], 0.1, 0.05, SPAR, 6, true);
}
function ketch(m) {
  const { s, L, B, deck, wall, roof } = m;
  const a = house(m, -L * 0.74, -L * 0.5, B * 0.5, deck(-L * 0.6), 1.7, wall, roof, { step: 1, nose: 0.3, over: 0.12 }); pipe(s, -L * 0.66, B * 0.2, a);
  house(m, -L * 0.34, L * 0.18, B * 0.5, deck(0), 0.75, wall, roof, { step: 1.5, over: 0.06, sill: 0.3 }); things(m, -L * 0.3, L * 0.1, B * 0.4, deck(0) + 0.87);
  hatch(s, L * 0.4, L * 0.54, B * 0.3, deck(L * 0.45) - 0.4, WOOD); sails(m, CANVAS, 9 + L * 0.35);
}
/** A sailing ship under its winter cover, the masts through it. */
function ketchCovered(m) { covered(m); sails(m, m.roof, 9 + m.L * 0.35); }
/** A tarpaulin over a ridge from stem to stern. */
function covered({ s, L, side, rail, roof }) {
  const at = (t, o, y) => [t * L, o * side(t * L), rail(t * L) + y], T = [-0.97, -0.6, -0.2, 0.2, 0.6, 0.95], up = (t) => 1.35 * (1 - 0.5 * t * t);
  for (let i = 1; i < T.length; i++) {
    const [a, b] = [T[i - 1], T[i]];
    s.quad(at(a, -1.02, -0.15), at(b, -1.02, -0.15), at(b, 0, up(b)), at(a, 0, up(a)), roof); s.quad(at(a, 0, up(a)), at(b, 0, up(b)), at(b, 1.02, -0.15), at(a, 1.02, -0.15), roof);
  }
  for (const [t, d] of [[T[0], -1], [T.at(-1), 1]]) s.poly([at(t, -d * 1.02, -0.15), at(t, d * 1.02, -0.15), at(t, 0, up(t))], roof);
}
/** Bow and stern alike and nearly nothing on deck. */
function low(m) {
  const { L, B, deck, wall, roof, s } = m;
  const a = house(m, -L * 0.5, -L * 0.1, B * 0.5, deck(0), 1.5, wall, roof, { step: 1.1, over: 0.1 }); pipe(s, -L * 0.4, 0, a);
  hatch(s, L * 0.08, L * 0.42, B * 0.4, deck(0) - 0.35, wall); things(m, L * 0.1, L * 0.4, B * 0.4, deck(0) + 0.6);
}
/** A small coaster: white houses and funnel aft, hatches, mast with a derrick. */
function coaster(m) {
  const { s, L, B, deck, wall, roof } = m, y = deck(-L * 0.6), T = [[-0.24, 0.12], [0.18, 0.54]];
  const a = house(m, -L * 0.84, -L * 0.36, B * 0.64, y, 2.2, wall, roof, { step: 1.4 }), b = house(m, -L * 0.62, -L * 0.38, B * 0.6, a, 2, wall, roof, { step: 1, nose: 0.4 });
  funnel(s, -L * 0.72, a, 1.9, 0.42, m.floor, CREAM); s.beam([-L * 0.5, 0, b], [-L * 0.52, 0, b + 2.6], 0.07, 0.04, CREAM, 5);
  for (const [p, q] of T) { hatch(s, L * p, L * q, B * 0.5, deck(L * p), roof); things(m, L * p, L * q, B * 0.45, deck(L * p) + 0.95); }
  const u = L * 0.62, t = mast(s, u, deck(u), deck(u) + 5 + L * 0.2, CREAM, 0.13); stays(m, u, t, [-L * 0.4, 0, b]); s.beam([u - 0.3, 0, deck(u) + 1.5], [L * 0.1, 0, deck(u) + 3.6], 0.1, 0.07, CREAM, 6, true);
  rails(m, L * 0.66, L * 0.95, '#b9bdbb', 1.8);
}
/** The three-master at the west end. */
function threeMaster(m) {
  const { s, L, B, deck, rail, wall, roof } = m;
  house(m, -L * 0.8, -L * 0.5, B * 0.62, deck(-L * 0.6), 1.9, wall, roof, { step: 1.3 }); house(m, L * 0.02, L * 0.24, B * 0.45, deck(L * 0.1), 1.8, wall, roof, { step: 1.2 }); hatch(s, -L * 0.3, -L * 0.1, B * 0.4, deck(0) - 0.2, roof);
  for (const [u, h] of [[L * 0.52, 17], [-L * 0.03, 18], [-L * 0.55, 15.5]]) {
    stays(m, u, mast(s, u, deck(u), h, SPAR, 0.17), u > 0 ? [-L * 0.05, 0, 12] : undefined); // from the foremast to the main mast, clear of the houses
    s.beam([u - 0.3, 0, deck(u) + 2.6], [u - L * 0.38, 0, deck(u) + 2.9], 0.15, 0.11, CANVAS, 7, true);
  }
  s.beam([L * 0.8, 0, rail(L * 0.8)], [L + 8, 0, rail(L) + 1.8], 0.17, 0.08, SPAR, 7, true); things(m, L * 0.6, L * 0.85, B * 0.3, deck(L * 0.7)); rails(m, -L * 0.95, -L * 0.45, '#b9bdbb', 1.8);
}
/** The large one at the east end, bow to the west: decks in terracotta and green, a bright blue tarpaulin over the stern. */
function twoDecks(m) {
  const { s, L, B, deck, wall, roof } = m, y = deck(0);
  const a = house(m, -L * 0.62, L * 0.44, B * 0.74, y, 2.2, wall, ROSE, { step: 1.5, nose: 1 }), b = house(m, -L * 0.34, -L * 0.06, B * 0.6, a, 2.1, wall, roof, { step: 1.1 });
  s.box(L * 0.02, L * 0.26, -B * 0.42, B * 0.42, a, a + 0.5, roof, ROSE); funnel(s, -L * 0.44, a, 2.4, 0.5, TAR, CREAM); s.railing([[-L * 0.02, -B * 0.7], [L * 0.38, -B * 0.7], [L * 0.38, B * 0.7], [-L * 0.02, B * 0.7]], a, 1, CREAM, 1.8);
  stays(m, L * 0.6, mast(s, L * 0.6, deck(L * 0.6), 11, CREAM, 0.12), [-L * 0.08, 0, b]); s.beam([-L * 0.2, 0, b], [-L * 0.22, 0, b + 3], 0.07, 0.04, CREAM, 5);
  const edge = [-0.66, -0.76, -0.88, -0.98].map((t) => [t * L, m.side(t * L) * 0.94]), up = deck(-L * 0.8) + 1.7;
  s.prism([...edge.map(([u, v]) => [u, v]), ...edge.toReversed().map(([u, v]) => [u, -v])], m.rail(-L * 0.8) - 0.1, up, SKY, SKY);
}
