// The three-masted ship of the 1700s at Pier 4, Eriksberg: a sailing copy built at the old yard nearby.
// Length, beam and height of the rig are published; place, heading, bowsprit and gangways are read off the city's aerial photo of
// 2021; hull, stern and rig follow photos. docs/reference/botanic-pool-ship-hotel.md says which, and what is assumed. No name on her.
//
// Drawn with the sculptor of landmarks-river.js: u points to the bow, v to port, y up from the water. No three.js or ctx here.
import { DROP } from '../core/low-water.js';
import { gangway } from './ship-parts.js';

const BOOT = '#cfcfc6', TAR = '#2a2928', SEAM = '#35302d', BOARDS = ['#5b534e', '#544c48', '#635a53', '#4e4743', '#5e5550'];
const BLUE = '#143d78', ROPE_BLUE = '#245a92', GOLD = '#ad8436', CARVED = '#8c6227', WHITE = '#e6e5de', OXBLOOD = '#6f2f2a', BROWN = '#30201a', IRON = '#23221f';
const PINE = '#8a6a45', SPAR = '#5f4a36', DECK = ['#6a5b4a', '#665745', '#6e5f4d'], CANVAS = ['#c9bea8', '#bcb09a', '#d1c7b3'], CREAM = '#cdbf9c';
const PANE = { hex: '#33424c', g: 1, lit: 0.55 }, LANTERN = { hex: '#ffe2ab', g: 0.05, lit: 1.3 };

const clamp = (x) => Math.max(0, Math.min(1, x)), smooth = (x) => { const c = clamp(x); return c * c * (3 - 2 * c); };
const chance = (a, b) => Math.abs(Math.sin(a * 12.9898 + b * 78.233) * 43758.5453) % 1;

// ---------- Shape of the hull ----------

const BEAM = 5.55;
/** Where stem and stern stand at height y. The stern leans out over the water. */
const stem = (y) => 18.3 + 2.2 * clamp(y / 5.5) ** 0.7, aft = (y) => 19.2 + 1.3 * clamp(y / 3) + 0.14 * Math.max(0, y - 3);
/** Point of the starboard or port side: t from -1 (stern) to 1 (bow), out from the middle. */
function hull(t, y) {
  const side = BEAM * (y < 2.6 ? 0.93 + 0.07 * clamp(y / 2.6) : 1 - 0.022 * (y - 2.6)), s = t > 0.1 ? (t - 0.1) / 0.9 : (0.1 - t) / 1.1;
  if (t > 0.1) return [t * stem(y), side * Math.max(0, 1 - s ** (2.2 + 1.4 * clamp(y / 5))) ** 0.62];
  const above = 1 - 0.3 * s * s, below = Math.max(0, 1 - s ** 3.5) ** 0.6; // full under the counter, fine at the waterline
  return [t * (t < 0 ? aft(y) : stem(y)), side * (below + (above - below) * smooth((y + 0.2) / 1.9))];
}
/** The hull's half width where the ship is `u` along, at height y. */
const wide = (u, y) => hull(u > 0 ? u / stem(y) : u / aft(y), y)[1];
/** The lower yellow moulding: lowest a little forward of the middle. */
const band = (u) => 3.95 + (u < 0 ? 1.0 * (u / 20) ** 2 : 0.6 * (u / 20) ** 2);
const RAIL = 0.68; // from that moulding to the one along the rail of the waist
/** Raised parts of the sides: from, to, height added. The later ones stand on the earlier. */
const QUARTER = [-21, -6, 0.95], POOP = [-21, -11.5, 0.85], FORE = [12.2, 19.6, 0.42];
const railAt = (u) => band(u) + RAIL + [QUARTER, POOP, FORE].reduce((h, [a, b, up]) => h + (u >= a && u <= b ? up : 0), 0);
/** Decks: from, to, height. */
const DECKS = [[-6, 12.2, 3.55], [-20.6, -6, 4.75], [12.2, 20.1, 4.55]];
const deckAt = (u) => DECKS.find(([a, b]) => u >= a && u <= b)[2];

// ---------- The rig ----------

// u, half height of the parts and half lengths of the yards. `yards`: [height, half length, furled sail].
const MASTS = [
  { u: 13.2, top: 15.3, cross: 26.4, cap: 31, truck: 35.8, thick: 0.4, yards: [[13.1, 10, 1], [19, 7.1, 1], [28, 4.2, 1]], channel: [6.6, 12.4, 3.15, 7] },
  { u: -2, top: 16.3, cross: 28, cap: 34.4, truck: 40.5, thick: 0.44, yards: [[14, 11, 1], [20.3, 7.8, 1], [30.2, 4.6, 1]], channel: [-10, -2.8, 3.25, 8] },
  { u: -12, top: 14.6, cross: 21.8, cap: 23.8, truck: 28, thick: 0.3, yards: [[12.9, 6.6, 0], [17.8, 4.8, 1]], channel: [-16.6, -12.6, 5.05, 5] },
];

/** The ship for the list of models in landmarks-river.js. Her middle lies 1.6 m further out than in the photo, as the map's pier is that much wider. */
export const THREE_MASTER = { name: 'Three-masted ship', e: -2858.7, n: -718.5, angle: (110.5 * Math.PI) / 180, afloat: true, build: threeMaster };
/** Where the gangways lead on board, and where they end on the pier. */
const GANGWAYS = [7, 0.2], FOOT = -9.9, PIER = DROP + 0.2;

function threeMaster(s) {
  const { e, n, angle } = THREE_MASTER;
  s.at(e, n, angle);
  s.finish([BLUE, ROPE_BLUE, GOLD, WHITE, OXBLOOD], 0.42); s.finish([CARVED], 0.5); s.finish([PINE, SPAR], 0.55); s.finish([TAR], 0.7);
  sides(s); decks(s); sternWorks(s); bowWorks(s);
  for (const m of MASTS) mast(s, m);
  stays(s); lateen(s); onDeck(s); alongside(s);
  s.at(0, 0, 0);
  const c = Math.cos(angle), k = Math.sin(angle), world = ([u, v]) => [e + u * c - v * k, n + u * k + v * c];
  const T = Array.from({ length: 21 }, (_, i) => i / 10 - 1), edge = (d) => T.map((t) => { const [u, w] = hull(t, 3); return [u, d * w]; });
  return [[...edge(-1), ...edge(1).reverse()], ...GANGWAYS.map((u) => [[u - 0.7, FOOT], [u + 0.7, FOOT], [u + 0.7, -5], [u - 0.7, -5]])].map((r) => r.map(world));
}

