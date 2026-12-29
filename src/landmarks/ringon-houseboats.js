// The houseboats of a small hotel in the basin at the quay park on Ringön (docs/reference/ringon-park.md, "The basin"): places, sizes and roofs from the city's aerial photo of 2025,
// walls from photos of the houses. Three kinds: white steel frames round black walls with one coloured panel; low houses of boards with round windows; one of two floors in corrugated sheet.
// Which walls belong to which of the low houses, and all heights, are guesses. The name stays away.
// Frame of a house: u from the jetty out into the basin (the sixth and seventh lie along theirs), v to the left, y up from the water.
import { pointInRing } from '../core/geo.js';
import { DROP } from '../core/low-water.js';

const deg = Math.PI / 180;
const LARCH = '#a98d68', SLATE = '#5b6472', INK = '#24272b', RED = '#c22a35', TURQUOISE = '#2fb3b5', TURF = '#2c6f78', SHEET = '#858b8e', RIB = '#6f7578';
const FRAME = '#e8eae8', ROOF = '#868c8c', FELT = '#4c5154', FLOAT = '#2b2e31', HULL = '#7c8083', RAIL = '#b9bec0', DARK = '#2c3034', PLANKS = ['#8d857b', '#857d72', '#968e84', '#7d766b'], GAP = '#4a453e';
const GLASS = { hex: '#3f5a68', g: 1, lit: 0.55 }, CELL = { hex: '#1b2430', g: 0.5, lit: 0 };

/** Middle [east, north], which way it lies (degrees from east), length and width in m, kind, and its colours; on a house of boards the second is turf or felt on the roof, from one part of its length to another. */
const HOUSES = [
  [511.7, 1540.9, -61, 10.9, 4.7, steel],
  [520.6, 1541.8, -58, 11.8, 4, boards, SLATE],
  [527.1, 1545.8, -56, 10.7, 4.2, boards, LARCH, TURF, 0, 0.36],
  [531.8, 1550, -58, 10.3, 3.7, boards, SLATE, TURF, 0, 0.36],
  [537.2, 1552.8, -59, 9.9, 4.4, boards, LARCH, FELT, 0.5, 1],
  [513.2, 1550.3, -150, 7.1, 3.3, boards, LARCH, TURF, 0, 0.5],
  [521.4, 1555.4, 30, 7.8, 3.3, boards, SLATE, TURF, 0, 0.5],
  [545, 1534.2, -149.5, 11, 4.3, framed, RED],
  [548.3, 1528.7, -149.5, 11, 4.3, framed, TURQUOISE],
  [551.6, 1523.5, -149.5, 11, 4.3, framed, RED],
  [557.7, 1504.2, -56, 11.8, 4.3, boards, LARCH],
  [562.5, 1507.6, -56, 11, 3.9, boards, SLATE],
  [566.9, 1510.8, -56, 11.3, 3.7, boards, LARCH],
];
/** Floating jetties: from, to [east, north], and how wide, m. Side jetties end at the edge of the one they join: decks on top of each other would flicker. */
const JETTIES = [[[535.9, 1562.9], [559.3, 1524], 2.4], [[524, 1525.7], [547.5, 1541.13], 2.2], [[564.07, 1518.1], [550.7, 1509.7], 2], [[550.45, 1508.25], [560.3, 1492], 2.5], [[515.7, 1547.8], [535.5, 1561.07], 2], [[513.4, 1546.7], [516.5, 1540.3], 1.3]];
/** Gangways: from the top of the quay's edge down to a jetty. */
const GANGWAYS = [[[560.04, 1535.02], [555.7, 1532.42]], [[567.97, 1520.55], [564.07, 1518.1]]];
const DECK = 0.5, QUAY = DROP + 0.35; // m over the water; the quay with its raised granite edge (COPING in features/bridges.js)

/** The water they take up, world x, z: the boats that boats.data.json has there give way, and so do the map's jetties (../bridges/piers.js), older and in other places. */
const BASIN = [500, -1530, 500, -1575, 545, -1575, 575, -1520, 575, -1499, 545, -1490];
export const byHouseboats = (x, z) => pointInRing(x, z, BASIN);
/** And two that do lie there, for boats.js: a cabin boat at the jetty (a motor yacht there, twice as long) and a small one between two houses. */
export const BERTHS = [[553.6, 1515.2, 33, 2, 0.1], [522.2, 1546.5, 123, 1, 0.5]].map(([x, n, bow, kind, tone]) => ({ x, z: -n, kind, tone, heading: Math.atan2(Math.cos(bow * deg), -Math.sin(bow * deg)) }));

