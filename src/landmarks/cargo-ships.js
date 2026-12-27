// Merchant ships of today: tankers, a ship for cars, a ship for containers (T61). They are built beside the ships of ships.js, with the same hull (ship-parts.js), out of the parts of core/landmark-kit.js.
// Length, width, place, colour of the deck and what stands on it: the city's aerial photo of 2023 (CC0). Everything seen from the side only is by eye. No names, no marks.
import * as THREE from 'three';
import { paint } from '../core/landmark-kit.js';
import { hull } from './ship-parts.js';

const gloss = (hex) => paint(hex, 'smooth');
const WHITE = gloss('#e9ebe9'), PALE = gloss('#cfd4d3'), DARK = gloss('#363c3f'), STEEL = gloss('#9aa3a5'), BOOT = gloss('#7a332f'), GLASS = paint('#2c3840', 'pane'), ORANGE = gloss('#d2642c'), YELLOW = gloss('#dcb548'), BLACK = gloss('#1d2123');

/** Pencils in the ship's own frame: u towards the bow, v to port, y up from the water. Middle, and the way of the bow, degrees from east to south. */
function frame(p, to, { x, z, turn }) {
  const a = (turn * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a), at = ([u, v, y]) => to(x + u * c + v * s, y, z + u * s - v * c);
  const minus = (a1, b) => a1.map((q, i) => q - b[i]), cross = (q, r) => [q[1] * r[2] - q[2] * r[1], q[2] * r[0] - q[0] * r[2], q[0] * r[1] - q[1] * r[0]];
  const o = {
    at,
    quad(q, r, t, w, hex) { p.tris([q, r, t, q, t, w].flatMap(at), hex); },
    /** As the one of the river's ships (features/landmarks-river.js): a smooth surface through rows of points. */
    grid(rows, colour, flip) {
      const world = rows.map((row) => row.map(at)), sum = rows.map((row) => row.map(() => [0, 0, 0])), byHex = new Map();
      for (let i = 0; i < rows.length - 1; i++) for (let j = 0; j < rows[0].length - 1; j++) for (const t of [[[i, j], [i, j + 1], [i + 1, j + 1]], [[i, j], [i + 1, j + 1], [i + 1, j]]]) {
        if (!flip) t.reverse();
        const [q, r, w] = t.map(([k, l]) => world[k][l]), n = cross(minus(r, q), minus(w, q));
        if (Math.hypot(...n) < 1e-9) continue;
        for (const [k, l] of t) for (let d = 0; d < 3; d++) sum[k][l][d] += n[d];
        const hex = colour(i, j);
        if (!byHex.has(hex)) byHex.set(hex, []);
        byHex.get(hex).push(...t);
      }
      for (const [hex, spots] of byHex) {
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.BufferAttribute(Float32Array.from(spots.flatMap(([k, l]) => world[k][l])), 3));
        g.setAttribute('normal', new THREE.BufferAttribute(Float32Array.from(spots.flatMap(([k, l]) => { const n = sum[k][l], long = Math.hypot(...n); return n.map((q) => q / long); })), 3));
        p.add(g, hex);
      }
    },
    /** Upright on an outline [[u, v], ...]. */
    prism(ring, y0, y1, hex, top = hex) {
      const w = ring.map(([u, v]) => at([u, v, 0])), y = [at([0, 0, y0])[1], at([0, 0, y1])[1]];
      p.prism(w.map((q) => [q[0], q[2]]), ...y, hex, top);
    },
    box(u0, u1, v0, v1, y0, y1, hex, top) { o.prism([[u0, v0], [u1, v0], [u1, v1], [u0, v1]], y0, y1, hex, top); },
    rod(q, r, w, hex, n = 5, end = w) { p.limb(at(q), at(r), w, end, hex, n); },
  };
  return o;
}

/** A row of windows as a dark band with white posts on the front and the sides of a house. */
function band(s, u0, u1, half, y, high = 0.9, step = 2.2) {
  s.box(u0 + 0.6, u1 + 0.05, -half - 0.05, half + 0.05, y, y + high, GLASS);
  for (let v = -half + step; v < half - 0.5; v += step) s.box(u1 - 0.1, u1 + 0.1, v - 0.35, v + 0.35, y - 0.05, y + high + 0.05, WHITE);
  for (let u = u0 + step; u < u1 - 0.5; u += step) for (const d of [-1, 1]) s.box(u - 0.5, u + 0.5, d * half - 0.1, d * half + 0.1, y - 0.05, y + high + 0.05, WHITE);
}