/** A rounded lump, for the carvings. */
function lump(s, u, v, y, ru, rv, ry, k, turn = 0) {
  const c = Math.cos(turn), q = Math.sin(turn), N = 7;
  s.grid(Array.from({ length: 5 }, (_, i) => { const a = (i / 4 - 0.5) * Math.PI; return Array.from({ length: N + 1 }, (_, j) => { const b = (j / N) * 2 * Math.PI, v1 = Math.cos(a) * Math.sin(b) * rv, y1 = Math.sin(a) * ry; return [u + Math.cos(a) * Math.cos(b) * ru, v + v1 * c - y1 * q, y + v1 * q + y1 * c]; }); }), () => k, true);
}
const chain = (s, p, r, k, n = 5) => { for (let i = 1; i < p.length; i++) s.beam(p[i - 1], p[i], r, r, k, n, true); };
/** Points on a line that hangs `sag` lower in the middle. */
const slack = (a, b, sag, n = 8) => Array.from({ length: n + 1 }, (_, i) => { const f = i / n; return a.map((x, q) => x + (b[q] - x) * f - (q === 2 ? 4 * sag * f * (1 - f) : 0)); });
const line = (s, p) => { for (let i = 1; i < p.length; i++) s.rope(p[i - 1], p[i]); };

/** Planked sides: white below, tarred at the waterline, bare boards, and the blue band between two yellow mouldings. */
function sides(s) {
  const T = Array.from({ length: 35 }, (_, i) => Math.sin(((i / 17 - 1) * Math.PI) / 2) * 0.55 + (i / 17 - 1) * 0.45), N = 8;
  const uOf = (t) => t * (t > 0 ? 20 : 20.5), low = (t) => band(uOf(t));
  const rows = [() => -1.2, () => 0.5, () => 1.55], paint = [() => BOOT, () => TAR];
  for (let i = 0; i < N; i++) {
    const f = (i + 1) / N;
    rows.push((t) => 1.55 + (low(t) - 1.55) * f - 0.03, (t) => 1.55 + (low(t) - 1.55) * f);
    paint.push((c) => BOARDS[Math.floor(chance(i + 1, Math.floor((c + (i % 3)) / 3)) * BOARDS.length)], () => SEAM);
  }
  rows.push((t) => low(t) + 0.13, (t) => low(t) + RAIL - 0.13, (t) => low(t) + RAIL); paint.push(() => GOLD, () => BLUE, () => GOLD);
  for (const d of [-1, 1]) {
    const at = (t, y, out = 0) => { const [u, w] = hull(t, y); return [u, d * Math.max(0, w + out), y]; };
    s.grid(rows.map((f) => T.map((t) => at(t, f(t), 0))), (r, c) => paint[r](c), d < 0);
    s.grid([(t) => low(t) - 0.5, (t) => low(t) + RAIL].map((f) => T.map((t) => at(t, f(t), -0.16))), () => OXBLOOD, d > 0);
    s.grid([-0.2, 0.06].map((o) => T.map((t) => at(t, low(t) + RAIL + 0.02, o))), () => GOLD, d > 0);
    // The two mouldings stand out from the boards.
    for (const y of [(t) => low(t) + 0.06, (t) => low(t) + RAIL - 0.05]) for (let i = 1; i < T.length; i++) s.beam(at(T[i - 1], y(T[i - 1]), 0.02), at(T[i], y(T[i]), 0.02), 0.07, 0.07, GOLD, 4);
    // Blue sides of the raised decks, each with its own moulding, scrolled down at the forward end.
    let below = (u) => band(u) + RAIL;
    for (const [part, [a, b, up]] of [QUARTER, POOP].entries()) {
      const n = Math.round((b - a) / 1.5), us = Array.from({ length: n + 1 }, (_, i) => a + 0.4 + ((b - a - 0.4) * i) / n), base = below, top = (u) => base(u) + up * smooth((b - u) / 0.9 + 0.25);
      const P = (u, y, o) => [u, d * (wide(u, y) + o), y];
      s.grid([base, top].map((f) => us.map((u) => P(u, f(u), 0))), () => BLUE, d < 0);
      s.grid([base, top].map((f) => us.map((u) => P(u, f(u), -0.16))), () => OXBLOOD, d > 0);
      s.grid([-0.18, 0.02].map((o) => us.map((u) => P(u, top(u), o))), () => GOLD, d > 0);
      for (let i = 1; i <= n; i++) s.beam(P(us[i - 1], top(us[i - 1]), 0.02), P(us[i], top(us[i]), 0.02), 0.075, 0.075, GOLD, 5);
      if (part) for (let u = -19.6; u < -13; u += 1.3) scroll(s, (x, y) => P(u + x, base(u) + 0.42 + y, 0.02), 0.42, u % 2 > -1 ? 1 : -1, 0.022); // gilded scrolls on the upper strip
      below = (u) => base(u) + up;
    }
    const nose = [12.2, 13.5, 15, 16.5, 17.8, 18.8, 19.5], strip = (h, o = 0) => nose.map((u) => { const y = band(u) + RAIL + h; return [u, d * Math.max(0, wide(u, y) + o), y]; }), top = strip(FORE[2]);
    s.grid([strip(0), top], () => BLUE, d < 0); s.grid([strip(0, -0.16), strip(FORE[2], -0.16)], () => OXBLOOD, d > 0); s.grid([strip(FORE[2], -0.18), top], () => GOLD, d > 0);
    for (let i = 1; i < nose.length; i++) s.beam(top[i - 1], top[i], 0.08, 0.08, GOLD, 5);
    // Gun ports with their lids up, and the upright skids between them.
    for (const u of [4.6, 2.7, 0.8, -1.1]) {
      const y = band(u) - 1.15, P = (x, z, o) => [u + x * d, d * (wide(u + x * d, z) + o), z];
      s.quad(P(0.36, y, 0.03), P(-0.36, y, 0.03), P(-0.36, y + 0.66, 0.03), P(0.36, y + 0.66, 0.03), TAR);
      const lid = [P(0.4, y + 0.7, 0.04), P(-0.4, y + 0.7, 0.04), P(-0.4, y + 1.05, 0.62), P(0.4, y + 1.05, 0.62)];
      s.quad(...lid, BOARDS[2], true); s.beam(lid[2], lid[3], 0.04, 0.04, SEAM, 4);
      s.beam([u, d * (wide(u, y + 0.3) - 0.2), y + 0.3], [u, d * (wide(u, y + 0.3) + 0.35), y + 0.34], 0.13, 0.1, IRON, 7, true);
    }
    for (const u of [1.75, -0.15]) chain(s, [0.6, 1.5, 2.5, 3.2, band(u)].map((y) => [u, d * (wide(u, y) + 0.05), y]), 0.09, TAR, 4);
  }
}

/** A gilded S-shaped scroll on a surface `at(x, y)`. */
function scroll(s, at, size, way, r = 0.03) {
  const p = Array.from({ length: 11 }, (_, i) => { const a = (i / 10) * 2.2 * Math.PI, q = size * (1 - i / 13); return at(way * (size - q * Math.cos(a) * 0.9), q * Math.sin(a) * 0.45); });
  chain(s, p, r, GOLD, 4);
}

