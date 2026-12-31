// What stands in the river on both sides of Hisingsbron and before Ringön, which the map does not have: the jetties that lead ships through the bridge,
// round islands of concrete in line with them, two old breakwaters of timber with barges behind them, five short piers. Read off the city's aerial photo
// of 2025 (docs/reference/hisingsbron-water.md); all heights come from the length of the shadows and are rough. No three.js or ctx here.
import { DROP } from '../core/low-water.js';
import { BASIN_AFLOAT, BASIN_BOOMS, BASIN_PIERS } from './ringon-basin.js';

/** As HARBOUR_MOUTH (harbour-mouth.js). up: m higher than other piers. free: no way leads there. */
export const BY_HISINGSBRON = [
  { free: true, up: 1, p: [870, 8540, 2112, 9401, 2135, 9400, 2143, 9373, 890, 8505, 870, 8540] }, // the bridge's jetties: east side, south
  { free: true, up: 1, p: [656, 8800, 1081, 9141, 1106, 9118, 1101, 9099, 677, 8769, 656, 8800] }, // east side, north
  { free: true, up: 1, p: [-16, 8305, 392, 8589, 424, 8580, 17, 8279, 7, 8274, -16, 8305] }, // west side, north
  { free: true, up: 1, p: [193, 7997, 578, 8285, 612, 8262, 231, 7968, 212, 7965, 193, 7997] }, // west side, south
  { colour: 'concrete', p: [2088, 11442, 2106, 11448, 2204, 11284, 2186, 11274, 2088, 11442] }, // before Ringön, from the west; the game's shore lies up to 6 m further out than the photo's, so they begin there
  { colour: 'wood', p: [2072, 11472, 2080, 11478, 2104, 11441, 2096, 11436, 2072, 11472] },
  { colour: 'concrete', p: [2182, 11540, 2200, 11544, 2312, 11380, 2293, 11368, 2182, 11540] },
  { colour: 'concrete', p: [2284, 11587, 2302, 11589, 2390, 11484, 2370, 11470, 2284, 11587] },
  { colour: 'concrete', p: [2280, 11617, 2384, 11684, 2404, 11650, 2468, 11554, 2450, 11539, 2390, 11640, 2302, 11582, 2280, 11617] },
  { colour: 'concrete', p: [2440, 11732, 2456, 11736, 2536, 11626, 2518, 11612, 2440, 11732] },
  ...BASIN_PIERS,
].map((q) => ({ c: 'pier', colour: 'concrete', ...q }));

/** Middle of the islands, east and north, and the way to the fairway, where their round side is. */
const ISLANDS = [
  ...[[186.4, 975.6], [166.9, 959.4], [147.5, 943.6], [128.2, 927.6], [-20.6, 815.5], [-40.8, 801.1], [-61.4, 786.7]].map((p) => [p, [0.6, -0.8]]),
  ...[[1.8, 782.7], [-17.5, 766.8], [-37.1, 751]].map((p) => [p, [-0.6, 0.8]]),
];
const ROUND = 2.5, ISLAND = 1.2; // m: radius, and how far they stand above the street

/** Middle of the walls, m east and north. They are one row of planks with a pile behind it every EVERY m. */
export const BREAKWATERS = [
  [[252, 1055.6], [269.9, 1072.6], [295.4, 1097.3], [309.8, 1111.7], [323.4, 1121.6], [333.6, 1127.8], [347.2, 1135.8], [362.5, 1145.4], [379.5, 1156.2], [391.9, 1165.6]],
  [[464.5, 1209.7], [570.9, 1276.5]],
];
const EVERY = 7.4, RIB = 1.5, WALL = 3.4, PILE = 4.5; // m: from pile to pile, and between the thinner ones on the side of the fairway (a guess); above the water: top of the planks, top of the piles
/** Single piles, m east and north. */
const PILES = [[489.4, 1259], [497.4, 1247.8], [454.3, 1218.7], [540.2, 1269.9], [382.6, 1189.6], [317.1, 1144.5]];

/** What floats there: ring, east and north; m above the water; colour of deck and sides. */
export const AFLOAT_THERE = [
  { ring: [[286.9, 1126.7], [293.3, 1116.8], [318.3, 1133.8], [311.5, 1142.5]], high: 1, deck: 'pale-green', side: 'chain' },
  { ring: [[302.5, 1122.2], [308.6, 1113.2], [333, 1130.4], [327.3, 1138.4]], high: 1.1, deck: 'pier', side: 'chain' },
  { ring: [[231.5, 1078], [228.8, 1072.6], [250.2, 1059.4], [252.5, 1063.8]], high: 0.8, deck: 'pale-green', side: 'chain' },
  { ring: [[522.6, 1302.1], [535.9, 1280.7], [541.9, 1283.9], [528.6, 1305.5]], high: 1.2, deck: 'rusty', side: 'old-rust' },
  { ring: [[530.6, 1304.5], [543.6, 1283.1], [549.3, 1286.6], [535.9, 1307.7]], high: 1.2, deck: 'rusty', side: 'old-rust' },
  { ring: [[471.2, 1218.4], [471.9, 1216.9], [489, 1228.1], [487.6, 1230.4]], high: 0.35, deck: 'wood', side: 'pile' },
  { ring: [[124, 1118.2], [126.2, 1115.8], [144.8, 1131.5], [143, 1133.8]], high: 0.5, deck: 'plank', side: 'pier' }, // the jetty with arms
  ...BASIN_AFLOAT,
];
const ARMS = [[[128, 1121.5], [120, 1130.3]], [[130.2, 1118.5], [137.7, 1109.5]], [[135.5, 1127.5], [127.2, 1136.5]], [[137.5, 1124.8], [145.3, 1115.8]], [[142.2, 1133.2], [134.8, 1142.5]], [[144.5, 1131], [152.7, 1122]], ...BASIN_BOOMS];
/** Two frames of white beams by the hotel ship: the corners of each, long sides first to second and third to fourth. */
const FRAMES = [[[298.6, 979.4], [302.3, 965.9], [299, 965.3], [295.6, 978.8]], [[402.6, 1047.9], [412, 1038.2], [409.3, 1036.5], [400.2, 1046.3]]];

