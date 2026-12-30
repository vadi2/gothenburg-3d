// The ship "Eira" at Skeppsbron, south of Stenpiren. Outline, colours and what stands on deck are read off the aerial photos of 2021 and 2025; no picture from the quay was found, so
// every height is a guess, and so are the windows, the doors and all of the hull below its rail. See docs/reference/botanical-entrance-glasshouses.md, row 262.
// Drawn with the sculptor of landmarks-river.js: u points north-east to the round stern, -u to the sharp bow, -v to the quay, y up from the water.
import { DROP } from '../core/low-water.js';

const HULL = '#e6e7e3', BOTTOM = '#5d3a36', CAPPING = '#b9bcb9', RUBBER = '#8d918f', DECK = '#4c7088', ROOF = '#68747d', RIB = '#a9b1b4', WALL = '#dddfda', PANE = '#33424a', TARP = '#1d3056', DARK = '#23282b', WOOD = '#7d675c', PALE = '#c9c7bf', ROPE_POST = '#2b2e30';
const LONG = 19, HALF = 3.5, HOUSE = { u: [-8.3, 5.3], v: 2.72, floor: 1.35, eaves: 3.15 };
const range = (n) => Array.from({ length: n }, (_, i) => i);

/** Height of the deck along the ship, t from -1 at the bow to 1 at the stern; the bulwark stands on it. */
const sheer = (t) => 1.35 + (t < 0 ? 0.95 : 0.45) * t * t, RAIL = 0.62;
/** Where the side is at height y: how far along and how far out. */
export function side(t, y) {
  const h = Math.max(0, Math.min(1, y / (sheer(t) + RAIL))), a = Math.abs(t);
  return [t * (LONG - (t < 0 ? 1.3 : 2.2) * (1 - h)), HALF * (0.88 + 0.12 * h) * Math.max(0, t < 0 ? 1 - a ** (2.5 + 1.3 * h) : (1 - a ** (3 + 1.6 * h)) ** 0.62)];
}

function hull(s) {
  const T = range(29).map((i) => Math.sin(((i / 14 - 1) * Math.PI) / 2));
  const LEVELS = [() => -1.3, () => 0.18, (t) => sheer(t) * 0.55, (t) => sheer(t) - 0.22, (t) => sheer(t) - 0.06, (t) => sheer(t) + RAIL], PAINT = [BOTTOM, HULL, HULL, RUBBER, HULL];
  const at = (t, y, d, inner = 0) => { const [u, w] = side(t, y); return [u * (1 - inner * 0.008), d * Math.max(0, w - inner * 0.11), y]; };
  for (const d of [-1, 1]) {
    s.grid(LEVELS.map((f) => T.map((t) => at(t, f(t), d))), (r) => PAINT[r], d < 0);
    s.grid([(t) => sheer(t) - 0.05, (t) => sheer(t) + RAIL].map((f) => T.map((t) => at(t, f(t), d, 1))), () => WALL, d > 0); // the bulwark from the deck
    s.grid([0, 1].map((k) => T.map((t) => at(t, sheer(t) + RAIL, d, k * 1.4))), () => CAPPING, d < 0);
  }
  for (let i = 0; i + 1 < T.length; i++) {
    const [a, b] = [T[i], T[i + 1]].map((t) => { const [u, w] = side(t, sheer(t)); return [u, w - 0.05, sheer(t)]; });
    s.quad([a[0], -a[1], a[2]], [b[0], -b[1], b[2]], [b[0], b[1], b[2]], [a[0], a[1], a[2]], a[0] < -16.4 ? PALE : DECK);
  }
}

/** The long low house amidships, nearly as wide as the ship, and what lies on its roof. */
function house(s) {
  const { u: [a, b], v, floor, eaves } = HOUSE, ring = [[a, -v], [b, -v], [b, v], [a, v]];
  s.prism(ring, floor - 0.1, eaves, WALL, ROOF);
  s.windows(ring, floor + 0.75, floor + 1.4, PANE, { step: 1.55, gap: 0.75, out: 0.03 });
  s.box(a - 0.25, b + 0.25, -v - 0.28, v + 0.28, eaves, eaves + 0.12, CAPPING, ROOF);
  const R = eaves + 0.12;
  s.box(a, b, -0.09, 0.09, R, R + 0.09, RIB);
  for (const u of [-4.9, -1.5, 1.9]) s.box(u - 0.03, u + 0.03, -v - 0.2, v + 0.2, R, R + 0.03, RIB);
  for (const i of range(16)) { const p = (k, r) => [1.5 + r * Math.cos((k * Math.PI) / 8), 1.25 + r * Math.sin((k * Math.PI) / 8)]; s.beam([...p(i, 1), R + 0.08], [...p(i + 1, 1), R + 0.08], 0.09, 0.09, DARK, 5); } // a ring, of what is not to be seen
  s.box(-0.9, 1.5, -1.35, -0.75, R, R + 0.32, RIB); s.box(-2.6, -1.3, -0.75, -0.3, R, R + 0.25, RIB); s.box(-4.3, -3.5, 0.5, 2.2, R, R + 0.3, DARK);
  s.box(-7.9, -5.7, -0.2, 1.9, R, R + 0.55, ROOF, '#5b6970'); s.box(-6.1, -4.9, -2.2, -1.2, R, R + 0.4, WOOD);
  s.railing([[a, -v - 0.15], [b, -v - 0.15], [b, v + 0.15], [a, v + 0.15]], R, 0.95, WALL, 1.7);
}