/** Planked decks, bulkheads where one is higher than the next, red-brown rails. */
function decks(s) {
  for (const [a, b, y] of DECKS) {
    const n = Math.ceil((b - a) / 2.6), L = 0.28, m = Math.ceil(BEAM / L);
    for (let i = 0; i < n; i++) {
      const u0 = a + ((b - a) * i) / n, u1 = a + ((b - a) * (i + 1)) / n, w0 = Math.max(0, wide(Math.max(-20.4, u0), y) - 0.1), w1 = Math.max(0, wide(u1, y) - 0.1 - Math.max(0, u1 - 19.5) * 0.4), on = (u, w, v) => [u, Math.max(-w, Math.min(w, v)), y];
      for (let k = -m; k < m; k++) { const v = k * L; if (Math.max(w0, w1) > (k < 0 ? -v - L : v)) s.quad(on(u0, w0, v), on(u1, w1, v), on(u1, w1, v + L), on(u0, w0, v + L), DECK[(k * k * 5 + k + (i >> 1) * 2 + 99) % 3]); }
    }
  }
  // Front of the quarterdeck: a cream wall with doors and windows, and the step up to the forecastle.
  const w = wide(-6, 4.5) - 0.12, U = -5.98;
  const wall = (v0, v1, y0, y1, k, o = 0) => s.quad([U + o, v0, y0], [U + o, v1, y0], [U + o, v1, y1], [U + o, v0, y1], k);
  wall(-w, w, 3.5, 4.75, CREAM); for (const v of [-3.2, -1.1, 1.1, 3.2]) { wall(v - 0.55, v + 0.55, 3.6, 4.6, SPAR, 0.02); wall(v - 0.42, v + 0.42, 4.05, 4.5, PANE, 0.04); }
  const f = wide(12.2, 4.4) - 0.12; s.quad([12.2, f, 3.5], [12.2, -f, 3.5], [12.2, -f, 4.55], [12.2, f, 4.55], OXBLOOD);
  // Rails: stout posts with a hand rail, along the quarterdeck and the poop, and across their forward ends.
  const fence = (p, h) => { for (const q of p) s.beam(q, [q[0], q[1], q[2] + h], 0.075, 0.06, OXBLOOD, 4); for (let i = 1; i < p.length; i++) s.beam([p[i - 1][0], p[i - 1][1], p[i - 1][2] + h], [p[i][0], p[i][1], p[i][2] + h], 0.065, 0.065, OXBLOOD, 4); };
  const run = (a, b, step, d, h) => fence(Array.from({ length: Math.round((b - a) / step) + 1 }, (_, i) => { const u = a + i * step, y = railAt(u); return [u, d * (wide(u, y) - 0.09), y]; }), h);
  for (const d of [-1, 1]) {
    run(-20.4, -12, 1.4, d, 0.5); run(-11.2, -7.2, 1, d, 0.75); run(12.6, 18, 0.9, d, 0.5);
  }
  run(-5.5, 11.5, 1.7, 1, 0.42); for (const [a, b] of [[-5.5, -0.55], [0.95, 6.25], [7.75, 11.5]]) run(a, b, (b - a) / 3, -1, 0.42); // open where the gangways come on board
  for (const [u, y, h] of [[-6.1, 4.75, 1.05], [12.4, 4.55, 0.95]]) { const k = wide(u, y) - 0.3; fence(Array.from({ length: 9 }, (_, i) => [u, -k + (k * i) / 4, y]), h); }
}