/** House, bridge with its wings, funnel and lifeboat at the stern. Returns how high the bridge is. */
function quarters(s, L, B, y, { floors = 4, u0 = -0.8 * L, long = 0.19 * L, trim = PALE }) {
  const half = B * 0.8, u1 = u0 + long;
  for (let k = 0; k < floors; k++) { const h = half - k * 0.35; s.box(u0 + k * 0.9, u1 - k * 0.25, -h, h, y + k * 2.8, y + (k + 1) * 2.8, WHITE, trim); band(s, u0 + k * 0.9, u1 - k * 0.25, h, y + k * 2.8 + 1.1); s.box(u0 + k * 0.9 - 0.8, u1 - k * 0.25 + 0.7, -h - 0.9, h + 0.9, y + (k + 1) * 2.8 - 0.12, y + (k + 1) * 2.8, trim); }
  const top = y + floors * 2.8, front = u1 - floors * 0.25;
  s.box(front - 6, front + 0.6, -half * 0.8, half * 0.8, top, top + 2.9, WHITE, trim);
  band(s, front - 6, front + 0.6, half * 0.8, top + 1.1, 1.3, 1.7);
  s.box(front - 4, front - 0.4, -B, B, top - 0.1, top + 1.1, WHITE, trim); // the wings, as wide as the ship
  s.rod([front - 3, 0, top + 2.9], [front - 3.4, 0, top + 10], 0.3, WHITE, 6, 0.12);
  for (const [h, w] of [[5.5, 2], [7.4, 1.3]]) s.box(front - 3.4, front - 3, -w, w, top + h, top + h + 0.25, WHITE);
  const f = u0 - 0.05 * L;
  s.box(f - 3, f + 2.4, -2, 2, y - 0.5, top + 0.5, trim); s.box(f - 2.7, f + 1.6, -1.6, 1.6, top + 0.5, top + 2.6, BLACK);
  for (const v of [-0.7, 0.7]) s.rod([f - 1, v, top + 2.4], [f - 1.2, v, top + 3.8], 0.3, DARK, 8);
  const b = -0.92 * L; // the closed boat on its slide
  s.rod([b + 3.4, -B * 0.35, y + 4.6], [b - 2.4, -B * 0.35, y + 2.4], 1.15, ORANGE, 8, 0.8);
  s.box(b - 2, b + 3.4, -B * 0.35 - 1.3, -B * 0.35 - 1.1, y, y + 3, WHITE); s.box(b - 2, b + 3.4, -B * 0.35 + 1.1, -B * 0.35 + 1.3, y, y + 3, WHITE);
  return top;
}

/** What lies on the bow: a windlass, bollards and a short mast. */
function foredeck(s, L, B, deck) {
  const y = deck(0.86 * L);
  s.rod([0.86 * L, 0, y - 0.3], [0.86 * L, 0, y + 8], 0.3, WHITE, 6, 0.14);
  for (const v of [-0.22, 0.22]) { s.rod([0.8 * L, v * B - 1, y + 0.7], [0.8 * L, v * B + 1, y + 0.7], 0.7, STEEL, 8); s.box(0.8 * L - 0.9, 0.8 * L + 0.9, v * B - 1.3, v * B + 1.3, y - 0.2, y + 0.35, STEEL); }
}

/** Two lines of rail along the deck. */
function rails(s, h, u0, u1, hex) {
  const n = Math.max(2, Math.round((u1 - u0) / 5));
  for (const d of [-1, 1]) for (let i = 0; i < n; i++) {
    const [a, b] = [i, i + 1].map((k) => { const u = u0 + ((u1 - u0) * k) / n; return [u, d * Math.max(0, h.side(u) - 0.25), h.deck(u)]; }), up = ([u, v, y], t) => [u, v, y + t];
    s.rod(a, up(a, 1.1), 0.05, hex, 3);
    for (const t of [0.55, 1.1]) s.rod(up(a, t), up(b, t), 0.035, hex, 3);
  }
}

