// The passenger boats at the east quay of Lilla Bommen, one along it and four bow on beside its jetties: three with a pale roof from end to end, one with a dark sun deck, and a small black one.
// Places, lengths, roofs and foredecks from the city's aerial photo of 2025, sides from photos of 2016 and 2019 (docs/reference/lilla-bommen-boats.md); heights are guesses. No names or liveries.
// Frame of a boat: u from its middle to the bow, v to port, y up from the water. Shared with boats.js, so no three.js here.
import { BLACK, CREAM, WOOD, ensign, funnel, hull, mast, ports, rails } from './ship-parts.js';

const WHITE = '#e6e8e4', BOOT = '#5f2b28', AWNING = '#cfd0c8', FELT = '#50565a', TEAK = '#7a4a30', DECKING = '#8d9190', GREEN = '#2f6a50', ORANGE = '#b0643a', RAIL = '#d5d8d6', RED = '#b8322a', RING = '#d9562c', SEAT = '#d8dad6', FENDER = '#23272a';
const GLASS = { hex: '#33454e', g: 0.9, lit: 0.4 };

/** Stern and bow [east, north], beam in m, how it is built, foredeck. */
const BOATS = [
  { stern: [-76.4, 587], bow: [-65.2, 557.6], beam: 6.8, draw: awned, deck: GREEN },
  { stern: [-91.8, 562], bow: [-62.3, 552.2], beam: 6.6, draw: awned, deck: GREEN },
  { stern: [-90.35, 549.65], bow: [-59.85, 541.05], beam: 6.6, draw: awned, deck: ORANGE },
  { stern: [-88.2, 540.3], bow: [-57.4, 530], beam: 6.6, draw: sunDeck, deck: GREEN },
  { stern: [-70, 502.8], bow: [-49.5, 497.6], beam: 5.4, draw: small, deck: DECKING, paint: BLACK },
].map((b) => {
  const [e0, n0] = b.stern, [e1, n1] = b.bow;
  return { ...b, e: (e0 + e1) / 2, n: (n0 + n1) / 2, angle: Math.atan2(n1 - n0, e1 - e0), half: Math.hypot(e1 - e0, n1 - n0) / 2 };
});
const SPEC = { deck: 2.1, bow: 1.4, stern: 0.35, hull: WHITE, boot: BOOT, transom: 0.22, bulwark: 0.7, fine: 2.4 };

/** Whether something at world x, z would lie in or right beside one of them: the small boats that boats.data.json has there give way. */
export const byPassengerBoats = (x, z) => BOATS.some((b) => {
  const p = x - b.e, q = -z - b.n, c = Math.cos(b.angle), k = Math.sin(b.angle);
  return Math.abs(p * c + q * k) < b.half + 3 && Math.abs(q * c - p * k) < b.beam / 2 + 2.6;
});
/** Outlines [east, north] at deck height. */
export const passengerOutlines = () => BOATS.map((b) => {
  const { side } = shape({ grid() {}, quad() {} }, b), c = Math.cos(b.angle), k = Math.sin(b.angle), us = Array.from({ length: 13 }, (_, i) => (i / 6 - 1) * b.half);
  return [...us.map((u) => [u, -side(u)]), ...us.slice(0, -1).reverse().map((u) => [u, side(u)])].map(([u, v]) => [b.e + u * c - v * k, b.n + u * k + v * c]);
});

const shape = (s, b) => hull(s, b.half, b.beam / 2, { ...SPEC, floor: b.deck, ...(b.paint && { hull: b.paint, deck: 1.7, bow: 1 }) });
const both = [-1, 1];