/** The stern: tarred below, blue above, a row of windows, an open gallery, a carved and gilded top, two lanterns. */
function sternWorks(s) {
  const at = (v, y, o = 0) => [-aft(y) - o, v, y], half = (y) => wide(-aft(y), y);
  const face = (v0, v1, y0, y1, k, o = 0.02) => s.quad(at(v1, y0, o), at(v0, y0, o), at(v0, y1, o), at(v1, y1, o), k);
  const strip = (y0, y1, k, o = 0) => s.quad(at(half(y0), y0, o), at(-half(y0), y0, o), at(-half(y1), y1, o), at(half(y1), y1, o), k);
  for (const [y0, y1, k] of [[-1.2, 0.4, BOOT], [0.4, 0.9, BOOT], [0.9, 1.5, BOOT], [1.5, 3, BROWN], [3, 4.05, BLUE], [4.05, 5.5, BLUE]]) strip(y0, y1, k);
  const bar = (y, r = 0.08, k = GOLD) => s.beam(at(half(y) + 0.1, y, 0.03), at(-half(y) - 0.1, y, 0.03), r, r, k, 5);
  for (const y of [1.5, 3, 4.05, 5.5]) bar(y);
  // Rudder, with the dark casing where it goes up into the counter.
  s.box(-20.4, -19.1, -0.16, 0.16, -1.2, 1.2, WHITE); s.box(-21.1, -19.9, -0.42, 0.42, 1.2, 2.9, TAR);
  for (const d of [-1, 1]) for (let i = 0; i < 4; i++) chain(s, slack(at(d * (0.65 + i * 0.12), 2.8 - i * 0.05, 0.02), at(d * (3.1 - i * 0.1), 2.8 - i * 0.05, 0.02), 0.25 + i * 0.22, 8), 0.05, '#42261c', 4); // carved drapery, almost black
  // Carved scrolls round a wreath, and seven windows in white frames.
  for (const d of [-1, 1]) for (const [v, q] of [[0.85, 0.36], [1.7, 0.46], [2.75, 0.34]]) scroll(s, (x, y) => at(d * (v + x * 0.8), 3.52 + y, 0.05), q, q > 0.4 ? 1 : -1, 0.045);
  s.beam(at(0, 3.52, 0), at(0, 3.52, 0.12), 0.36, 0.33, CARVED, 12, true); s.beam(at(0, 3.52, 0.1), at(0, 3.52, 0.14), 0.2, 0.18, IRON, 10);
  const window = (P, w, h) => { // P(x, y, out): lower middle
    const q = (x0, x1, y0, y1, k, o) => s.quad(P(x0, y0, o), P(x1, y0, o), P(x1, y1, o), P(x0, y1, o), k);
    q(-w, w, 0, h, WHITE, 0.03); q(-w + 0.06, w - 0.06, 0.06, h - 0.06, PANE, 0.05);
    for (const x of [-w / 3, w / 3]) q(x - 0.016, x + 0.016, 0.06, h - 0.06, WHITE, 0.06); for (const y of [h / 3, (2 * h) / 3]) q(-w + 0.06, w - 0.06, y - 0.016, y + 0.016, WHITE, 0.06);
  };
  for (let i = -3; i <= 3; i++) window((x, y, o) => at(i * 1.03 - x, 4.16 + y, o), 0.33, 0.86);
  // Open gallery: white balusters, a white wall with doors and windows a step in, posts, all in a yellow frame.
  const g0 = 5.5, g1 = 6.3, g2 = 7.45, inside = 0.95, hg = (y) => half(y) - 0.18;
  const back = (v0, v1, y0, y1, k, o = 0) => s.quad([-aft(6) + inside - o, v1, y0], [-aft(6) + inside - o, v0, y0], [-aft(6) + inside - o, v0, y1], [-aft(6) + inside - o, v1, y1], k);
  back(-hg(6), hg(6), g0, g2 + 0.2, WHITE);
  for (const v of [-2.3, -0.75, 0.75, 2.3]) { back(v - 0.42, v + 0.42, g0 + 0.05, g2 - 0.15, SPAR, 0.02); back(v - 0.3, v + 0.3, g0 + 0.75, g2 - 0.3, PANE, 0.04); }
  s.quad(at(hg(g0), g0), at(-hg(g0), g0), [-aft(6) + inside, -hg(6), g0], [-aft(6) + inside, hg(6), g0], DECK[0]);
  s.quad([-aft(6) + inside, hg(6), g2 + 0.12], [-aft(6) + inside, -hg(6), g2 + 0.12], at(-hg(g2), g2 + 0.12), at(hg(g2), g2 + 0.12), WHITE);
  for (let v = -hg(g0); v <= hg(g0) + 0.01; v += hg(g0) / 15) s.beam(at(v, g0 + 0.05, -0.04), at(v, g1, -0.04), 0.05, 0.035, WHITE, 4);
  bar(g1, 0.07); for (const v of [-1.55, 1.55]) s.box(-aft(6.9) + 0.02, -aft(6.9) + 0.22, v - 0.13, v + 0.13, g1, g2 + 0.1, WHITE);
  // Sides of the gallery, and the blue top with its curved edge.
  for (const d of [-1, 1]) {
    const v = d * half(6.4), c = [[-aft(6) + inside, v, g0], at(v, g0), at(d * half(g2), g2 + 0.2), [-aft(6) + inside, d * half(g2), g2 + 0.2]];
    s.quad(...c, BLUE, true);
    chain(s, [[0, g1], [0.03, 6.9], [0.32, 7.25], [0.95, g2]].map(([x, y]) => at(d * (half(y) - 0.12 - x), y, 0.03)), 0.08, GOLD);
    s.quad(...(d > 0 ? [at(d * half(g1), g1), at(d * (half(g1) - 0.18), g1), at(d * (half(g2) - 0.95), g2 + 0.03), at(d * half(g2), g2 + 0.03)] : [at(d * (half(g1) - 0.18), g1), at(d * half(g1), g1), at(d * half(g2), g2 + 0.03), at(d * (half(g2) - 0.95), g2 + 0.03)]), BLUE);
  }
  const crest = (f) => 8.15 + 0.85 * smooth((1 - Math.abs(f)) / 0.75) + 0.35 * smooth((0.24 - Math.abs(f)) / 0.2), M = 16, F = Array.from({ length: M + 1 }, (_, i) => 1 - (2 * i) / M), V = half(g2) + 0.05;
  for (const [o, flip] of [[0, false], [-0.3, true]]) s.grid([() => g2, crest].map((f) => F.map((x) => at(x * V, f(x), o))), () => BLUE, !flip);
  for (let i = 1; i <= M; i++) { const a = at(F[i - 1] * V, crest(F[i - 1])), b = at(F[i] * V, crest(F[i])); s.beam([a[0] + 0.12, a[1], a[2]], [b[0] + 0.12, b[1], b[2]], 0.17, 0.17, GOLD, 6, true); }
  bar(g2, 0.09);
  // Gilded figures: a mask in the middle, two reclining ones beside it, a tall scroll figure at each corner.
  const put = (v, y, rv, ry, turn = 0, o = 0.06) => { const [u] = at(v, y, o); lump(s, u, v, y, 0.16, rv, ry, CARVED, turn); };
  put(0, 8.75, 0.3, 0.48); put(0, 9.28, 0.2, 0.18); for (const d of [-1, 1]) {
    put(d * 0.42, 8.62, 0.2, 0.42, d * 0.5); put(d * 1.35, 8.22, 0.6, 0.2, -d * 0.35); put(d * 1.0, 8.55, 0.2, 0.22); put(d * 1.95, 8.0, 0.42, 0.15, d * 0.2); put(d * 1.5, 8.5, 0.35, 0.1, d * 0.9);
    const w = half(7) + 0.02;
    // Corner: a bearded head over a garland that ends in two volutes.
    put(d * w, 7.98, 0.19, 0.24, 0, 0.1); put(d * w, 7.72, 0.13, 0.18, 0, 0.14); put(d * (w - 0.02), 8.2, 0.26, 0.12, 0, 0.04); for (const x of [-0.2, 0.2]) put(d * (w + x), 7.92, 0.09, 0.26, d * x, 0.02);
    for (let i = 0; i < 6; i++) put(d * (w + 0.07 * Math.sin(i * 1.9)), 7.45 - i * 0.15, 0.17 - i * 0.008, 0.11, i % 2 ? 0.5 : -0.5, 0.08);
    for (const [y, z] of [[6.42, 0.3], [7.5, 0.2]]) chain(s, Array.from({ length: 10 }, (_, i) => { const a = i * 0.75, q = z * (1 - i / 11); return at(d * (w + 0.06 + Math.cos(a) * q), y + Math.sin(a) * q, 0.06); }), 0.06, GOLD, 5);
    // Lantern on an iron bracket.
    const L = [-aft(8) - 0.35, d * 2.75, 8.75]; s.beam([L[0] + 0.5, L[1], 8.1], L, 0.04, 0.04, IRON, 4);
    s.beam(L, [L[0], L[1], 9.3], 0.13, 0.24, LANTERN, 6); s.beam([L[0], L[1], 9.3], [L[0], L[1], 9.55], 0.28, 0.05, IRON, 6); s.beam([L[0], L[1], 9.55], [L[0], L[1], 9.75], 0.05, 0.02, IRON, 4);
    s.lamp(L[0], L[1], 9, -1, 0, true);
    // Quarter gallery: two windows and a balustrade on the side of the ship, over a carved bracket.
    const u0 = -20.9, u1 = -18.5, y0 = 3.05, y1 = 6.35, out = 0.5, P = (u, y, o) => { const x = u === u0 ? -aft(y) - 0.03 : u; return [x, d * (wide(x, y) + o), y]; }, q = (a, b, ya, yb, k, o = out) => { const c = [P(a, ya, o), P(b, ya, o), P(b, yb, o), P(a, yb, o)]; s.quad(...(d > 0 ? c.reverse() : c), k); };
    q(u0, u1, y0, 4.05, BLUE); q(u0, u1, 4.05, 5.5, BLUE); q(u0, u1, 5.5, y1, WHITE);
    for (const y of [4.05, 5.5, y1]) s.beam(P(u0, y, out + 0.02), P(u1, y, out + 0.02), 0.07, 0.07, GOLD, 4);
    s.quad(P(u1, y0, 0), P(u1, y0, out), P(u1, y1, out), P(u1, y1, 0), BLUE, true); s.quad(P(u0, y0, -0.1), P(u0, y0, out), P(u0, y1, out), P(u0, y1, -0.1), BLUE, true);
    s.quad(P(u0, y1, 0), P(u1, y1, 0), P(u1, y1, out), P(u0, y1, out), WHITE, true);
    s.quad(P(u0, y0, out), P(u1, y0, out), P(u1 - 0.4, y0 - 1, 0), P(u0 + 0.7, y0 - 1, 0), CARVED, true); s.tri(P(u1, y0, out), P(u1, y0, 0), P(u1 - 0.4, y0 - 1, 0), CARVED, true); s.tri(P(u0, y0, out), P(u0, y0, 0), P(u0 + 0.7, y0 - 1, 0), CARVED, true);
    for (const [y, z] of [[y0, 4.05], [4.05, 5.5], [5.5, y1]]) s.beam(P(u0, y, out + 0.01), P(u0, z, out + 0.01), 0.065, 0.065, GOLD, 4); // yellow edge down the corner
    for (const u of [-20.25, -19.15]) window((x, y, o) => P(u - d * x, 4.2 + y, out + o), 0.42, 1.05);
    for (let u = u0 + 0.1; u < u1; u += 0.22) q(u, u + 0.09, 5.62, y1 - 0.1, '#8d8f8c', out + 0.02);
  }
  // Ensign in blue and yellow on its staff, two tails, hanging in folds.
  const foot = [-22, 0, 9.2], tip = [-23.2, 0, 14.4], up = (f) => foot.map((x, q) => x + (tip[q] - x) * f); s.beam(foot, tip, 0.07, 0.045, SPAR, 6, true); lump(s, ...tip, 0.09, 0.09, 0.09, GOLD);
  const C = 9, R = 6, cloth = Array.from({ length: R + 1 }, (_, r) => Array.from({ length: C + 1 }, (_, c) => { const f = c / C, h = r / R, top = up(0.98), low = up(0.55), v = Math.sin(f * 9 + h * 1.5) * 0.2 * f ** 0.5; return [low[0] + (top[0] - low[0]) * h - f * 1.35, v, low[2] + (top[2] - low[2]) * h - f * 1.9 - (c === C && (r === 3) ? -0.5 : 0)]; }));
  const hue = (r, c) => (c === 3 || r === 3 || r === 2 ? '#e8bd2c' : '#1d55a5');
  s.grid(cloth, hue, false); s.grid(cloth.map((r) => r.map(([u, v, y]) => [u, v + 0.02, y])), hue, true);
}