/** Tanker: house at the stern, pipes and hatches on a coloured deck, a crane for the hoses in the middle, on some two long white tanks before it. `size`: length and width, m. */
export function tanker(p, to, ship) {
  const [L, B] = ship.size.map((v) => v / 2), s = frame(p, to, ship), small = L < 35, high = small ? 1.6 : 6.2, side = gloss(ship.hull), floor = gloss(ship.deck), lines = gloss(ship.pipes ?? '#b9bfbd');
  const h = hull(s, L, B, { deck: high, bow: small ? 1.6 : 3.2, stern: small ? 0.3 : 0.8, hull: side, boot: BOOT, floor, transom: 0.72, fine: 4.6, ...(small ? {} : { raised: [0.8, 2] }) });
  if (small) {
    s.box(-0.9 * L, -0.55 * L, -B * 0.7, B * 0.7, high, high + 2.6, WHITE, PALE); band(s, -0.9 * L, -0.55 * L, B * 0.7, high + 1.1);
    s.box(-0.78 * L, -0.58 * L, -B * 0.5, B * 0.5, high + 2.6, high + 5, WHITE, PALE); band(s, -0.78 * L, -0.58 * L, B * 0.5, high + 3.5, 1);
    s.box(-0.45 * L, 0.7 * L, -B * 0.55, B * 0.55, high, high + 0.8, STEEL, floor);
  } else quarters(s, L, B, high + 0.3, {});
  foredeck(s, L, B, h.deck);
  const u0 = small ? -0.4 * L : -0.56 * L, u1 = 0.7 * L, tanks = ship.tanks ?? [], open = (u) => !tanks.some(([a, b]) => u > a * L - 1 && u < b * L + 1);
  const y = high + (small ? 0.8 : 0);
  for (const v of small ? [0] : [-1.2, -0.6, 0, 0.6, 1.2]) s.rod([u0, v, y + 1.1], [u1, v, y + 1.1], v ? 0.18 : 0.28, lines, 6);
  for (let u = u0 + 3; u < u1; u += small ? 5 : 7.5) {
    s.box(u - 0.15, u + 0.15, -1.7, 1.7, y - 0.1, y + 0.9, STEEL);
    if (small || !open(u)) continue;
    for (const d of [-1, 1]) { // the stiffeners across the deck, a hatch and a pipe to each tank
      s.box(u - 0.2, u + 0.2, d * 2.2, d * Math.min(B * 0.92, h.side(u) - 0.3), y - 0.1, y + 0.45, floor);
      s.rod([u + 3.6, d * B * 0.45, y - 0.2], [u + 3.6, d * B * 0.45, y + 1], 0.75, lines, 8);
      s.rod([u + 2, d * 1.3, y + 0.7], [u + 2, d * B * 0.6, y + 0.7], 0.14, lines, 5);
    }
  }
  for (const [a, b] of tanks) for (const d of [-1, 1]) {
    const v = d * B * 0.42, r = B * 0.21, q = [a * L, v, y + r + 0.6], e = [b * L, v, y + r + 0.6];
    s.rod(q, e, r, WHITE, 14);
    for (const t of [0.1, 0.5, 0.9]) { const u = (a + (b - a) * t) * L; s.box(u - 0.5, u + 0.5, v - r * 0.8, v + r * 0.8, y - 0.1, y + r * 0.7, STEEL); }
  }
  if (!small) { // where the hoses are made fast, square to the ship, and the crane that lifts them
    for (let k = -2; k <= 2; k++) s.rod([k * 1.6, -B * 0.9, y + 1.5], [k * 1.6, B * 0.9, y + 1.5], 0.2, lines, 6);
    for (const d of [-1, 1]) s.box(-4.5, 4.5, d * B * 0.78 - 1, d * B * 0.78 + 1, y, y + 0.5, STEEL);
    s.rod([6, 2.6, y - 0.2], [6, 2.6, y + 9], 0.6, WHITE, 8); s.rod([6, 2.6, y + 8.6], [-9, 1.2, y + 10.4], 0.4, WHITE, 6, 0.22);
  }
  if (!small) rails(s, h, -0.55 * L, 0.78 * L, WHITE);
}

/** Ship for containers: house at the stern, before it bays across the deck. Returns the height on which these stand; the containers themselves are port-goods.js's. */
export function feeder(p, to, ship) {
  const [L, B] = ship.size.map((v) => v / 2), s = frame(p, to, ship), high = 6;
  const h = hull(s, L, B, { deck: high, bow: 3, stern: 0.6, hull: gloss(ship.hull), boot: BOOT, floor: gloss(ship.deck), transom: 0.85, fine: 4.4, raised: [0.78, 2.4] });
  quarters(s, L, B, high + 0.3, { floors: 5, u0: -0.84 * L, long: 0.13 * L });
  foredeck(s, L, B, h.deck);
  s.box(-0.66 * L, 0.6 * L, -B * 0.9, B * 0.9, high - 0.2, high + 1.5, gloss(ship.deck));
  rails(s, h, -0.65 * L, 0.74 * L, WHITE);
  return high + 1.5;
}

