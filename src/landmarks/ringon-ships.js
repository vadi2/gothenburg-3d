// The working ships at Ringön's quays: a trawler, tugs, motor yachts, an old training ship, barges with open holds, a crane barge and all the flat pontoons between them. Place, length, beam,
// which way the bow points and the colours of decks, roofs and tarpaulins are read off the city's aerial photo of 2025 (CC0): docs/reference/ringon-ships.md.
// Guesses: every height, the colours of the hulls, windows, masts, what the poles and frames are for. No names on them.
// Drawn with the sculptor of landmarks-river.js: u points to the bow, v to port, y up from the water. No three.js or ctx here.
import { DROP } from '../core/low-water.js';
import { BLACK, CREAM, DARK, PLANK, STEEL, WOOD, funnel, gangway, house, hull, lifeboat, mast, ports, rails, tyres } from './ship-parts.js';
import { BOTTOMS, RUSTY, mixed, pipe, shade, streaks, things, waterline, worn } from './old-ships.js';

const WHITE = '#e9e9e4', NAVY = '#2b4a72', BLUE = '#3f6fb0', GREY = '#8b9094', SLATE = '#59605f', TAR = '#33302e', FELT = '#8b8f8d', CANVAS = '#cfcab8', SAND = '#b09372', RUST = '#8a5a4e', ROSE = '#b9736c', ORANGE = '#c98a5e';
const GREEN = '#3f6350', SEA = '#4f8f76', MINT = '#7fb39b', LIME = '#a9c98a', BRIGHT = '#74c487', OCHRE = '#c9a24a', TIMBER = '#8a7d69', PALE = '#b4b7ac', FENDER = '#d0683a', RIM = '#3c4144', HOLD = '#54382f', LINING = '#b99a55';
const PANE = { hex: '#3f5a68', g: 1, lit: 0.25 };
const deg = Math.PI / 180;

/** Ships: middle [east, north], which way the bow points (degrees from east), length, beam, colours of hull and deck, what stands on deck from stern (-1) to bow (1), and what differs in the hull. */
const SHIPS = [
  // west quay of the yard
  [452.1, 1296.4, 29.2, 38.9, 9.1, NAVY, SEA, [[cover, -0.99, -0.52, BLUE], [things_, -0.48, -0.3], [cabin, -0.28, 0.08, 0.62, 2.3, WHITE, CREAM], [bridge, -0.18, 0.04, 0.5, 2.1], [pole, 0.02, 4], [things_, 0.14, 0.5], [derrick, 0.32, 9, 0.05], [winch, 0.66]], { deck: 2.2 }],
  [497.3, 1321.9, 120.5, 17.4, 4.8, TAR, SEA, [[cabin, -0.72, -0.42, 0.55, 1.9, ROSE, ROSE], [lid, -0.3, 0.36, 0.55, ROSE], [things_, -0.2, 0.3, 1], [pole, 0.55, 4]]],
  [507.9, 1328.8, 128, 16.4, 4.3, WHITE, WHITE, [[yacht]]],
  [515.3, 1340.7, -145.1, 15.7, 4.3, WHITE, WHITE, [[yacht]]],
  [528.4, 1343, 118.2, 14, 4, RUST, GREEN, [[cover, -0.7, 0.97, GREEN]]],
  [550.4, 1350.9, 117.6, 14.8, 4.1, WHITE, WHITE, [[yacht, NAVY]]],
  // the basin beside the docks
  [564.5, 1433.7, 122.5, 42.7, 7.8, NAVY, SLATE, [[cabin, -0.84, -0.12, 0.72, 2.3, WHITE, GREY], [box, -0.56, -0.42, 0.25, 0.7, GREY], [cabin, -0.08, 0.06, 0.36, 2.2, WHITE, GREY], [stack, -0.2, 2.42, 2.4], [boats, 0], [cover, 0.1, 0.36, MINT], [cabin, 0.4, 0.54, 0.5, 2.1, WHITE, SLATE], [derrick, 0.62, 12, 0.4], [winch, 0.78]], { deck: 2.5, bow: 1.7 }],
  [579.8, 1404.1, 96.1, 22.7, 6, NAVY, FELT, [[cover, -0.92, -0.18, BLUE], [things_, -0.14, 0.12], [cabin, 0.16, 0.5, 0.62, 2.2, WHITE, WHITE], [pole, 0.3, 4], [cover, 0.55, 0.95, NAVY]]],
  [621, 1367.9, 99.8, 22, 5, RUST, ROSE, [[lid, -0.34, 0.42, 0.62, ROSE], [box, -0.68, -0.5, 0.4, 0.6, WHITE], [lid, 0.46, 0.66, 0.6, ROSE], [cover, 0.7, 0.93, NAVY]]],
  [627.7, 1333.3, 98.5, 36.3, 8.6, GREEN, MINT, [[cabin, -0.8, -0.5, 0.72, 2.2, WHITE, SEA], [box, -0.78, -0.71, 0.12, 2.9, WHITE], [lid, -0.34, 0.06, 0.5, WHITE], [crates, -0.36, 0.02, 0.72, BLUE], [lid, 0.12, 0.48, 0.5, MINT], [crates, 0.14, 0.42, 0.72, BLUE], [derrick, -0.42, 11, 0.02], [derrick, 0.56, 12, 0.1], [bowsprit]], { deck: 2.1, bow: 1.7 }],
  // the corner of the quay
  [650.4, 1411.6, 30.9, 29.4, 8.2, GREEN, SEA, [[cabin, -0.46, -0.08, 0.62, 2.2, WHITE, GREY], [bridge, -0.3, -0.1, 0.5, 2], [stack, -0.4, 2.3, 1.8], [things_, -0.04, 0.07], [derrick, 0.12, 8.5, 0.5], [lid, 0.24, 0.52, 0.35, FELT], [winch, 0.74]], { raised: [0.62, 0.9] }],
  [653.5, 1405.9, 29.4, 16.1, 3.9, RUST, WOOD, [[cabin, 0.08, 0.5, 0.55, 1.5, WHITE, WHITE], [things_, -0.6, 0], [pole, 0.56, 4.5]]],
  [680.9, 1431, 30.3, 37.5, 7.3, TAR, SLATE, [[cabin, -0.84, -0.5, 0.7, 2.2, WHITE, CANVAS], [bridge, -0.78, -0.58, 0.5, 2], [stack, -0.8, 2.3, 1.7], [lid, -0.42, -0.04, 0.55, SLATE], [box, 0.02, 0.14, 0.4, 1.7, WHITE], [lid, 0.2, 0.6, 0.62, CANVAS], [derrick, 0.17, 10, -0.36], [winch, 0.82]], { deck: 2.2, raised: [0.62, 0.8] }],
  [689.5, 1429.2, 28.4, 18.3, 3.4, WHITE, CANVAS, [[cabin, -0.5, 0.2, 0.62, 1.6, WHITE, WHITE], [things_, -0.88, -0.56], [pole, 0.02, 3.6]]],
  [674.7, 1420.1, 33.6, 14.7, 3.6, GREY, FELT, [[cabin, -0.3, 0.3, 0.6, 1.6, CREAM, CANVAS], [things_, -0.8, -0.35], [pole, 0.1, 3.6]]],
  [702.3, 1445.7, 32.4, 12.6, 3, WHITE, WHITE, [[yacht, DARK]]],
  // the tugs by the pale green pontoon
  [817.7, 1510, 117.3, 11.6, 4.4, GREEN, BRIGHT, [[tug, FENDER]]],
  [827.2, 1521, 42, 16, 5.4, GREEN, SEA, [[tug, NAVY]]],
  [838.1, 1528.1, 58.9, 12, 4.4, GREEN, BRIGHT, [[tug, SEA]]],
  [841.1, 1524.4, 63.1, 10.3, 3.4, FENDER, BRIGHT, [[tug, FENDER]]],
  [852.7, 1538.6, 38.3, 17.8, 4.2, SLATE, RUST, [[lid, -0.7, -0.15, 0.6, RUST], [cabin, 0, 0.4, 0.6, 1.8, WHITE, WHITE], [things_, -0.65, -0.2, 1], [pole, 0.3, 4]]],
  // the basin in the east
  [849.6, 1619.3, 112, 9.1, 3.9, '#8f3630', SEA, [[tug, '#8f3630']]],
  [856.8, 1584.4, 117.6, 19, 5.8, '#8f3630', SEA, [[cabin, 0.08, 0.66, 0.68, 2.3, WHITE, WHITE], [bridge, 0.2, 0.5, 0.55, 2], [box, -0.2, 0, 0.5, 1.1, OCHRE], [box, -0.7, -0.45, 0.35, 1.2, '#d9c02e'], [things_, -0.9, -0.2], [fender, '#8f3630']], { transom: 0.85, deck: 1.3 }],
  [806.8, 1674.4, -149, 12.4, 4.6, GREEN, SEA, [[tug, SEA]]],
];