/** The bow: stem, the gilded lion, blue head ropes, catheads with the anchors, and the bowsprit with its two yards. */
function bowWorks(s) {
  const knee = [[18.2, -0.6], [19.2, 1], [20.3, 2.4], [21.2, 3.4], [21.3, 4.2], [20.4, 4.3], [19.2, 3.4], [18.4, 1.4]];
  for (const d of [-1, 1]) { const p = knee.map(([u, y]) => [u, d * 0.16, y]); s.poly(d > 0 ? [p[0], ...p.slice(1).reverse()] : p, TAR); }
  for (let i = 0; i < 5; i++) { const [a, b] = [knee[i], knee[i + 1]]; s.quad([a[0], -0.16, a[1]], [a[0], 0.16, a[1]], [b[0], 0.16, b[1]], [b[0], -0.16, b[1]], TAR, true); }
  // The lion stands upright against the stem, forepaws on its chest, in a full mane and a crown.
  for (const [u, y, ru, rv, ry, k] of [[21.3, 3.55, 0.3, 0.25, 0.7, CARVED], [21.42, 4.35, 0.36, 0.31, 0.5, CARVED], [21.68, 5.12, 0.27, 0.23, 0.27, GOLD], [21.93, 5.0, 0.2, 0.13, 0.12, GOLD], [21.86, 4.86, 0.15, 0.1, 0.07, CARVED], [21.6, 5.42, 0.2, 0.22, 0.08, GOLD]]) lump(s, u, 0, y, ru, rv, ry, k);
  for (let i = 0; i < 5; i++) { const a = (i / 5) * 2 * Math.PI; s.beam([21.6 + Math.cos(a) * 0.15, Math.sin(a) * 0.16, 5.44], [21.6 + Math.cos(a) * 0.19, Math.sin(a) * 0.2, 5.66], 0.05, 0.02, GOLD, 4); }
  for (let ring = 0; ring < 3; ring++) for (let i = 0; i < 9; i++) { const a = (i / 9 + ring * 0.055) * 2 * Math.PI, q = 0.3 + ring * 0.05; lump(s, 21.52 - ring * 0.07, Math.sin(a) * q, 5.02 - ring * 0.2 + Math.cos(a) * q * 0.85, 0.13, 0.085, 0.17, (i + ring) % 2 ? CARVED : GOLD, -a); }
  for (const d of [-1, 1]) {
    chain(s, [[21.45, 0.3, 4.55], [21.72, 0.36, 4.2], [21.85, 0.2, 4.32]].map(([u, v, y]) => [u, d * v, y]), 0.1, CARVED, 6); lump(s, 21.88, d * 0.17, 4.36, 0.12, 0.1, 0.09, GOLD);
    lump(s, 21.38, d * 0.22, 3.2, 0.27, 0.14, 0.32, CARVED); chain(s, [[21.55, 0.24, 3.1], [21.42, 0.26, 2.6], [21.0, 0.22, 2.25]].map(([u, v, y]) => [u, d * v, y]), 0.09, CARVED, 6); lump(s, 21.02, d * 0.22, 2.16, 0.18, 0.1, 0.08, GOLD);
    // Four blue ropes as thick as an arm sweep from the lion back under the cathead.
    for (let i = 0; i < 4; i++) { const a = [20.9, d * 0.3, 3.75 + i * 0.12], u = 14.6 + i * 0.25, y = 4.35, b = [u, d * (wide(u, y) + 0.1), y]; chain(s, slack(a, b, 1.75 - i * 0.42, 10).map(([x, v, z]) => [x, d * Math.max(Math.abs(v), wide(Math.min(x, stem(z) - 0.05), z) + 0.1), z]), 0.075, ROPE_BLUE); }
    const c0 = [15.6, d * (wide(15.6, 5) - 0.3), 5.0], c1 = [17, d * (wide(15.6, 5) + 1.5), 5.35]; s.beam(c0, c1, 0.17, 0.15, SPAR, 4); s.beam(c1, [c1[0] + 0.06, c1[1] + d * 0.08, c1[2]], 0.2, 0.2, CARVED, 6);
    // Anchor: wooden stock, iron shank and arms, lashed along the side under the cathead.
    const y = 3.4, A = (u, o, z) => [u, d * (wide(u, z) + o), z]; s.beam(A(15.4, 0.25, y + 0.9), A(12.6, 0.25, y + 0.35), 0.08, 0.1, IRON, 6, true);
    s.beam(A(15.1, 0.32, y + 1.9), A(15.2, 0.32, y - 0.2), 0.12, 0.12, BOARDS[3], 4); chain(s, [A(13.1, 0.2, y + 1.25), A(12.6, 0.27, y + 0.9), A(12.45, 0.27, y + 0.35), A(12.8, 0.27, y - 0.25), A(13.4, 0.2, y - 0.5)], 0.08, IRON);
    line(s, [c1, A(15.4, 0.25, y + 0.9)]); s.beam([18.7, d * wide(18.7, 3.1), 3.1], [18.9, d * (wide(18.7, 3.1) + 0.06), 3.1], 0.2, 0.2, IRON, 8);
    // Boomkin over the head.
    s.beam([19.2, d * 0.7, 4.7], [22.6, d * 2.7, 4.3], 0.11, 0.07, SPAR, 5, true);
  }
  const root = [16.8, 0, 5.1], end = [27.6, 0, 11.6], tip = [32.8, 0, 14.4], on = (f) => root.map((x, q) => x + (end[q] - x) * f);
  s.beam(root, end, 0.36, 0.25, PINE, 10, true); s.beam(on(0.78).map((x, q) => (q === 2 ? x + 0.42 : x)), tip, 0.17, 0.08, PINE, 7, true);
  for (let f = 0.12; f < 0.98; f += 0.12) s.beam(on(f - 0.012), on(f + 0.012), 0.38 - 0.1 * f, 0.38 - 0.1 * f, IRON, 10); s.beam(on(0.94), on(1.02), 0.34, 0.34, IRON, 8);
  yard(s, on(0.62).map((x, q) => (q === 2 ? x - 0.55 : x + 0.25)), 6.4, 0.8); yard(s, [31, 0, 13], 3.9, 0);
  for (const p of [on(0.7), on(0.86)]) s.rope(p, [21, 0, 3.2]); s.rope(tip, [22.6, 0, 5]);
  for (const d of [-1, 1]) { s.rope(end, [17.6, d * wide(17.6, 4.4), 4.4]); s.rope(tip, [17.2, d * wide(17.2, 4.7), 4.7]); s.rope([31, d * 3.8, 13], [25, d * 0.3, 10.4]); s.rope([24.1, d * 6.2, 8.8], [28, 0, 12]); s.rope([24.1, d * 6.2, 8.8], [14, d * 0.4, 15]); }
}