/** A deckhouse that follows the hull `inset` m inside its side, from u0 to u1, with a flat front; `under`: colour from below, for roofs over an open deck. Returns its half width at u. */
function cabin({ s, side }, u0, u1, inset, y0, y1, wall, roof, under = null) {
  const n = Math.max(3, Math.round((u1 - u0) / 1.6)), wide = (u) => Math.max(0.4, side(u) - inset), us = Array.from({ length: n + 1 }, (_, i) => u0 + ((u1 - u0) * i) / n);
  s.prism([...us.map((u) => [u, -wide(u)]), ...us.reverse().map((u) => [u, wide(u)])], y0, y1, wall, roof, under);
  return wide;
}
/** Panes on both long sides of a cabin, `step` apart. */
function windows(s, wide, u0, u1, step, gap, y0, y1) {
  const n = Math.round((u1 - u0) / step), w = (u1 - u0) / n;
  for (const d of both) for (let i = 0; i < n; i++) {
    const a = u0 + i * w + gap / 2, b = a + w - gap, [p, q] = d < 0 ? [a, b] : [b, a], v = (u) => d * (wide(u) + 0.035);
    s.quad([p, v(p), y0], [q, v(q), y0], [q, v(q), y1], [p, v(p), y1], GLASS);
  }
}
/** Panes across a flat front at u, w to both sides. */
function front(s, u, w, n, y0, y1) {
  for (let i = 0; i < n; i++) { const a = -w + (2 * w * i) / n + 0.08, b = -w + (2 * w * (i + 1)) / n - 0.08; s.quad([u + 0.035, a, y0], [u + 0.035, b, y0], [u + 0.035, b, y1], [u + 0.035, a, y1], GLASS); }
}
/** Railing along both sides of an upper deck, and across its after end. */
function guard(s, wide, u0, u1, y, k = RAIL) {
  const n = Math.round((u1 - u0) / 1.7), P = (i, d) => { const u = u0 + ((u1 - u0) * i) / n; return [u, d * wide(u), y]; }, up = ([u, v, z], h) => [u, v, z + h];
  for (const h of [0.5, 1]) s.beam(up(P(0, -1), h), up(P(0, 1), h), 0.025, 0.025, k, 3);
  for (const d of both) for (let i = 0; i <= n; i++) { s.beam(P(i, d), up(P(i, d), 1), 0.028, 0.028, k, 3); if (i < n) for (const h of [0.5, 1]) s.beam(up(P(i, d), h), up(P(i + 1, d), h), 0.025, 0.025, k, 3); }
}
/** Bench across the deck on side d, from v0 to v1 out from the middle, on two legs. */
function bench(s, u, d, v0, v1, y, k) {
  const box = (a, b, p, q, y0, y1, c) => s.box(a, b, Math.min(d * p, d * q), Math.max(d * p, d * q), y0, y1, c);
  box(u, u + 0.45, v0, v1, y + 0.38, y + 0.46, k);
  for (const v of [v0 + 0.2, v1 - 0.3]) box(u + 0.17, u + 0.27, v, v + 0.1, y - 0.02, y + 0.38, RAIL);
}
/** Lifebuoy on a rail, flat to the side d. */
function buoy(s, u, v, y, d) {
  const disc = (r, out, k) => s.poly(Array.from({ length: 10 }, (_, i) => { const a = (-d * i * Math.PI) / 5; return [u + Math.cos(a) * r, v + d * out, y + Math.sin(a) * r]; }), k);
  disc(0.38, 0.04, RING); disc(0.2, 0.06, WHITE);
}
/** What they have in common: hull, portholes, fenders, foredeck rail, mast and flag. */
function base(s, b) {
  const m = { s, glass: GLASS, L: b.half, ...shape(s, b) }, { L, side, rail, deck } = m;
  ports(m, -L * 0.6, L * 0.42, 2.4, 1.05, 0.16);
  for (const d of both) for (const t of [-0.55, -0.1, 0.35]) { const u = t * L, v = d * (side(u, 1) + 0.16); s.beam([u, v, 0.45], [u, v, 1.35], 0.15, 0.15, FENDER, 7, true); s.beam([u, v, 1.35], [u, d * side(u), rail(u)], 0.02, 0.02, FENDER, 3); }
  rails({ s, side, deck: (u) => rail(u) - 0.45 }, L * 0.66, L * 0.97, RAIL, 1.4);
  s.beam([L * 0.8, -0.45, deck(L * 0.8) + 0.25], [L * 0.8, 0.45, deck(L * 0.8) + 0.25], 0.28, 0.28, FENDER, 8, true); // windlass
  ensign(s, -L + 0.3, deck(-L) + 0.15);
  return m;
}