/** Flat things: middle, direction, length, width, height over the water, colour of the sides and the deck, how round the ends are (0 a box, 1 a half circle at the front, 2 at both ends), what lies on it (m from its middle). */
const FLATS = [
  [473.7, 1311.8, 25, 11, 5.4, 0.7, GREY, PALE, 0, [[clutter, 3]]],
  [488.4, 1312.2, -56.2, 14, 7.8, 0.6, TAR, SLATE, 0, [[roof, -2.8, 2.8, 3.4, 2.5, WHITE, WHITE], [roof, -5.4, -3.2, 3.4, 1.4, CREAM, CREAM], [grid, 3.4, 6.8, 3.6]]],
  [492.9, 1318.8, 119.5, 19.2, 5.2, 1.1, RUST, SAND, 0, [[roof, -7, -4.6, 1.9, 0.9, CREAM, CREAM], [roof, -0.6, 3.2, 0.7, 0.5, CANVAS, CANVAS], [spud, 7.4, 1.7, 3]]],
  [503.2, 1325.2, 123.1, 17.6, 5.7, 0.9, SLATE, RUST, 0, []],
  [533.6, 1344.6, 116.5, 16.4, 5.6, 0.9, GREEN, MINT, 0, []],
  [536.9, 1349.3, -74, 10.6, 1.4, 1, WOOD, TIMBER, 0, []],
  [545.9, 1352.2, -65.3, 18.6, 2.4, 1, WOOD, TIMBER, 0, []],
  [781.8, 1489.3, 119.3, 11.8, 4.7, 1.2, GREEN, SEA, 2, [[hold, 7.6, 3.2, ORANGE]]],
  [798.4, 1496.2, 31.2, 29, 18.2, 1.3, SEA, LIME, 0, [[roof, 8.5, 11.4, -4.4, 2.5, WHITE, WHITE, -6.4], [roof, 9.5, 11.7, 8, 2.4, WHITE, WHITE, 5.8], [clutter, 5]]],
  [812.6, 1508.2, 120.5, 14.7, 5.6, 1, RUST, SLATE, 0, [[roof, -6, -4.2, 0.6, 2.1, WHITE, WHITE, -1.2], [pipes, -2, 5.5, 5, 0.12]]],
  [835.2, 1625.1, 121.4, 48.5, 12.1, 1.3, RUST, SAND, 0, [[pipes, 0, 21, 2, 0.55], [pipes, -17, 3, 1, 0.5, -2], [box_, 13, 15, 4, 5.4, 1.5, '#d9c02e'], [bitts], [clutter, 6]]],
  [835.2, 1643.6, 117, 10.1, 4.4, 0.8, RUST, ROSE, 0, []],
  [855.7, 1602.7, 31.9, 24.7, 9.8, 1.6, SLATE, PALE, 1, [[winches, 8], [spud, -9, 3.4, 7], [bitts]]],
  [867.1, 1546.2, 120.9, 24.4, 9.8, 1.1, GREEN, BRIGHT, 0, [[roof, 1.6, 3.6, 3.9, 0.5, WHITE, WHITE], [bitts]]],
  [883.8, 1547.7, 121.3, 49.8, 13, 1.7, SLATE, SAND, 0, [[spud, -21, 5, 11], [spud, 20, 5, 11], [box_, 12, 13.6, 4.3, 5.7, 1.4, '#d9c02e'], [bitts], [lip]]],
  [790.2, 1692.1, 119.5, 13.3, 2.9, 0.6, SLATE, PALE, 0, []],
  [800.4, 1696.3, 28.8, 11, 4.8, 1, RUST, ROSE, 0, [[box_, -4, -1.2, -2, 0.2, 0.7, WHITE], [spud, -3.2, 1.8, 4]]],
  [803, 1691.6, 28.8, 9.4, 3.5, 0.9, RUST, ORANGE, 0, [[spud, -4, -1, 4]]],
  [802.6, 1685.9, 28.8, 16.9, 5.3, 1, SLATE, PALE, 0, [[box_, -5.4, -1.2, -0.6, 1.6, 1.1, ROSE], [spud, -1, 2.2, 5], [clutter, 4]]],
  [808, 1668.3, 31.2, 9.3, 5.8, 1, RUST, ROSE, 0, [[spud, 3.8, 2, 7]]],
  [815.2, 1665.4, 31.2, 17.4, 4.6, 0.9, GREEN, MINT, 0, [[spud, 1, -1.6, 8], [spud, 7, 1.4, 8]]],
  [815.4, 1658.2, 31.2, 10.8, 4.8, 1, RUST, ORANGE, 0, [[clutter, 3]]],
  [822.4, 1652.4, 31.2, 15.4, 9.2, 1.2, RUST, ROSE, 0, [[box_, 0.5, 4.5, 1.4, 3.8, 2.6, '#2f7fb4'], [winches, -3], [spud, 4, -3.4, 9], [spud, 7, -3.4, 9], [clutter, 5]]],
  // out in the river
  [942, 1590.5, 31.4, 39.3, 6.8, 2, GREEN, MINT, 2, [[hold, 28.6, 5, LINING]]],
  [945, 1583.4, 31.4, 38.3, 6.8, 2, GREEN, MINT, 2, [[hold, 27.4, 5, LINING]]],
  [940.6, 1570.7, 31, 20.4, 9.4, 1.5, SLATE, SAND, -1, [[crane]]],
  [965.2, 1576.4, 29.7, 26, 3.1, 0.7, SLATE, ORANGE, 0, []],
  [957.8, 1564.2, 25.6, 40.5, 8, 1.9, RUST, PALE, 1, [[hold, 25.6, 5.8, '#a8704e']]],
];