/** Ship for cars: a box with a rounded bow, 27 m high, the bridge near the bow, a flat white roof and the ramp from the stern to the quay. `ramp`: its foot on the quay, a point of `to`. */
export function carShip(p, to, ship) {
  const [L, B] = ship.size.map((v) => v / 2), s = frame(p, to, ship), TOP = 27, side = gloss(ship.hull), upper = WHITE;
  const h = hull(s, L, B, { deck: 9, bow: 0.8, stern: 0.4, hull: side, boot: BOOT, floor: DARK, transom: 0.9, fine: 9 });
  const half = (u) => Math.min(B * 0.98, h.side(u) + 0.4), bow = Array.from({ length: 12 }, (_, i) => { const u = (0.5 + (i / 11) * 0.46) * L; return [u, half(u)]; }), ring = [[-0.985 * L, -B * 0.98], ...bow.map(([u, v]) => [u, -v]), ...bow.reverse(), [-0.985 * L, B * 0.98]];
  s.prism(ring, 8.4, 12.5, side); s.prism(ring, 12.5, TOP, upper, WHITE);
  for (const d of [-1, 1]) for (let k = 0; k < 14; k++) { const u = -0.9 * L + k * 0.125 * L; if (u < 0.5 * L) for (const y of [15.5, 21]) s.box(u, u + 2.4, d * B * 0.98 - 0.04, d * B * 0.98 + 0.04, y, y + 0.9, DARK); } // air for the decks with cars
  for (const y of [12.4, 18.6, 24.4]) s.box(-0.985 * L - 0.1, 0.5 * L, -B * 0.98 - 0.1, B * 0.98 + 0.1, y, y + 0.14, PALE);
  // The casing along the middle, the bridge right across, behind it the funnel.
  s.box(-0.62 * L, 0.52 * L, -B * 0.5, B * 0.42, TOP, TOP + 2.6, WHITE, PALE);
  s.box(-0.72 * L, -0.5 * L, -B * 0.1, B * 0.55, TOP, TOP + 4.4, WHITE, PALE);
  s.box(0.56 * L, 0.66 * L, -B * 1.06, B * 1.06, TOP, TOP + 3.4, WHITE, PALE); band(s, 0.56 * L, 0.66 * L, B * 1.06, TOP + 1.5, 1.3, 2);
  s.rod([0.58 * L, 0, TOP + 3.4], [0.575 * L, 0, TOP + 12], 0.35, WHITE, 6, 0.14); s.box(0.57 * L, 0.585 * L, -2.4, 2.4, TOP + 8, TOP + 8.3, WHITE);
  s.box(-0.7 * L, -0.6 * L, B * 0.05, B * 0.42, TOP + 4.4, TOP + 9, side, BLACK);
  s.rod([0.79 * L, 0, TOP - 0.1], [0.79 * L, 0, TOP + 0.06], 1.9, YELLOW, 20); // where a helicopter may let down a rope
  for (const d of [-1, 1]) { s.rod([-0.86 * L, d * B * 0.8, TOP + 1.6], [-0.78 * L, d * B * 0.8, TOP + 1.6], 1.2, ORANGE, 8, 0.9); s.box(-0.88 * L, -0.76 * L, d * B * 0.8 - 0.2, d * B * 0.8 + 0.2, TOP, TOP + 0.8, WHITE); }
  rails(s, { side: half, deck: () => TOP }, -0.98 * L, 0.84 * L, WHITE);
  // The gate in the stern and its ramp, 9 m wide.
  s.box(-L - 0.12, -0.98 * L, -B * 0.62, B * 0.1, 2.4, 9.6, BLACK);
  const foot = ship.ramp, top = s.at([-L, -B * 0.26, 2.6]), way = [foot[0] - top[0], foot[2] - top[2]], long = Math.hypot(...way), n = [(-way[1] / long) * 4.5, (way[0] / long) * 4.5];
  const edge = ([a, b, c], d, up = 0) => [a + n[0] * d, b + up, c + n[1] * d];
  p.tris([edge(top, 1), edge(foot, 1), edge(foot, -1), edge(top, 1), edge(foot, -1), edge(top, -1), edge(top, -1, -0.5), edge(foot, -1, -0.2), edge(foot, 1, -0.2), edge(top, -1, -0.5), edge(foot, 1, -0.2), edge(top, 1, -0.5)].flat(), DARK);
  for (const d of [-1, 1]) for (const up of [0, 0.8]) p.limb(edge(top, d, up), edge(foot, d, up), 0.18, 0.18, STEEL, 4);
  for (const d of [-1, 1]) p.limb(s.at([-0.985 * L, -B * 0.26 + d * 4.6, 16]), edge(top.map((v, i) => v + (foot[i] - v) * 0.7), d), 0.07, 0.07, DARK, 3);
}