export const PLACE = [-612.75, -202.1, 0.853]; // east, north, and the way the stern points, counter-clockwise from east
/** Builder of the ship: hull, deck, mast, gangways and ropes. */
export function eira(s) {
  s.at(...PLACE);
  s.finish([HULL, WALL], 0.4); s.finish([DECK, ROOF], 0.7); s.finish([TARP], 0.45);
  hull(s); house(s);
  // Towards the stern: a long hatch under blue sheets with a white ridge over it, and boxes of wood across the ship.
  s.box(5.7, 12.4, -1.7, 1.7, 1.3, 1.95, HULL, DECK);
  for (const v of [-1.6, 0.05]) s.box(5.75, 7.6, v, v + 1.55, 1.95, 2.06, TARP);
  s.beam([5.4, 0, 3.2], [16.2, 0, 2.95], 0.07, 0.07, HULL, 6); for (const u of [9, 12.5, 16.2]) { s.beam([u, 0, 1.4], [u, 0, 3.05], 0.05, 0.05, HULL, 6); s.beam([u, -2, 2.2], [u, 2, 2.2], 0.04, 0.04, HULL, 4); }
  s.box(13.3, 14.2, -1.9, 1.9, 1.5, 2.15, WOOD); s.box(14.9, 15.7, -0.9, 0.9, 1.6, 2.3, PALE);
  // Towards the bow: a small house, the windlass, and the mast at the front of the long house.
  s.box(-12.4, -10.1, -1.05, 1.15, 1.4, 3.15, HULL); s.box(-12.6, -9.9, -1.25, 1.35, 3.15, 3.25, PALE);
  s.windows([[-12.4, -1.05], [-10.1, -1.05], [-10.1, 1.15], [-12.4, 1.15]], 2.2, 2.85, PANE, { step: 1.1, gap: 0.5, out: 0.03 });
  s.beam([-15.6, -0.9, 2.45], [-15.6, 0.9, 2.45], 0.24, 0.24, DARK, 10, true); for (const v of [-0.95, 0.95]) s.box(-15.9, -15.3, v - 0.08, v + 0.08, 1.9, 2.75, DARK);
  s.beam([-9, 0, 1.4], [-9, 0, 13.4], 0.15, 0.07, HULL, 8, true); s.beam([-9, -1.6, 10.2], [-9, 1.6, 10.2], 0.05, 0.05, HULL, 6);
  for (const v of [-1, 1]) { s.rope([-9, v * 0.05, 12.8], [-6.6, v * 3.4, 2.1]); s.rope([-9, v * 0.05, 12.8], [-11.2, v * 2.95, 2.2]); }
  s.rope([-9, 0, 13.1], [-LONG + 0.4, 0, sheer(-1) + RAIL]); s.rope([-9, 0, 13.1], [16.2, 0, 3.05]);
  for (const v of [-1, 1]) for (const u of [-14.4, 14.6]) for (const o of [-0.22, 0.22]) s.beam([u + o, v * 1.35, 1.4], [u + o, v * 1.35, sheer(u / LONG) + 0.5], 0.1, 0.1, DARK, 8, true); // bollards
  // Two gangways, fenders, and ropes to bollards on the quay.
  const STONE = DROP + 0.38; // just above the raised stone along the quay's edge, on which the gangways rest
  for (const [u, wide] of [[6.8, 0.75], [-8.9, 0.55]]) {
    const rail = sheer(u / LONG) + RAIL + 0.03, high = (t) => STONE + (rail - STONE) * t, v = (t) => -5 + 1.75 * t;
    s.quad([u - wide, v(0), high(0)], [u + wide, v(0), high(0)], [u + wide, v(1), high(1)], [u - wide, v(1), high(1)], RUBBER, true);
    s.box(u - wide, u + wide, -5.4, -5, DROP - 0.2, DROP + 0.2, RUBBER); // a step up to it
    for (const d of [-wide, wide]) { s.beam([u + d, v(0), high(0) + 1], [u + d, v(1), high(1) + 1], 0.025, 0.025, CAPPING, 4); for (const t of [0, 0.5, 1]) s.beam([u + d, v(t), high(t)], [u + d, v(t), high(t) + 1], 0.025, 0.025, CAPPING, 4); }
  }
  for (const u of [-10, -4.5, 1, 6, 11]) { const v = -side(u / LONG, 9)[1] - 0.04; s.beam([u, v, 0.35], [u, v, 1.35], 0.19, 0.19, DARK, 8, true); s.rope([u, v, 1.35], [u, v, sheer(u / LONG) + RAIL]); }
  for (const [u, q] of [[15.6, 21.5], [14.6, 18.5], [-16.6, -22], [-15.2, -18.5]]) { s.beam([q, -5.4, DROP - 0.3], [q, -5.4, DROP + 0.5], 0.17, 0.21, ROPE_POST, 8, true); s.rope([u, -side(u / LONG, 9)[1], sheer(u / LONG) + RAIL], [q, -5.4, DROP + 0.4]); }
}