/** The quays' edge in the game, [east, north], land to the left when walked along: what the vessels are tied to. */
const QUAY = [[[405.4, 1274.2], [480.6, 1319.9], [480.6, 1322.7], [534, 1355.5], [539.8, 1361], [578.7, 1385.1], [576, 1407.5], [492, 1540.9]], [[565.8, 1526.3], [567.6, 1520.8], [635.1, 1412.1], [640.2, 1410.7], [859.1, 1546.2], [855, 1553.7], [865.6, 1560.7], [818, 1641], [815.6, 1640.8], [802.8, 1662.3], [804.9, 1664.5], [801.9, 1668.4]]];
/** The nearest point of the edge: [distance, east, north, along x, along y]. */
function edgeAt(e, n) {
  let best = [Infinity];
  for (const line of QUAY) for (let i = 1; i < line.length; i++) {
    const [a, b] = line[i - 1], x = line[i][0] - a, y = line[i][1] - b, l = Math.hypot(x, y), t = Math.max(0, Math.min(1, ((e - a) * x + (n - b) * y) / (l * l))), p = a + x * t, q = b + y * t, d = Math.hypot(p - e, q - n);
    if (d < best[0]) best = [d, p, q, x / l, y / l];
  }
  return best;
}

/** One model each, so that those out of sight are not drawn: a point and how far round it (m). All points lie in the water: a house on one would be taken for the model's own and go. */
const GROUPS = { 'the yard': [500, 1318, 70], 'the basin by the docks': [612, 1395, 70], 'the corner of the quay': [690, 1420, 45], 'the green tugs': [825, 1500, 62], 'the eastern basin': [865, 1635, 95], 'barges in the river': [950, 1575, 40] };
const names = Object.keys(GROUPS), groupOf = ([e, n]) => names.reduce((a, b) => { const d = ([x, y, r]) => Math.hypot(x - e, y - n) / r; return d(GROUPS[a]) <= d(GROUPS[b]) ? a : b; });

export const RINGON_SHIPS = names.map((name) => {
  const [e, n] = GROUPS[name], ours = (row) => groupOf(row) === name, ships = SHIPS.filter(ours), flats = FLATS.filter(ours);
  return { name: `Ringön, ${name}`, e, n, afloat: true, build: (s) => {
    s.finish([...new Set([WHITE, NAVY, GREEN, SEA, MINT, BRIGHT, LIME, RUST, ROSE, SLATE, TAR, RIM, GREY, DARK, BLACK, STEEL, CREAM, FENDER, ...BOTTOMS, ...ships.flatMap((r) => worn(r[5])), ...flats.flatMap((r) => [...worn(r[6])])])], 0.5);
    s.photo([...new Set(flats.flatMap((r) => decking(r[7])))], 'concrete'); s.photo([HOLD], 'plaster-rough');
    const vessels = [...ships.map((row) => ship(s, row)), ...flats.map((row) => flat(s, row))];
    s.at(0, 0, 0);
    for (const v of vessels) moor(s, v, vessels.filter((o) => o !== v).map(({ ring }) => ring));
    return vessels.map(({ ring }) => ring);
  } };
});