function jetty(s, [e0, n0], [e1, n1], wide) {
  const l = Math.hypot(e1 - e0, n1 - n0), h = wide / 2, n = Math.round(l / 0.3), d = l / n;
  s.at(e0, n0, Math.atan2(n1 - n0, e1 - e0));
  s.box(0, l, -h, h, 0.2, DECK - 0.02, PLANKS[3], GAP);
  for (let u = 1.2; u < l - 0.5; u += 3.4) s.box(u - 0.8, u + 0.8, -h + 0.15, h - 0.15, -0.5, 0.2, FLOAT);
  for (let i = 0; i < n; i++) s.quad([i * d + 0.012, -h, DECK], [(i + 1) * d - 0.012, -h, DECK], [(i + 1) * d - 0.012, h, DECK], [i * d + 0.012, h, DECK], PLANKS[(i * 7 + (i >> 2)) % 4]);
  for (const u of [0.6, l - 0.6]) s.box(u - 0.1, u + 0.1, h - 0.25, h - 0.05, DECK, DECK + 0.35, DARK);
}

function gangway(s, [e0, n0], [e1, n1]) {
  const l = Math.hypot(e1 - e0, n1 - n0), h = 0.6, high = QUAY + 0.03, low = DECK + 0.03;
  s.at(e0, n0, Math.atan2(n1 - n0, e1 - e0));
  s.quad([0, -h, high], [l, -h, low], [l, h, low], [0, h, high], RAIL, true);
  for (const v of [-h, h]) {
    s.beam([0, v, high - 0.06], [l, v, low - 0.06], 0.07, 0.07, RAIL, 4);
    for (const up of [0.5, 1]) s.beam([0, v, high + up], [l, v, low + up], 0.025, 0.025, RAIL, 4);
    for (const t of [0.02, 0.5, 0.98]) s.beam([l * t, v, high + (low - high) * t], [l * t, v, high + (low - high) * t + 1], 0.025, 0.025, RAIL, 4);
  }
}

const both = [-1, 1];
/** A flat piece on a long wall at v = side * at, seen from outside. */
const patch = (s, side, at, u0, u1, y0, y1, k) => { const v = side * at, [a, b] = side < 0 ? [u0, u1] : [u1, u0]; s.quad([a, v, y0], [b, v, y0], [b, v, y1], [a, v, y1], k); };
/** The same on an end wall at u = end * at. */
const endPatch = (s, end, at, v0, v1, y0, y1, k) => { const u = end * at, [a, b] = end > 0 ? [v0, v1] : [v1, v0]; s.quad([u, a, y0], [u, b, y0], [u, b, y1], [u, a, y1], k); };
/** A wall of panes: dark frames round glass from u0 to u1. */
function panes(put, a, b, n, y0, y1) {
  const w = (b - a) / n;
  put(a, b, y0, y1, DARK, 0);
  for (let i = 0; i < n; i++) put(a + i * w + 0.05, a + (i + 1) * w - 0.05, y0 + 0.07, y1 - 0.07, GLASS, 0.015);
}
/** Up from (u, v), leaning over by `lean` at its top, half a metre above the roof. */
function ladder(s, u, v, y0, y1, k, lean) {
  for (const o of [-0.22, 0.22]) s.beam([u, v + o, y0], [u + lean, v + o, y1 + 0.5], 0.03, 0.03, k, 4);
  for (let y = y0 + 0.3; y < y1; y += 0.3) { const x = u + (lean * (y - y0)) / (y1 + 0.5 - y0); s.beam([x, v - 0.22, y], [x, v + 0.22, y], 0.02, 0.02, k, 4); }
}
const rect = (u0, u1, v) => [[u0, -v], [u1, -v], [u1, v], [u0, v]];