/** Tall windows round the after saloon, a white forward part with small ones, varnished wood on the upper deck and a pale roof over all of it. */
function awned(s, b) {
  const m = base(s, b), { L } = m, y = m.deck(0) - 0.05, up = y + 2.35, top = up + 2.25;
  const low = cabin(m, -L * 0.93, L * 0.6, 0.3, y, up, WHITE, DECKING); windows(s, low, -L * 0.9, -L * 0.05, 1.05, 0.16, y + 0.75, up - 0.3); windows(s, low, L * 0.02, L * 0.52, 2.2, 1.5, y + 1.05, up - 0.5);
  const wood = cabin(m, -L * 0.12, L * 0.36, 1.35, up - 0.1, top, TEAK, TEAK); windows(s, wood, -L * 0.1, L * 0.34, 1.5, 0.6, up + 0.85, top - 0.35);
  const roof = cabin(m, -L * 0.95, L * 0.37, 0.15, top, top + 0.14, AWNING, AWNING, AWNING);
  for (const d of both) for (let t = -0.9; t < 0.36; t += 0.14) { const u = t * L; s.beam([u, d * (roof(u) - 0.12), up], [u, d * (roof(u) - 0.12), top + 0.02], 0.04, 0.04, RAIL, 4); }
  guard(s, low, -L * 0.92, L * 0.36, up);
  wheelhouse(s, L, up, WOOD, AWNING);
  for (let u = -L * 0.82; u < -L * 0.2; u += 1.6) for (const d of both) bench(s, u, d, 0.5, Math.min(2.45, low(u) - 0.25), up, TEAK);
  for (const d of both) for (const t of [-0.5, 0.05]) buoy(s, t * L, d * low(t * L), up + 0.6, d);
  funnel(s, -L * 0.18, top, 2.5, 0.55, BLACK, RED); mast(s, L * 0.3, top, top + 4.2, RAIL, 0.08);
}
/** Two glazed white decks and a dark sun deck with white benches on top. */
function sunDeck(s, b) {
  const m = base(s, b), { L } = m, y = m.deck(0) - 0.05, up = y + 2.35, top = up + 2.15;
  const low = cabin(m, -L * 0.93, L * 0.62, 0.3, y, up, WHITE, DECKING); windows(s, low, -L * 0.88, L * 0.56, 1.7, 0.25, y + 0.8, up - 0.35);
  const high = cabin(m, -L * 0.5, L * 0.36, 0.75, up - 0.1, top, WHITE, FELT); windows(s, high, -L * 0.47, L * 0.34, 1.7, 0.25, up + 0.75, top - 0.35);
  const roof = cabin(m, -L * 0.95, L * 0.37, 0.2, top, top + 0.14, WHITE, FELT, WHITE);
  for (const d of both) for (const t of [-0.9, -0.76, -0.62]) s.beam([t * L, d * (roof(t * L) - 0.12), up], [t * L, d * (roof(t * L) - 0.12), top + 0.02], 0.045, 0.045, RAIL, 4);
  guard(s, low, -L * 0.92, -L * 0.52, up); guard(s, (u) => roof(u) - 0.1, -L * 0.93, L * 0.35, top + 0.14);
  wheelhouse(s, L, up, WHITE, FELT);
  for (let i = 0; i < 4; i++) for (const d of both) bench(s, -L * 0.12 + i * 1.15, d, 0.3, 2.2, top + 0.14, SEAT);
  for (const [u, v] of [[-0.7, 1.4], [-0.62, -1.5]]) s.beam([u * L, v, top + 0.48], [u * L + 1.3, v, top + 0.48], 0.36, 0.36, SEAT, 10, true); // life rafts in their drums
  for (const d of both) buoy(s, -L * 0.7, d * low(-L * 0.7), up + 0.6, d);
  funnel(s, -L * 0.24, top, 2.1, 0.5, BLACK, RED); mast(s, L * 0.32, top, top + 4, RAIL, 0.08);
}
function wheelhouse(s, L, up, wall, roof) {
  const u0 = L * 0.36, u1 = L * 0.55, w = 1.7, top = up + 2.6;
  s.prism([[u0, -w], [u1 - 0.5, -w], [u1, -w * 0.62], [u1, w * 0.62], [u1 - 0.5, w], [u0, w]], up - 0.1, top, wall, roof);
  windows(s, () => w, u0 + 0.2, u1 - 0.6, 1.05, 0.2, up + 1.15, top - 0.35); front(s, u1, w * 0.6, 3, up + 1.15, top - 0.35);
  s.box(u0 - 0.1, u1 + 0.3, -w - 0.2, w + 0.2, top, top + 0.12, roof);
  s.beam([u0 + 0.5, 0, top], [u0 + 0.5, 0, top + 0.7], 0.06, 0.06, RAIL, 5); s.box(u0 + 0.38, u0 + 0.62, -0.7, 0.7, top + 0.7, top + 0.85, CREAM); // radar
}
/** Black hull, one white saloon under a dark roof, wheelhouse in front of it. */
function small(s, b) {
  const m = base(s, b), { L } = m, y = m.deck(0) - 0.05, top = y + 2.2;
  const low = cabin(m, -L * 0.72, L * 0.3, 0.55, y, top, WHITE, FELT); windows(s, low, -L * 0.68, L * 0.26, 1.5, 0.35, y + 0.85, top - 0.4);
  cabin(m, -L * 0.88, L * 0.32, 0.4, top, top + 0.12, FELT, FELT, WHITE);
  const p = [[L * 0.28, -1.35], [L * 0.5, -1.35], [L * 0.54, -0.8], [L * 0.54, 0.8], [L * 0.5, 1.35], [L * 0.28, 1.35]]; s.prism(p, y, top + 0.55, WHITE, FELT);
  windows(s, () => 1.35, L * 0.3, L * 0.49, 0.95, 0.2, y + 1.4, top + 0.25); front(s, L * 0.54, 0.75, 2, y + 1.4, top + 0.25);
  for (const d of both) s.beam([-L * 0.86, d * low(-L * 0.86), y], [-L * 0.86, d * low(-L * 0.86), top + 0.02], 0.04, 0.04, RAIL, 4);
  for (const u of [-0.5, -0.2]) s.box(u * L, u * L + 1.2, -0.5, 0.5, top + 0.1, top + 0.4, SEAT);
  mast(s, L * 0.3, top + 0.5, top + 4, RAIL, 0.07);
}

function passengerBoats(s) {
  s.finish([WHITE, BLACK, RED, GREEN, WOOD, TEAK], 0.45);
  for (const b of BOATS) { s.at(b.e, b.n, b.angle); b.draw(s, b); }
  return passengerOutlines();
}

export const PASSENGER_BOATS = { name: 'Lilla Bommen, the passenger boats', e: -58, n: 572, build: passengerBoats, afloat: true };