function ship(s, [e, n, turn, long, beam, paint, floor, parts, odd = {}]) {
  const L = long / 2, B = beam / 2, seed = Math.round(e) + Math.round(n), tones = worn(paint), a = turn * deg, c = Math.cos(a), k = Math.sin(a);
  s.at(e, n, a);
  const coat = (row, column, d) => tones[Math.min(5, (row > 1 ? 2 : 0) + ((((seed + column * 7 + row * 3 + d) * 13) >> 1) % 4))];
  const m = { s, L, B, seed, glass: PANE, wall: WHITE, floor, ...hull(s, L, B, { deck: 0.7 + L * 0.06, bow: 0.4 + L * 0.05, stern: 0.15 + L * 0.02, hull: paint, boot: BOTTOMS[seed % 4], floor, coat, transom: 0.6, bulwark: L > 7 ? 0.4 : 0.2, fine: 2.8, ...odd }) };
  for (const [part, ...q] of parts) part(m, ...q);
  if (paint !== WHITE) { streaks(m, L, paint); tyres(m, [-L * 0.5, 0, L * 0.45], m.deck(0) * 0.65, BLACK, 0.34); }
  if (L > 14) { ports(m, -L * 0.6, L * 0.55, 2.4, m.deck(0) * 0.62, 0.16); rails(m, L * 0.66, L * 0.95, '#b9bdbb', 1.8); }
  const at = ([u, v, y]) => [e + u * c - v * k, n + u * k + v * c, y], cleats = [-0.86, 0.86].flatMap((t) => [-1, 1].map((d) => { const y = m.rail(t * L), [u, v] = m.plate(t, y); return at([u, d * v, y]); }));
  return { rail: true, ring: waterline(m, L).map((p) => at(p).slice(0, 2)), cleats, middle: long > 25 ? [-1, 1].map((d) => at([-L * 0.3, d * m.side(-L * 0.3), m.rail(-L * 0.3)])) : null };
}

/** Whether the line a to b runs over a ring, all [east, north]. */
const over = (a, b, ring) => { const side = (p, q, o) => (q[0] - p[0]) * (o[1] - p[1]) - (q[1] - p[1]) * (o[0] - p[0]) > 0; return ring.some((p, i) => { const q = ring[(i + 1) % ring.length]; return side(a, b, p) !== side(a, b, q) && side(p, q, a) !== side(p, q, b); }); };
/** Lines from bow and stern to bollards on the quay, where that is near enough and neither another vessel nor the ship itself lies between, and a gangway to the large ones. */
function moor(s, { ring, cleats, middle, rail }, others) {
  const top = DROP + 0.35, [x, y] = [0, 1].map((i) => ring.reduce((a, p) => a + p[i], 0) / ring.length), used = [];
  for (const [e, n, up] of cleats.map((p) => [...p, edgeAt(p[0], p[1])[0]]).sort((p, q) => p[3] - q[3]).map((p) => p.slice(0, 3))) {
    const [d, p, q, a, b] = edgeAt(e, n);
    if (d > 6 || used.length > 1 || used.some(([i, j]) => Math.hypot(i - e, j - n) < 3)) continue;
    const away = Math.sign((e - x) * a + (n - y) * b) * 1.6, at = edgeAt(p + a * away, q + b * away), to = [at[1] - at[4] * 0.45, at[2] + at[3] * 0.45];
    const l = Math.hypot(to[0] - e, to[1] - n), clear = [e + ((to[0] - e) * 0.3) / l, n + ((to[1] - n) * 0.3) / l]; // off the rail it is made fast to
    if (others.some((o) => over([e, n], to, o)) || (rail && over(clear, to, ring))) continue;
    used.push([e, n]);
    s.rope([e, n, up], [...to, top + 0.3]); s.beam([...to, top - 0.05], [...to, top + 0.35], 0.13, 0.16, BLACK, 8, true);
  }
  if (!middle) return;
  const side = middle.sort((p, q) => edgeAt(p[0], p[1])[0] - edgeAt(q[0], q[1])[0])[0], [d, p, q] = edgeAt(side[0], side[1]);
  if (d > 6) return;
  const f = [(side[0] - p) / d, (side[1] - q) / d];
  gangway(s, [p - f[0] * 0.8, q - f[1] * 0.8, top + 0.05], [side[0] + f[0] * 0.5, side[1] + f[1] * 0.5, side[2] + 0.1], 0.45, { side: STEEL, floor: PLANK });
}

// ---------- On the ships: t from -1 (stern) to 1 (bow), w as a part of the half beam, heights in m