/** White frame, black walls, one coloured panel on each side; towards the jetty an open terrace with the ladder to the roof, towards the basin a glazed room under two solar panels. */
function framed(s, L, W, colour) {
  const a = -L / 2, b = L / 2, h = W / 2, top = 3.15, wall = h - 0.12, from = a + 2.3, to = b - 0.3;
  for (const d of both) { s.beam([a + 0.1, d * (h - 0.55), 0], [b - 0.1, d * (h - 0.55), 0], 0.45, 0.45, FLOAT, 10, true); }
  s.box(a, b, -h, h, 0.36, 0.56, FRAME, PLANKS[0]);
  s.box(a, b, -h, h, top - 0.3, top, FRAME, ROOF);
  for (const u of [a, from, -a * 0.45, b - 0.28]) for (const d of both) s.box(u, u + 0.28, Math.min(d * h, d * (h - 0.28)), Math.max(d * h, d * (h - 0.28)), 0.56, top - 0.3, FRAME);
  s.prism(rect(from + 0.05, to, wall), 0.5, top - 0.25, INK, INK);
  const glazed = -a * 0.45 + 0.28;
  for (const d of both) {
    const put = (u0, u1, y0, y1, k, out) => patch(s, d, wall + 0.02 + out, u0, u1, y0, y1, k);
    panes(put, glazed, to, 2, 0.6, top - 0.35);
    const p1 = -a * 0.45, p0 = p1 - 1.75;
    put(p0, p1, 0.58, top - 0.3, colour, 0); put(p0 + 0.5, p1 - 0.2, 1.75, 2.15, DARK, 0.01); put(p0 + 0.55, p1 - 0.25, 1.8, 2.1, GLASS, 0.02);
    for (const u of [p0 - 0.9, p0 - 2.1]) if (u > from + 0.4) { put(u - 0.3, u + 0.3, 0.95, 2.55, DARK, 0.005); put(u - 0.25, u + 0.25, 1, 2.5, GLASS, 0.015); }
  }
  panes((v0, v1, y0, y1, k, out) => endPatch(s, 1, to + 0.02 + out, v0, v1, y0, y1, k), -wall + 0.1, wall - 0.1, 3, 0.6, top - 0.35);
  panes((v0, v1, y0, y1, k, out) => endPatch(s, -1, -from - 0.03 + out, v0, v1, y0, y1, k), -0.2, wall - 0.3, 2, 0.6, 2.7);
  ladder(s, a + 1, -h + 0.7, 0.56, top, DARK, 0.8);
  s.box(a + 1.25, a + 2, -h + 0.35, -h + 1.05, top - 0.32, top + 0.02, INK); // its hatch
  s.railing(rect(a + 0.2, a + 5.2, h - 0.25), top, 1, DARK, 1.7);
  for (const d of both) s.box(b - 1.75, b - 0.25, Math.min(d * 0.1, d * (h - 0.35)), Math.max(d * 0.1, d * (h - 0.35)), top + 0.02, top + 0.1, FRAME, CELL);
}

/** A low house of boards: round windows, a glazed end with a small deck to the basin. */
function boards(s, L, W, colour, cover, c0, c1) {
  const a = -L / 2, b = L / 2, h = W / 2, wall = h - 0.3, from = a + 0.55, to = b - 1.35, top = 3.05, room = to - Math.min(2.6, L * 0.24);
  s.box(a, b, -h, h, -0.5, 0.45, HULL, PLANKS[1]);
  s.prism(rect(from, to, wall), 0.4, top - 0.2, colour, colour);
  for (const d of both) {
    const put = (u0, u1, y0, y1, k, out) => patch(s, d, wall + 0.012 + out, u0, u1, y0, y1, k);
    for (let y = 0.7; y < top - 0.3; y += 0.24) put(from, room, y, y + 0.025, DARK, 0);
    panes(put, room, to, 2, 0.5, top - 0.25);
    for (const t of L > 9 ? [0.28, 0.68] : [0.5]) round(s, d, wall + 0.02, from + (room - from) * t, 1.75, 0.46);
  }
  for (let y = 0.7; y < top - 0.3; y += 0.24) endPatch(s, -1, -from + 0.012, -wall, wall, y, y + 0.025, DARK);
  endPatch(s, -1, -from + 0.03, -0.45, 0.45, 0.5, 2.55, DARK); endPatch(s, -1, -from + 0.04, -0.33, 0.33, 0.6, 2.45, GLASS);
  panes((v0, v1, y0, y1, k, out) => endPatch(s, 1, to + 0.012 + out, v0, v1, y0, y1, k), -wall, wall, 3, 0.5, top - 0.25);
  s.box(a + 0.15, b - 0.5, -h, h, top - 0.2, top, DARK, ROOF);
  if (cover) { const at = (t) => a + 0.2 + (L - 0.75) * t, [u, w, v, y] = [at(c0), at(c1), h - 0.05, top + 0.02]; s.quad([u, -v, y], [w, -v, y], [w, v, y], [u, v, y], cover); }
  s.railing(rect(a + 0.25, a + L * 0.34, h - 0.1), top, 0.95, RAIL, 1.5);
  ladder(s, a + 0.08, -h + 0.5, 0.45, top, RAIL, 0);
  s.railing([[to + 0.1, -h + 0.08], [b - 0.08, -h + 0.08], [b - 0.08, h - 0.08], [to + 0.1, h - 0.08]], 0.45, 0.95, RAIL, 1.4, true);
}
function round(s, side, at, u, y, r) {
  const N = 16, ring = (q, out) => Array.from({ length: N }, (_, i) => { const w = (-side * 2 * Math.PI * i) / N; return [u + Math.cos(w) * q, side * (at + out), y + Math.sin(w) * q]; });
  s.poly(ring(r, 0), DARK); s.poly(ring(r - 0.09, 0.012), GLASS);
}