const mid = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

/** ground(x, z): height of the street there. */
export function drawByHisingsbron(structure, ground) {
  const street = ([e, n]) => ground(e, -n), at = ([e, n], y) => [e, y, -n];
  const solid = (ring, low, high, top, side) => { // ring counter-clockwise, seen on the map
    ring.forEach((a, i) => { const b = ring[(i + 1) % ring.length]; structure.quad(...at(a, low), ...at(b, low), ...at(b, high), ...at(a, high), side); });
    for (let i = 1; i + 1 < ring.length; i += 2) structure.quad(...at(ring[0], high), ...at(ring[i], high), ...at(ring[i + 1], high), ...at(ring[i + 2] ?? ring[0], high), top);
  };
  for (const [c, [dx, dy]] of ISLANDS) {
    const y = street(c) + ISLAND, half = (r, o = 0) => Array.from({ length: 10 }, (_, i) => { const a = ((i / 9) - 0.5) * Math.PI; return [c[0] + (dx * Math.cos(a) - dy * Math.sin(a)) * r - dx * o, c[1] + (dy * Math.cos(a) + dx * Math.sin(a)) * r - dy * o]; });
    solid(half(ROUND, 1), y - ISLAND - DROP - 0.5, y, 'concrete', 'pier');
    const rim = half(ROUND + 0.15, 1); // a fender of dark timber round the side where ships pass
    for (let i = 1; i < rim.length; i++) for (const h of [-0.35, -1.3]) structure.beam(at(rim[i - 1], y + h), at(rim[i], y + h), 0.14, 0.14, 'chain');
    structure.beam(at(c, y), at(c, y + 0.45), 0.16, 0.16, 'chain');
  }
  for (const line of BREAKWATERS) {
    let next = 0;
    line.slice(1).forEach((b, i) => {
      const a = line[i], sea = street(a) - DROP, l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = (a[1] - b[1]) / l, ny = (b[0] - a[0]) / l; // n: away from the fairway
      const off = ([e, n], o) => [e + nx * o, n + ny * o];
      solid([off(a, -0.12), off(b, -0.12), off(b, 0.12), off(a, 0.12)], sea - 0.5, sea + WALL, 'wood', 'wood');
      for (let k = 0, n = Math.round(l / RIB); k < n; k++) { const p = off(mid(a, b, (k + 0.5) / n), -0.2); structure.beam(at(p, sea - 0.5), at(p, sea + WALL - 0.25 - 0.3 * ((k * 0.618) % 1)), 0.13, 0.12, 'pile'); }
      for (const h of [WALL, 1.6]) structure.beam(at(off(a, 0.12), sea + h), at(off(b, 0.12), sea + h), 0.17, 0.17, 'wood');
      for (; next < l; next += EVERY) { const p = off(mid(a, b, next / l), 0.4); structure.beam(at(p, sea - 0.5), at(p, sea + PILE), 0.18, 0.16, 'pile'); }
      next -= l;
    });
  }
  for (const p of PILES) structure.beam(at(p, street(p) - DROP - 0.5), at(p, street(p) - DROP + 3), 0.3, 0.2, 'pile');
  for (const { ring, high, deck, side } of AFLOAT_THERE) { const sea = street(ring[0]) - DROP; solid(ring, sea - 0.3, sea + high, deck, side); }
  for (const [a, b] of ARMS) { const y = street(a) - DROP + 0.25; structure.beam(at(a, y), at(b, y), 0.2, 0.2, 'alu'); structure.beam(at(mid(a, b, 0.85), y - 0.2), at(b, y - 0.2), 0.35, 0.35, 'pier'); }
  for (const [a, b, c, d] of FRAMES) {
    const y = street(a) - DROP + 0.25, bar = (p, q) => structure.beam(at(p, y), at(q, y), 0.16, 0.16, 'white');
    bar(a, b); bar(c, d);
    for (let k = 0; k <= 4; k++) { bar(mid(a, b, k / 4), mid(d, c, k / 4)); if (k < 4) bar(mid(a, b, k / 4), mid(d, c, (k + 1) / 4)); }
  }
}