function cabin(m, t0, t1, w, h, wall, top) { const { L, B, deck } = m; m.under = [t0, t1]; m.top = house(m, L * t0, L * t1, B * w, deck(L * (t0 + t1) / 2) - 0.05, h, wall, top, { step: 1.4, nose: 0.4, over: 0.12 }); }
/** On top of the house drawn last. */
function bridge(m, t0, t1, w, h) { const { L, B, s } = m; m.under = [t0, t1]; m.top = house(m, L * t0, L * t1, B * w, m.top - 0.05, h, WHITE, CREAM, { step: 1, nose: 0.5, over: 0.15 }); const u = L * (t0 + t1) / 2; s.beam([u, 0, m.top], [u - 0.2, 0, m.top + 2.6], 0.06, 0.035, CREAM, 5); }
/** A mast on the house drawn last where one stands there, else on deck. */
function pole(m, t, h) { const y = m.under?.[0] < t && t < m.under[1] ? m.top : m.deck(m.L * t); m.s.beam([m.L * t, 0, y - 0.1], [m.L * t - 0.1, 0, y + h * 0.6], 0.05, 0.03, CREAM, 5); }
function box({ s, L, B, deck }, t0, t1, w, h, k) { const y = deck(L * (t0 + t1) / 2); s.box(L * t0, L * t1, -B * w, B * w, y - 0.2, y + h, k, shade(k, 1.05)); }
/** A hatch with its cover in planks or plates. */
function lid({ s, L, B, deck }, t0, t1, w, k) {
  const y = deck(L * (t0 + t1) / 2), n = Math.max(2, Math.round((L * (t1 - t0)) / 1.6)), d = (L * (t1 - t0)) / n;
  s.box(L * t0, L * t1, -B * w, B * w, y - 0.25, y + 0.6, STEEL);
  for (let i = 0; i < n; i++) s.box(L * t0 + i * d + 0.02, L * t0 + (i + 1) * d - 0.02, -B * w - 0.06, B * w + 0.06, y + 0.6, y + 0.7 + 0.03 * (i % 2), worn(k)[(i * 5) % 6]);
}
function things_(m, t0, t1, up = 0) { things(m, m.L * t0, m.L * t1, m.B * 0.6, m.deck(m.L * (t0 < 0 ? Math.min(t1, 0) : t0)) + up * 0.7); }
function stack(m, t, y, h) { funnel(m.s, m.L * t, m.deck(m.L * t) + y - 0.1, h, 0.5, m.floor, CREAM); }
function boats({ s, L, B, deck }, t) { for (const d of [-1, 1]) { const v = d * B * 0.72, y = deck(L * t); lifeboat(s, L * t, v, y + 1.6, 5.4); for (const o of [-1.6, 1.6]) s.beam([L * t + o, v, y - 0.1], [L * t + o, v, y + 1.7], 0.07, 0.07, CREAM, 5); } }
function winch({ s, L, deck }, t) { const u = L * t, y = deck(u); s.beam([u, -0.8, y + 0.45], [u, 0.8, y + 0.45], 0.32, 0.32, STEEL, 10, true); for (const v of [-0.9, 0.9]) s.box(u - 0.35, u + 0.35, v - 0.08, v + 0.08, y - 0.1, y + 0.8, DARK); }
/** A row of crates along the port side. */
function crates({ s, L, B, deck }, t0, t1, w, k) { for (let u = L * t0, i = 0; u < L * t1 - 2; u += 2.6, i++) { const y = deck(u); s.box(u, u + 2.4, B * w - 0.5, B * w + 0.5, y - 0.1, y + 0.7 + 0.12 * (i % 3), worn(k)[(i * 3) % 6]); } }
/** A mast `h` over the deck with its boom lowered towards t1. */
function derrick(m, t, h, t1) { const { s, L, deck } = m, u = L * t, y = deck(u), top = mast(s, u, y, y + h, OCHRE, 0.15), tip = [L * t1, 0, Math.max(y + 3.4, m.top ? m.top + 0.6 : 0)]; s.beam([u + Math.sign(t1 - t) * 0.2, 0, y + 1.6], tip, 0.12, 0.08, OCHRE, 6, true); s.rope(top, tip); for (const d of [-1, 1]) s.rope([top[0], 0, top[2] * 0.96], [u + 1, d * m.side(u + 1) * 0.95, m.rail(u + 1)]); }
function bowsprit({ s, L, rail }) { s.beam([L * 0.86, 0, rail(L * 0.86)], [L + 2.6, 0, rail(L) + 0.7], 0.13, 0.07, WOOD, 6, true); }
/** A tarpaulin over a ridge, from t0 to t1. */
function cover({ s, L, side, rail }, t0, t1, k) {
  const n = Math.max(2, Math.round((L * (t1 - t0)) / 2.4)), T = Array.from({ length: n + 1 }, (_, i) => t0 + ((t1 - t0) * i) / n), h = Math.min(1.5, side(L * (t0 + t1) / 2) * 0.5);
  const at = (t, o, y) => [t * L, o * side(t * L), rail(t * L) + y], up = (i) => h * (1 - (i % 2) * 0.07) * (Math.abs(T[i]) > 0.9 ? 0.7 : 1), tone = (i) => shade(k, i % 2 ? 1 : 0.95);
  for (let i = 0; i < n; i++) {
    const a = T[i], b = T[i + 1];
    s.quad(at(a, -1.02, -0.15), at(b, -1.02, -0.15), at(b, 0, up(i + 1)), at(a, 0, up(i)), tone(i)); s.quad(at(a, 0, up(i)), at(b, 0, up(i + 1)), at(b, 1.02, -0.15), at(a, 1.02, -0.15), tone(i));
  }
  for (const [i, d] of [[0, -1], [n, 1]]) s.poly([at(T[i], -d * 1.02, -0.15), at(T[i], d * 1.02, -0.15), at(T[i], 0, up(i))], k);
}
/** A motor yacht: a long low house with raked ends and dark glass all round, a steering place on its roof. */
export function yacht(m, awning = null) {
  const { s, L, B, deck } = m, y = deck(0) - 0.05, ring = (u0, u1, w) => [[u0, -w], [u1 - 0.9, -w], [u1, -w * 0.5], [u1, w * 0.5], [u1 - 0.9, w], [u0, w]], glass = { ...PANE, hex: '#26323a' };
  s.loft([[ring(-L * 0.62, L * 0.4, B * 0.74), y], [ring(-L * 0.62, L * 0.32, B * 0.72), y + 0.65]], WHITE, WHITE);
  s.loft([[ring(-L * 0.6, L * 0.31, B * 0.71), y + 0.65], [ring(-L * 0.56, L * 0.12, B * 0.62), y + 1.45]], glass, WHITE);
  s.loft([[ring(-L * 0.66, L * 0.14, B * 0.68), y + 1.45], [ring(-L * 0.66, L * 0.1, B * 0.66), y + 1.7]], WHITE, WHITE);
  if (awning) s.box(-L * 0.5, -L * 0.08, -B * 0.55, B * 0.55, y + 1.7, y + 2.25, awning);
  else { s.box(-L * 0.12, -L * 0.04, -B * 0.4, B * 0.4, y + 1.7, y + 2.3, WHITE); s.box(-L * 0.36, -L * 0.24, -B * 0.4, B * 0.4, y + 1.7, y + 2.05, CANVAS); }
  s.beam([-L * 0.56, 0, y + 1.6], [-L * 0.64, 0, y + 3.1], 0.07, 0.04, WHITE, 5); s.box(-L * 0.94, -L * 0.7, -B * 0.5, B * 0.5, y, y + 0.35, WOOD); rails(m, L * 0.42, L * 0.93, '#cfd2d0', 1.6);
}
/** A thick rubber or timber edge all round. */
function fender({ s, L, side, deck }, k) { const T = [-0.985, -0.7, -0.3, 0.1, 0.45, 0.7, 0.86, 0.95]; for (const d of [-1, 1]) for (let i = 1; i < T.length; i++) { const P = (t) => { const y = deck(t * L) - 0.1; return [t * L * 0.99, d * (side(t * L, y) + 0.05), y]; }; s.beam(P(T[i - 1]), P(T[i]), 0.15, 0.15, k, 6, true); } }
/** A small tug: house and wheelhouse forward, funnel, towing post and hook aft. */
function tug(m, k) {
  const { s, L, B, deck } = m;
  cabin(m, -0.22, 0.44, 0.55, 1.5, WHITE, m.floor); bridge(m, 0.06, 0.38, 0.45, 1.7);
  const u = -L * 0.12, y = deck(u) + 1.55; funnel(s, u, y, 1.5, 0.3, m.floor, CREAM); pipe(s, -L * 0.02, B * 0.3, y);
  s.beam([-L * 0.42, 0, deck(-L * 0.42) - 0.1], [-L * 0.42, 0, deck(-L * 0.42) + 0.8], 0.16, 0.16, BLACK, 8, true); s.beam([-L * 0.42, -0.5, deck(-L * 0.42) + 0.55], [-L * 0.42, 0.5, deck(-L * 0.42) + 0.55], 0.08, 0.08, BLACK, 6, true);
  fender(m, k); things_(m, -0.85, -0.5);
}