/** Two floors: corrugated sheet below, on the roof a terrace with white posts and a pale cabin. */
function steel(s, L, W) {
  const a = -L / 2, b = L / 2, h = W / 2, wall = h - 0.55, from = a + 0.9, to = b - 2, y = 3.15;
  s.box(a, b, -h, h, -0.6, 0.6, HULL, PLANKS[2]);
  s.prism(rect(from, to, wall), 0.55, y, SHEET, SHEET);
  for (const d of both) {
    const put = (u0, u1, y0, y1, k, out) => patch(s, d, wall + 0.012 + out, u0, u1, y0, y1, k);
    for (let q = 0.72; q < y - 0.1; q += 0.16) put(from, to, q, q + 0.05, RIB, 0);
    for (const t of [0.14, 0.36, 0.6, 0.84]) { const u = from + (to - from) * t; put(u - 0.38, u + 0.38, 1.4, 2.4, FRAME, 0.02); put(u - 0.3, u + 0.3, 1.48, 2.32, GLASS, 0.03); }
  }
  panes((v0, v1, y0, y1, k, out) => endPatch(s, 1, to + 0.012 + out, v0, v1, y0, y1, k), -wall + 0.3, wall - 0.3, 3, 0.65, 2.75);
  s.box(a + 0.3, b - 0.1, -h + 0.05, h - 0.05, y, y + 0.16, FRAME, PLANKS[0]);
  for (const u of [b - 0.35, to + 0.3]) for (const d of both) s.beam([u, d * (h - 0.2), 0.6], [u, d * (h - 0.2), y], 0.05, 0.05, FRAME, 6);
  s.railing(rect(a + 0.4, b - 0.2, h - 0.15), y + 0.16, 1.05, FRAME, 1.6);
  s.railing(rect(a + 0.15, b - 0.15, h - 0.12), 0.6, 1, RAIL, 1.8);
  // The cabin up there, glazed all round under a low vault.
  const c0 = a + 1, c1 = a + L * 0.5, cw = wall - 0.35, floor = y + 0.16, eave = floor + 1.95, N = 6;
  s.prism(rect(c0, c1, cw), floor, eave, FRAME, FRAME);
  s.windows(rect(c0, c1, cw), floor + 0.75, eave - 0.12, GLASS, { step: 1.1, gap: 0.16, out: 0.02 });
  const arc = (u) => Array.from({ length: N + 1 }, (_, i) => { const t = -1 + (2 * i) / N; return [u, t * (cw + 0.12), eave + 0.38 * (1 - t * t)]; }), [p, q] = [arc(c0 - 0.15), arc(c1 + 0.15)];
  for (let i = 0; i < N; i++) s.quad(p[i], q[i], q[i + 1], p[i + 1], ROOF, true);
  s.poly(p, FRAME); s.poly(q.toReversed(), FRAME);
}

function houseboats(s) {
  s.finish([FRAME, INK, RED, TURQUOISE, DARK, SLATE], 0.45); s.finish([SHEET, RIB], 0.6); s.finish([RAIL], 0.5, true);
  for (const g of GANGWAYS) gangway(s, ...g);
  for (const j of JETTIES) jetty(s, ...j);
  for (const [e, n, turn, long, wide, draw, ...colours] of HOUSES) { s.at(e, n, turn * deg); draw(s, long, wide, ...colours); }
  return []; // the quay's edge already stops a bike
}

export const HOUSEBOATS = { name: 'Ringön, the houseboats', e: 540, n: 1520, build: houseboats, afloat: true };