/** A yard across the ship at `p`, with black ends; `sail` > 0: a sail rolled up on it, so thick. */
function yard(s, p, half, sail) {
  const [u, v0, y] = p, r = 0.09 + half * 0.011;
  for (const d of [-1, 1]) {
    s.beam([u, v0, y], [u, v0 + d * half * 0.9, y], r, r * 0.6, SPAR, 7, true); s.beam([u, v0 + d * half * 0.9, y], [u, v0 + d * half, y], r * 0.62, r * 0.5, IRON, 6);
    const foot = Array.from({ length: 7 }, (_, k) => [u - 0.1, v0 + d * half * (0.05 + 0.145 * k), y - (k % 6 ? (k % 2 ? 0.85 : 0.65) : 0.08)]); line(s, foot);
  }
  if (!sail) return;
  // Rolled canvas: thickest at the mast, pinched by the gaskets, drooping a little between them.
  const N = Math.round(half * 1.7) * 2, C = 7, q = (i) => i / N * 2 - 1, W = half * 0.88;
  const fat = (i) => sail * (0.13 + half * 0.012) * (1.25 - 0.75 * Math.abs(q(i)) ** 1.5) * (i % 2 ? 1.18 : 0.82) * (0.9 + 0.25 * chance(i, half)) * (i === 0 || i === N ? 0.3 : 1);
  const skin = Array.from({ length: C + 1 }, (_, c) => Array.from({ length: N + 1 }, (_, i) => { const a = (c / C) * 2 * Math.PI, f = fat(i); return [u + 0.12 + r * 0.6 + Math.cos(a) * f, v0 + q(i) * W, y + r * 0.7 - (i % 2) * 0.06 + Math.sin(a) * f * 1.1]; }));
  s.grid(skin, (c, i) => CANVAS[Math.floor(chance(Math.floor(i / 2), half + c) * 3)], true);
  for (let i = 2; i < N; i += 2) s.beam([u + 0.12 + r * 0.6, v0 + q(i) * W - 0.025, y + r * 0.7], [u + 0.12 + r * 0.6, v0 + q(i) * W + 0.025, y + r * 0.7], fat(i) + 0.02, fat(i) + 0.02, IRON, 7);
}