// ---------- Pontoons and barges

/** Plates of an old steel deck: paint worn off to a different degree on each, some rusting. None of the tones is one of worn(): these are photographed concrete, those smooth paint. */
const decking = (k) => [0.91, 0.96, 0.99, 0.93, 1.03].map((f) => shade(k, f)).toSpliced(2, 0, mixed(k, mixed(k, RUSTY))).concat(mixed(shade(k, 0.99), RUSTY));
const arc = (u, r, w, from) => Array.from({ length: 9 }, (_, i) => { const a = (from + i / 8) * Math.PI; return [u + Math.cos(a) * r, Math.sin(a) * w]; });
/** Its outline, counter-clockwise: square, or with the front (1), the back (-1) or both ends (2) round. */
function plan(L, B, round, room) {
  const r = Math.min(B * 0.9, L * 0.4, room), front = round > 0 ? arc(L - r, r, B, -0.5) : [[L, -B], [L, B]], back = round === 2 || round < 0 ? arc(-L + r, r, B, 0.5) : [[-L, B], [-L, -B]];
  return [...front, ...back];
}
function flat(s, [e, n, turn, long, wide, top, paint, deck, round, load]) {
  const L = long / 2, B = wide / 2, a = turn * deg, c = Math.cos(a), k = Math.sin(a), seed = Math.round(e * 3 + n), hole = load.find(([f]) => f === hold), ring = plan(L, B, round, hole ? L - hole[1] / 2 : L), sides = worn(paint), tones = decking(deck);
  s.at(e, n, a);
  // Sides in plates, a dark edge at the water and a rubbing strake.
  ring.forEach(([u0, v0], i) => {
    const [u1, v1] = ring[(i + 1) % ring.length], N = Math.max(1, Math.round(Math.hypot(u1 - u0, v1 - v0) / 3));
    for (let j = 0; j < N; j++) {
      const P = (f, y) => [u0 + (u1 - u0) * f, v0 + (v1 - v0) * f, y], p = j / N, q = (j + 1) / N, tone = sides[(seed + i * 3 + j * 7) % 6];
      s.quad(P(p, -1), P(q, -1), P(q, 0.22), P(p, 0.22), BOTTOMS[seed % 4]); s.quad(P(p, 0.22), P(q, 0.22), P(q, top), P(p, top), tone);
    }
    s.beam([u0, v0, top - 0.1], [u1, v1, top - 0.1], 0.09, 0.09, RIM, 5);
  });
  const m = { s, L, B, y: top, seed, deck, paint };
  if (hole) for (const d of [-1, 1]) s.poly([[d * hole[1] / 2, -d * B], ...ring.filter(([u]) => u * d >= hole[1] / 2), [d * hole[1] / 2, d * B]].map(([u, v]) => [u, v, top]), tones[4]);
  else if (round) s.poly(ring.map(([u, v]) => [u, v, top]), tones[3]);
  else { // plates of the deck, each worn in its own way
    const nu = Math.max(2, Math.round(long / 6)), nv = Math.max(1, Math.round(wide / 2.2)), U = (i) => -L + (long * i) / nu, V = (j) => -B + (wide * j) / nv;
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) s.quad([U(i), V(j), top], [U(i + 1), V(j), top], [U(i + 1), V(j + 1), top], [U(i), V(j + 1), top], tones[(seed + i * 5 + j * 11) % 6]);
  }
  if (paint !== WOOD) grime(m, ring);
  for (const [part, ...q] of load) part(m, ...q);
  const inner = (d) => d * (L - 0.8 - (round === 2 || round === d ? B * 0.9 : 0)), cleats = [-1, 1].flatMap((d) => [-B + 0.27, B - 0.27].map((v) => [inner(d), v]));
  for (const [u, v] of cleats) s.beam([u, v, top - 0.05], [u, v, top + 0.4], 0.13, 0.15, BLACK, 7, true);
  const at = ([u, v]) => [e + u * c - v * k, n + u * k + v * c];
  return { ring: ring.map(at), cleats: cleats.map((p) => [...at(p), top + 0.3]), middle: null };
}
/** Rust: in stripes down the sides, in ragged patches on the deck. */
function grime({ s, L, B, y, seed, deck, paint }, ring) {
  ring.forEach(([u0, v0], i) => {
    const [u1, v1] = ring[(i + 1) % ring.length], l = Math.hypot(u1 - u0, v1 - v0), x = (u1 - u0) / l, z = (v1 - v0) / l, P = (d, h) => [u0 + x * d + z * 0.02, v0 + z * d - x * 0.02, h];
    for (let j = 0; j < Math.floor(l * 0.8); j++) { const r = (k) => ((seed + i * 5 + j * 11 + k * 7) % 13) / 13, d = Math.min(l - 0.4, 0.4 + (j + r(1)) * 1.25), w = 0.04 + 0.1 * r(2), h = y * (0.1 + 0.5 * r(3)) + 0.1; s.quad(P(d - w * 0.4, h), P(d + w * 0.4, h), P(d + w, y - 0.18), P(d - w, y - 0.18), r(4) > 0.35 ? mixed(paint, RUSTY) : shade(paint, 0.7)); }
  });
  if (deck === TIMBER || ring.length > 4) return;
  for (let j = 0; j < L * B * 0.09; j++) {
    const r = (k) => ((seed * 3 + j * 17 + k * 29) % 31) / 31, a = 0.4 + 1.1 * r(1), b = 0.3 + 0.7 * r(2), u = (r(3) * 2 - 1) * (L - a - 0.2), v = (r(4) * 2 - 1) * (B - b - 0.2);
    s.poly(Array.from({ length: 7 }, (_, i) => { const q = (i / 7) * 2 * Math.PI, f = 0.6 + 0.4 * r(5 + i); return [u + Math.cos(q) * a * f, v + Math.sin(q) * b * f, y + 0.012]; }), decking(deck)[j % 3 ? 6 : 0]);
  }
}
/** An open hold, `long` by `wide`: coaming all round, sloping sides, a dirty floor; the decks beside it. */
function hold({ s, L, B, y, deck }, long, wide, lining) {
  const a = long / 2, w = wide / 2, f = 0.35, up = y + 0.7, tones = decking(deck), N = Math.round(long / 3), U = (i) => -a + (long * i) / N;
  for (let i = 0; i < N; i++) for (const d of [-1, 1]) {
    const [p, q] = d < 0 ? [-B, -w] : [w, B], v = d * w, in_ = d * w * 0.62, k = shade(lining, 0.86 + 0.05 * ((i * 5 + d) & 3)), c = d < 0 ? [U(i + 1), U(i)] : [U(i), U(i + 1)];
    s.quad([U(i), p, y], [U(i + 1), p, y], [U(i + 1), q, y], [U(i), q, y], tones[(i * 5 + d + 1) % 6]);
    const mid = (g) => [in_ + (v - in_) * g, f + (up - f) * g], [m0, h0] = mid(0.3 + 0.08 * (i % 3)), [m1, h1] = mid(0.3 + 0.08 * ((i + 1) % 3)), [ma, ha, mb, hb] = d < 0 ? [m1, h1, m0, h0] : [m0, h0, m1, h1];
    s.quad([c[0], in_, f], [c[1], in_, f], [c[1], mb, hb], [c[0], ma, ha], mixed(k, HOLD)); s.quad([c[0], ma, ha], [c[1], mb, hb], [c[1], v, up], [c[0], v, up], k); // the slope inside, dirty below
    s.quad([c[1], v + d * 0.12, y], [c[0], v + d * 0.12, y], [c[0], v + d * 0.12, up], [c[1], v + d * 0.12, up], tones[i % 3]);
    s.quad([U(i), Math.min(v, v + d * 0.12), up], [U(i + 1), Math.min(v, v + d * 0.12), up], [U(i + 1), Math.max(v, v + d * 0.12), up], [U(i), Math.max(v, v + d * 0.12), up], deck);
    if (i % 2) s.beam([U(i), v + d * 0.45, y], [U(i), v + d * 0.12, up - 0.1], 0.05, 0.05, RIM, 4);
  }
  s.quad([-a, -w * 0.62, f], [a, -w * 0.62, f], [a, w * 0.62, f], [-a, w * 0.62, f], HOLD);
  // On the decks fore and aft: a windlass, a hatch down, double bollards.
  for (const d of [-1, 1]) {
    const u = d * (a + 1.9), k = d * (a + 3.4); if (Math.abs(k) + 0.6 > L - 0.6) continue;
    s.beam([u, -0.7, y + 0.45], [u, 0.7, y + 0.45], 0.3, 0.3, STEEL, 10, true); for (const v of [-0.8, 0.8]) s.box(u - 0.35, u + 0.35, v - 0.07, v + 0.07, y - 0.05, y + 0.8, DARK);
    s.box(k - 0.45, k + 0.45, B * 0.25 - 0.45, B * 0.25 + 0.45, y - 0.05, y + 0.4, deck); s.railing([[u - 0.6, -B * 0.62], [u + 0.6, -B * 0.62]], y, 1, STEEL, 1.2, true);
  }
  for (const d of [-1, 1]) {
    const i = d * (a - 0.02); s.quad([i, d * w, f], [i, -d * w, f], [i, -d * w, up], [i, d * w, up], HOLD); // inside
    s.box(Math.min(d * a, d * (a + 0.12)), Math.max(d * a, d * (a + 0.12)), -w - 0.12, w + 0.12, y - 0.1, up, deck);
  }
}
/** A small house or cover from u0 to u1 and across from v0 to v1. */
function roof({ s, y }, u0, u1, v1, h, wall, top, v0 = -v1) {
  const [a, b] = v0 < v1 ? [v0, v1] : [v1, v0], p = [[u0, a], [u1, a], [u1, b], [u0, b]];
  s.prism(p, y - 0.05, y + h, wall, top);
  if (h > 1.8) { s.windows(p, y + 1, y + h - 0.4, PANE, { step: 1.3, gap: 0.5, out: 0.04 }); s.box(u0 - 0.1, u1 + 0.1, a - 0.1, b + 0.1, y + h, y + h + 0.1, top); s.box(u0 - 0.05, u0 + 0.05, (a + b) / 2 - 0.4, (a + b) / 2 + 0.4, y, y + 1.95, STEEL); }
}
function box_({ s, y }, u0, u1, v0, v1, h, k) { s.box(u0, u1, v0, v1, y - 0.05, y + h, k, shade(k, 1.05)); }
/** A pole that holds the pontoon in place, in its collar. */
function spud({ s, y }, u, v, h) { s.beam([u, v, y - 0.2], [u, v, y + h], 0.26, 0.26, RUST, 10, true); s.beam([u, v, y - 0.1], [u, v, y + 0.6], 0.42, 0.42, STEEL, 10, true); }
/** Pipes or piles side by side on timbers. */
function pipes({ s, y }, u0, u1, n, r, v = 0) {
  for (let i = 0; i < n; i++) { const w = v + (i - (n - 1) / 2) * (r * 2 + (n > 2 ? 0.55 : 0.9)); s.beam([u0 + (i % 2) * 0.6, w, y + r + 0.15], [u1 - ((i * 3) % 4) * 0.3, w, y + r + 0.15], r, r, [RUST, '#96644a'][i % 2], 10, true); }
  for (let u = u0 + 1; u < u1; u += 5) s.box(u - 0.1, u + 0.1, v - n * (r + 0.3) - 0.3, v + n * (r + 0.3) + 0.3, y - 0.02, y + 0.16, WOOD);
}
/** What lies about on a deck: coils, chests, boards. */
function clutter({ s, L, B, y, seed }, n) {
  for (let i = 0; i < n; i++) {
    const r = (k) => ((seed * 7 + i * 13 + k * 5) % 17) / 17, u = (-0.8 + (1.6 * (i + r(1) * 0.6)) / n) * L, v = (r(2) - 0.5) * 1.5 * B;
    if (i % 3 === 1) s.beam([u, v, y - 0.02], [u, v, y + 0.25], 0.5, 0.5, BLACK, 10, true); else s.box(u - 0.4 - r(3) * 0.6, u + 0.4 + r(3) * 0.6, v - 0.35, v + 0.35, y - 0.02, y + 0.2 + 0.5 * r(4), [WOOD, STEEL, RUST, SLATE][(seed + i) % 4]);
  }
}
/** A dark grating on a low frame. */
function grid({ s, y }, u0, u1, w) { s.box(u0, u1, -w, w, y, y + 0.35, TAR); for (let v = -w + 0.4; v < w; v += 0.8) s.beam([u0, v, y + 0.4], [u1, v, y + 0.4], 0.05, 0.05, STEEL, 4); }
/** Double bollards along the edges. */
function bitts({ s, L, B, y }) { for (let u = -L * 0.7; u < L * 0.72; u += L * 0.35) for (const d of [-1, 1]) for (const o of [-0.35, 0.35]) s.beam([u + o, d * (B - 0.45), y - 0.05], [u + o, d * (B - 0.45), y + 0.5], 0.13, 0.15, BLACK, 7, true); }
/** A low kerb along the outer side and the ends. */
function lip({ s, L, B, y }) { const [l, b] = [L - 0.03, B - 0.03]; s.box(-l, l, -b, -b + 0.2, y - 0.05, y + 0.45, SLATE); for (const d of [-1, 1]) s.box(Math.min(d * l, d * (l - 0.2)), Math.max(d * l, d * (l - 0.2)), -b + 0.2, b, y - 0.05, y + 0.45, SLATE); }
function winches({ s, B, y }, u) { for (const d of [-1, 1]) { const v = d * B * 0.38; s.beam([u, v - 0.7, y + 0.6], [u, v + 0.7, y + 0.6], 0.42, 0.42, STEEL, 12, true); for (const o of [-0.8, 0.8]) s.box(u - 0.5, u + 0.5, v + o - 0.08, v + o + 0.08, y - 0.05, y + 1.05, DARK); s.box(u - 1.6, u - 0.8, v - 0.5, v + 0.5, y - 0.05, y + 0.9, OCHRE); } }
/** The crane barge: machinery house and drum aft, and ahead of it a wide frame of lattice girders, lowered until it lies just over the water between its neighbours. */
function crane(m) {
  const { s, L, B, y } = m, far = L + 18, w = B * 0.86, g = 1.1, at = (i) => 1.5 + ((far - 1.5) * i) / 9;
  roof(m, -5.2, -1.4, 2.6, 2.7, WHITE, GREY, -1.4); box_(m, -6, -2, -4, -2, 1.5, ORANGE); box_(m, -1, 1.3, -4.2, -3.4, 0.6, '#d9c02e'); winches(m, -7.2);
  for (const v of [-w, -w / 3, w / 3, w]) {
    box_(m, 1.35, 1.75, v - 0.16, v + 0.16, 0.45, STEEL); // its hinge on deck
    for (const h of [0.3, 0.3 + g]) s.beam([1.5, v, y + h], [far, v, y + h], 0.09, 0.09, RUST, 4);
    for (let i = 0; i < 9; i++) s.beam([at(i), v, y + (i % 2 ? 0.3 + g : 0.3)], [at(i + 1), v, y + (i % 2 ? 0.3 : 0.3 + g)], 0.05, 0.05, RUST, 4);
  }
  for (let i = 0; i <= 9; i += 1.5) for (const h of [0.3, 0.3 + g]) s.beam([at(i), -w, y + h], [at(i), w, y + h], 0.07, 0.07, i % 3 ? RUST : SLATE, 4);
  for (const v of [-1, 1]) { s.beam([-0.6, v * 1.6, y - 0.05], [0.4, 0, y + 8], 0.14, 0.1, OCHRE, 6, true); s.beam([-9, v * 0.6, y - 0.05], [0.4, 0, y + 8], 0.09, 0.07, OCHRE, 5, true); s.rope([0.4, 0, y + 8], [far - 1, v * 4, y + 0.3 + g]); }
}