/** One mast: pine with black bands up to the top, two lighter poles above it, yards, shrouds from the channel, ratlines. */
function mast(s, { u, top, cross, cap, truck, thick, yards, channel: [c0, c1, cy, n] }) {
  const y0 = deckAt(u);
  s.beam([u, 0, y0 - 0.2], [u, 0, top - 2.4], thick, thick * 0.85, PINE, 12, true); s.beam([u, 0, top - 2.4], [u, 0, top + 2.6], thick * 0.9, thick * 0.62, TAR, 9, true);
  for (let y = y0 + 1.6; y < top - 2.6; y += 1.15) s.beam([u, 0, y], [u, 0, y + 0.22], thick + 0.02, thick + 0.02, IRON, 12);
  const x = u + thick * 1.25; // the poles above stand forward of the mast
  s.beam([x, 0, top - 0.2], [x, 0, cross], thick * 0.6, thick * 0.42, SPAR, 8, true); s.beam([x, 0, cross - 1.4], [x, 0, cross + 1.2], thick * 0.5, thick * 0.4, TAR, 7);
  s.box(u - 0.35, x + 0.35, -0.42, 0.42, top + 2.5, top + 2.75, TAR);
  s.beam([x + 0.2, 0, cross - 0.8], [x + 0.2, 0, cap], thick * 0.34, thick * 0.2, SPAR, 7, true); s.beam([x + 0.2, 0, cap], [x + 0.2, 0, truck], thick * 0.18, 0.035, SPAR, 5, true); s.beam([x + 0.2, 0, truck - 0.05], [x + 0.2, 0, truck + 0.08], 0.1, 0.1, GOLD, 6);
  // The top: a black platform, straight behind and round in front, on its brackets.
  const w = thick * 4.6, plan = [[u - w * 0.62, -w], [u + w * 0.3, -w], [u + w * 0.72, -w * 0.72], [u + w * 0.86, 0], [u + w * 0.72, w * 0.72], [u + w * 0.3, w], [u - w * 0.62, w]];
  s.prism(plan, top, top + 0.14, TAR, TAR, TAR); for (const d of [-1, 1]) s.beam([u, 0, top - 1], [u, d * w * 0.8, top], 0.1, 0.07, TAR, 4);
  s.railing([[u - w * 0.6, -w * 0.95], [u - w * 0.6, w * 0.95]], top + 0.14, 0.9, TAR, 0.9, true);
  for (const d of [-1, 1]) s.beam([x, 0, cross - 0.1], [x - 0.35, d * w * 0.5, cross], 0.07, 0.045, TAR, 4);
  for (const [y, half, sail] of yards) {
    yard(s, [x + thick * (y < top ? 1 : 0.7) + 0.16, 0, y], half, sail);
    const hang = y < top ? top + 2.4 : y < cross ? cross - 0.6 : cap - 0.4;
    for (const d of [-1, 1]) { s.rope([x + 0.5, d * half * 0.97, y], [x, 0, hang]); s.rope([x + 0.5, d * half * 0.97, y + 0.06], [x, 0, hang]); }
  }
  for (const d of [-1, 1]) {
    // The channel holds the shrouds clear of the side: a plank on irons, with a pair of deadeyes for each shroud.
    const P = (a, o, y) => [a, d * (wide(a, y) + o), y], out = 0.62;
    const p = [P(c0, 0, cy), P(c1, 0, cy), P(c1 - 0.15, out, cy), P(c0 + 0.15, out, cy)];
    s.quad(...p, TAR, true); s.quad(...p.map(([a, b, y]) => [a, b, y - 0.13]), TAR, true); s.beam(p[2], p[3], 0.085, 0.085, TAR, 4);
    const foot = (k) => P(c0 + 0.35 + ((c1 - c0 - 0.7) * k) / (n - 1), out - 0.05, cy + 0.05), head = [u - 0.1, d * thick * 0.8, top - 0.15], on = (k, f) => foot(k).map((q, i) => q + (head[i] - q) * f);
    for (let k = 0; k < n; k++) {
      const a = foot(k); s.beam(a, on(k, 0.012), 0.12, 0.12, IRON, 6); s.beam(on(k, 0.075), on(k, 0.09), 0.12, 0.12, IRON, 6);
      for (const o of [-0.07, 0, 0.07]) s.rope([a[0] + o, a[1], a[2]], on(k, 0.085).map((q, i) => (i ? q : q + o)));
      s.beam(on(k, 0.09), on(k, 0.55), 0.03, 0.03, IRON, 3); s.beam(on(k, 0.55), head, 0.03, 0.03, IRON, 3);
      s.beam([a[0], a[1] - d * 0.05, cy - 0.1], P(a[0], 0.03, cy - 0.85), 0.035, 0.035, IRON, 4);
    }
    for (let y = cy + 1.6; y < top - 1; y += 0.42) line(s, Array.from({ length: n }, (_, k) => on(k, (y - cy) / (top - 0.2 - cy))));
    // From the edge of the top up to the crosstrees, and in under it to the mast.
    for (const k of [-0.5, -0.17, 0.16]) { s.rope([u + k * w, d * w, top + 0.1], [x, d * 0.1, cross - 0.6]); s.rope([u + k * w, d * w, top], [u, d * thick, top - 1.7]); }
    for (let f = 0.06; f < 0.9; f += 0.07) line(s, [-0.5, 0.16].map((k) => [u + k * w * (1 - f) + (x - u) * f, d * (w * (1 - f) + 0.1 * f), top + 0.1 + (cross - 0.7 - top) * f]));
    for (const k of [-0.35, 0.3]) s.rope([x + k, d * w * 0.5, cross], [x + 0.2, 0, cap - 0.5]);
    for (const [k, h] of [[0.02, cross - 0.5], [0.1, cross - 0.3], [0.0, cap - 0.4]]) s.rope(P(c0 + (c1 - c0) * k, out, cy), [x, d * 0.12, h]); // backstays
  }
}

/** Stays from mast to mast, and the braces of the yards. */
function stays(s) {
  const [f, m, z] = MASTS;
  const thick = (a, b) => s.beam(a, b, 0.05, 0.05, IRON, 4);
  thick([f.u, 0, f.top + 0.4], [25.8, 0, 10.7]); thick([m.u, 0, m.top + 0.4], [16.6, 0, 5.4]); thick([z.u, 0, z.top + 0.3], [m.u - 0.4, 0, 6.4]);
  s.rope([f.u + 0.5, 0, f.cross], [29.4, 0, 12.7]); s.rope([f.u + 0.7, 0, f.cap - 0.5], [32.6, 0, 14.4]); s.rope([m.u + 0.5, 0, m.cross], [f.u, 0, f.top + 0.6]); s.rope([m.u + 0.7, 0, m.cap - 0.5], [f.u + 0.4, 0, f.cross + 0.6]);
  s.rope([z.u + 0.4, 0, z.cross], [m.u, 0, m.top + 0.4]); s.rope([z.u + 0.5, 0, z.cap - 0.4], [m.u, 0, m.top + 2.6]);
  const brace = (a, b, i, j, y) => { for (const d of [-1, 1]) { const [h, half] = a.yards[i]; line(s, slack([a.u + 1, d * half * 0.97, h], [b.u + (j ? 0.3 : 0), d * 0.35, y], 0.5, 5)); } };
  brace(f, m, 0, 1, m.top - 1.5); brace(f, m, 1, 1, m.top + 2); brace(f, m, 2, 1, m.cross); brace(m, z, 1, 1, z.top + 0.5); brace(m, z, 2, 1, z.cross); brace(z, m, 0, 0, m.top - 1.2); brace(z, m, 1, 0, m.top + 1.6);
  for (const d of [-1, 1]) line(s, slack([m.u + 1, d * 10.6, m.yards[0][0]], [-20.6, d * 3.6, 7.6], 0.5, 6));
  // Long blue and yellow pennant at the main mast, half asleep.
  const top = [m.u + 0.75, 0, m.truck - 0.2], N = 12, p = (i, o) => { const q = i / N; return [top[0] - 1.9 * q - 0.6 * Math.sin(q * 5) * q, Math.sin(q * 8) * 0.35 * q, top[2] - 5.6 * q ** 1.15 - o * (1 - 0.8 * q)]; };
  for (const [a, b, k] of [[0, 0.22, '#1d55a5'], [0.22, 0.44, '#e8bd2c']]) for (let i = 0; i < N; i++) s.quad(p(i, a), p(i + 1, a), p(i + 1, b), p(i, b), k, true);
}

/** The long slanting yard on the mizzen, its sail rolled up along it. */
function lateen(s) {
  const a = [-6.4, 0.5, 6.7], b = [-17.4, 0.5, 20.4], on = (f, dy = 0) => a.map((x, q) => x + (b[q] - x) * f + (q === 2 ? dy : 0));
  s.beam(a, on(0.45), 0.13, 0.19, PINE, 8, true); s.beam(on(0.45), b, 0.19, 0.08, PINE, 8, true); s.beam(on(0.97), b, 0.1, 0.09, IRON, 6);
  const N = 15; for (let i = 1; i < N - 1; i++) { const r = (j) => (j % 2 ? 0.27 : 0.2) * (1 - 0.35 * Math.abs(j / N - 0.45)), q = (j) => { const p = on(j / N); return [p[0] - 0.16, p[1], p[2] - 0.2]; }; s.beam(q(i), q(i + 1), r(i), r(i + 1), CANVAS[i % 3], 7, true); }
  for (const f of [0.99, 0.8]) for (const d of [-1, 1]) s.rope(on(f), [-20.8, d * 3, 8]); s.rope(on(0.55), [-12, 0, 21.5]); s.rope(a, [-3, 0, 5.4]);
}

/** What stands on deck: hatches, spare spars with a boat on them, capstan, wheel, skylight, belfry, chests, life rafts. */
function onDeck(s) {
  for (const [u, l] of [[9.2, 1.1], [3.2, 1.6]]) { s.box(u - l, u + l, -1.15, 1.15, 3.5, 3.95, SPAR, TAR); for (let v = -0.9; v < 1; v += 0.36) s.beam([u - l + 0.1, v, 3.97], [u + l - 0.1, v, 3.97], 0.05, 0.05, SPAR, 4); }
  for (const [v, y] of [[-1.5, 5.15], [-1.15, 5.2], [1.2, 5.18], [1.6, 5.14], [2, 5.2]]) s.beam([11.4, v, y], [-1.2 + v * 0.3, v, y + 0.05], 0.17, 0.12, v < 0 ? SPAR : PINE, 7, true);
  for (const u of [10.6, 0.6]) { s.box(u - 0.12, u + 0.12, -2.4, 2.4, 4.8, 4.98, OXBLOOD); for (const v of [-2.2, 2.2]) s.box(u - 0.12, u + 0.12, v - 0.12, v + 0.12, 3.5, 4.8, OXBLOOD); }
  // Open boat, keel down on the spars.
  const st = [[-3.3, 0.55, 0.95], [-2, 0.95, 0.8], [0, 1.08, 0.72], [2, 0.8, 0.82], [3.2, 0.06, 1.05]], B = (x, w, h) => [5.6 + x, 0.1 + w, 5.3 + h];
  for (const q of [-1, 1]) { const f = (k, h) => st.map(([x, w, t]) => B(x * (0.86 + 0.14 * h), q * w * k, t * h)); s.grid([f(0.05, 0), f(0.75, 0.4), f(1, 1)], (r) => (r ? OXBLOOD : BOOT), q < 0); s.grid([f(0.05, 0.12), f(0.7, 0.45), f(0.94, 1)], () => SPAR, q > 0); }
  for (const x of [-1.9, -0.4, 1.2]) s.box(5.6 + x - 0.13, 5.6 + x + 0.13, -0.8, 1, 5.75, 5.82, PINE);
  // Capstan forward of the main mast, wheel and binnacle before the mizzen.
  s.beam([0.6, 0, 3.55], [0.6, 0, 4.4], 0.42, 0.28, SPAR, 10, true); s.beam([0.6, 0, 4.4], [0.6, 0, 4.7], 0.48, 0.48, OXBLOOD, 10);
  const W = [-9.2, 0, 5.85]; for (let i = 0; i < 10; i++) { const a = (i / 10) * 2 * Math.PI, b = ((i + 1) / 10) * 2 * Math.PI, p = (q, r) => [W[0], Math.cos(q) * r, W[2] + Math.sin(q) * r]; s.beam(p(a, 0.62), p(b, 0.62), 0.05, 0.05, SPAR, 4); s.beam(W, p(a, 0.86), 0.028, 0.028, SPAR, 4); }
  for (const u of [-8.95, -9.45]) s.box(u - 0.06, u + 0.06, -0.12, 0.12, 4.75, 5.95, OXBLOOD); s.box(-8.2, -7.6, -0.5, 0.5, 4.75, 5.75, SPAR);
  s.box(-15.6, -13.6, -0.9, 0.9, 4.75, 5.35, OXBLOOD); s.quad([-15.6, -0.9, 5.35], [-13.6, -0.9, 5.35], [-13.6, 0, 5.8], [-15.6, 0, 5.8], PANE); s.quad([-13.6, 0.9, 5.35], [-15.6, 0.9, 5.35], [-15.6, 0, 5.8], [-13.6, 0, 5.8], PANE); for (const u of [-15.6, -13.6]) s.tri([u, -0.9, 5.35], [u, 0.9, 5.35], [u, 0, 5.8], OXBLOOD, true);
  for (const v of [-0.55, 0.55]) s.beam([12.7, v, 4.55], [12.7, v, 6.5], 0.09, 0.08, OXBLOOD, 4); s.box(12.5, 12.9, -0.75, 0.75, 6.5, 6.62, OXBLOOD); s.beam([12.7, 0, 6], [12.7, 0, 6.35], 0.24, 0.12, GOLD, 8, true);
  s.box(-19.6, -18.2, -1.6, 1.6, 4.75, 5.4, OXBLOOD);
  for (const d of [-1, 1]) for (const [u, y] of [[-9.4, 6.05], [-9.4, 6.6], [-10.7, 6.05]]) { const v = d * (wide(u, 6) - 0.55); s.beam([u - 0.58, v, y + 0.1], [u + 0.58, v, y + 0.1], 0.28, 0.28, WHITE, 9, true); }
}

/** Between ship and pier: two gangways, mooring lines to bollards, fenders. */
function alongside(s) {
  for (const u of GANGWAYS) {
    const y = band(u) + RAIL + 0.05, w = wide(u, y); gangway(s, [u, -w + 0.1, y], [u, FOOT, PIER + 0.05], 0.55, { side: '#a7abaa', floor: '#70665a' });
    s.beam([u + 0.8, FOOT + 0.3, PIER], [u + 0.8, FOOT + 0.3, PIER + 2.3], 0.05, 0.05, IRON, 6); s.box(u + 0.68, u + 0.92, FOOT + 0.18, FOOT + 0.42, PIER + 2.3, PIER + 2.58, LANTERN, IRON);
  }
  s.lamp(GANGWAYS[0] + 0.8, FOOT + 0.3, PIER + 2.45, 0, -1);
  for (const [u, to, h] of [[17.4, 25, 4.3], [16.6, 11.5, 4.3], [-19.6, -27, 3.4], [-18.2, -9.5, 3.6]]) {
    const v = -8.35 + to * 0.025; s.beam([to, v, PIER - 0.1], [to, v, PIER + 0.5], 0.17, 0.15, IRON, 8, true); s.beam([to, v, PIER + 0.45], [to, v, PIER + 0.6], 0.24, 0.22, IRON, 8, true);
    const p = slack([u, -wide(u, h) - 0.02, h], [to, v, PIER + 0.42], 0.45, 8); for (let i = 1; i < p.length; i++) s.beam(p[i - 1], p[i], 0.035, 0.035, CREAM, 4);
  }
  for (const u of [-11, 3.4, 9.5]) { const v = -wide(u, 1.4) - 0.36; s.beam([u, v, 0.7], [u, v, 2.1], 0.34, 0.34, IRON, 9, true); s.rope([u, v, 2.1], [u, -wide(u, railAt(u)) - 0.05, railAt(u)]); }
}
