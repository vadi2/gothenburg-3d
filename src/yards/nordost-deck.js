// The garden on the roof of the low flats at Nordostpassagen in Masthugget (-1158, 1700) and the sand yards for children below it (T42), read off the city's aerial photo of 2025 (CC0) to
// about half a metre. All heights, the posts under the roofs, and which toy is which are guesses. Metres, x east and z south; an area is [x0, z0, x1, z1]. docs/reference/masthugget-heights.md
import { onGround } from './skar-play.js';

/** What one walks on up there, m over the game's sea: the roof in buildings/districts/masthugget-heights.js less its rim. */
export const DECK = 32.4;
const UNDER = 0.6; // m from there down to where roof-works.js begins, which is one parapet below the edge of any roof

const piece = (skin, walls) => ([x0, z0, x1, z1]) => ({ at: [x0, z0, x1, z0, x1, z1, x0, z1], skin, walls: UNDER + walls }), slabs = piece('concrete', 0.03), bed = piece('moss', 0.2), lawn = piece('lawn', 0.05);
/** For roof-works.js: slabs across the beds to the four doors in the long house, in the strip along it. */
export const DOOR_PATHS = [[-1161.2, 1665.4, -1158.1, 1668.4], [-1161.2, 1686.8, -1158.1, 1689.8], [-1161.2, 1707.2, -1158.1, 1710]].map(slabs);
/** Along the walk: beds on its western side where it swings out, one along the eastern edge, and one across its end. */
const EDGE_BEDS = [[-1154.2, 1655, -1153, 1665], [-1154.2, 1668.5, -1153, 1687], [-1153.7, 1689.5, -1153, 1707], [-1154.2, 1710, -1153, 1723.5]], WEST_BEDS = [[-1158.1, 1690, -1156.8, 1706.6], [-1158.1, 1710.6, -1157.3, 1718]], END_BED = [-1156.8, 1724.4, -1153, 1728.4];
export const WALK_BEDS = [...EDGE_BEDS, ...WEST_BEDS, END_BED].map(bed);
/** The wide part in the south is lawn, with slabs laid through it and beds along its edges. */
const SOUTH_BEDS = [[-1167.4, 1733, -1164.8, 1746], [-1158.1, 1753, -1157.1, 1757.5], [-1154.6, 1752.6, -1153, 1760], [-1166.6, 1757.7, -1157.6, 1759]];
export const SOUTH_WORKS = [
  ...[[-1160.8, 1718, -1158.1, 1727.4], [-1168, 1727.4, -1153, 1731], [-1161.4, 1731, -1159.6, 1749], [-1167, 1749, -1153, 1752], [-1157.1, 1752, -1154.7, 1760], [-1157.2, 1735.8, -1153.6, 1741.4]].map(slabs),
  ...[[-1164.8, 1732, -1162.2, 1746], [-1158.6, 1742, -1153, 1748.4], [-1166.6, 1753, -1160.6, 1757.5]].map(lawn), ...SOUTH_BEDS.map(bed),
];

/** For BESIDE in features/pitches.js: the yards' floor, and the bare soil and the slabs south of them. */
export const NORDOST_GROUND = [
  ['sand', [[-1152.6, 1677.6], [-1148.8, 1677.6], [-1148.8, 1689], [-1143.3, 1689], [-1143.3, 1706], [-1152.6, 1706]]],
  ['sand', [[-1152.6, 1710.2], [-1143.4, 1710.2], [-1143.4, 1727], [-1144.4, 1727.6], [-1152.6, 1727.6]]],
  ['turf', [[-1148.6, 1694], [-1144, 1694], [-1144, 1698], [-1148.6, 1698]]],
  ['turf', [[-1144.4, 1698.6], [-1143.3, 1698.6], [-1143.3, 1706], [-1148.6, 1706], [-1148.6, 1705], [-1144.4, 1705]]],
  ['trodden', [[-1150, 1732], [-1148, 1731.2], [-1143.4, 1731.2], [-1142.7, 1732], [-1142.7, 1739.4], [-1150, 1739.4]]],
  ['stone', [[-1149.7, 1739.4], [-1142.6, 1739.4], [-1144.2, 1744.6], [-1149.7, 1744.6]]],
  ['trodden', [[-1149.7, 1744.6], [-1144.2, 1744.6], [-1146, 1748.6], [-1147.4, 1749.2], [-1149.7, 1748]]],
];

/** What stands there, as [x, z, m wide from west to east, m deep, m from its floor, m high, colour]. */
const WHITE = '#e3e2dc', FELT = '#3b4046', TIMBER = '#86694e', BATTEN = '#735942', DOOR = '#5d4a3a', POST = '#55585a';
/** On four posts: roofs over the doors, on the deck; sails over the sand, on the ground. */
const roof = ([x, z, w, d], y, colour) => [[x, z, w, d, y, 0.12, colour], ...[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, k]) => [x + i * (w / 2 - 0.12), z + k * (d / 2 - 0.12), 0.09, 0.09, 0, y, POST])];
export const ON_DECK = [[-1160.2, 1666.4, 2, 3.2], [-1160.2, 1687.9, 2, 3.2], [-1160.2, 1708.4, 2, 3.2], [-1166.8, 1729.4, 2.2, 3.2], [-1166.8, 1751, 2.2, 3]].flatMap((r) => roof(r, 2.5, WHITE));
/** The eastern edge, x and from z to z: a rail on posts, and where the city's survey has half-round bays in the wall, those, from the ground up. */
const EDGE = -1152.85, FROM = 1653.8, TO = 1762.8, POSTS = 45, RAIL = 1.05, BAYS = [1667.2, 1688.2, 1709, 1729.8];
export const RAILS = [[EDGE, (FROM + TO) / 2, 0.05, TO - FROM, RAIL - 0.05, 0.05, POST], [EDGE, (FROM + TO) / 2, 0.03, TO - FROM, RAIL / 2, 0.03, POST], ...Array.from({ length: POSTS + 1 }, (_, i) => [EDGE, FROM + ((TO - FROM) * i) / POSTS, 0.05, 0.05, 0, RAIL, POST])];
export const BAY_WALLS = BAYS.flatMap((z) => [[-1152.45, z, 0.7, 2.2], [-1152.2, z, 0.6, 1.4]]);
/** The two playhouses, which are solid: a wooden box under a flat roof. */
export const SHEDS = [[-1146.7, 1692.3, 1.5, 2.5, 1.7], [-1146.4, 1724.9, 1.5, 2.4, 1.7]];
/** Battens over the joints of its boards, and a door in each long side. */
const EVERY = 0.3; // m
const along = (from, to, many = Math.round((to - from) / EVERY)) => Array.from({ length: many + 1 }, (_, i) => from + ((to - from) * i) / many);
const boards = ([x, z, w, d, h]) => [
  ...along(x - w / 2, x + w / 2).map((at) => [at, z, 0.05, d + 0.05, -0.4, h + 0.4, BATTEN]),
  ...along(z - d / 2, z + d / 2).map((at) => [x, at, w + 0.05, 0.05, -0.4, h + 0.4, BATTEN]),
  [x, z, w + 0.08, 0.7, 0, 1.4, DOOR],
];
/** Dark roofs over the two footways that the map has from the lane to the entrances in the deck's wall; that they stand on posts is a guess. */
const WAYS = [[-1146.8, 1688.1, 3.7, 1.7], [-1149.8, 1709, 3.6, 1.7], [-1145.5, 1709, 4, 1.7]];
export const ON_GROUND = [
  ...SHEDS.flatMap(([x, z, w, d, h]) => [[x, z, w, d, -0.4, h + 0.4, TIMBER], ...boards([x, z, w, d, h]), [x, z, w + 0.24, d + 0.24, h, 0.1, FELT]]),
  ...WAYS.flatMap((r) => roof(r, 2.4, FELT)),
  ...[[-1149.4, 1712.8, 3.2, 0.8], [-1149.4, 1713.8, 3.2, 0.8], [-1145.3, 1712.8, 3.2, 0.8], [-1145.3, 1713.8, 3.2, 0.8]].flatMap((r) => roof(r, 2.2, WHITE)),
];

/** Shrubs, as ctx.gardenHedges takes them. On the deck they stand in its beds; the others on the ground, north of the yards, between them and the lane, and south of them. */
const row = ([x0, z0, x1, z1], i, top) => {
  const long = z1 - z0 > x1 - x0;
  return { x: (x0 + x1) / 2, z: (z0 + z1) / 2, rot: long ? 0 : Math.PI / 2, len: (long ? z1 - z0 : x1 - x0) - 0.4, wide: Math.min(z1 - z0, x1 - x0) * 0.9, kind: 'shrubs', h: 0.5 + 0.4 * ((i * 0.618) % 1), luck: (i * 0.382) % 1, ...(top && { top }) };
};
const STRIP = [[-1161, 1655, -1158.6, 1665], [-1161, 1669, -1158.6, 1686.4], [-1161, 1690.2, -1158.6, 1706.6], [-1161, 1710.6, -1158.6, 1718]];
const LOW = [[-1152.2, 1669, -1150.2, 1676.6], [-1150, 1669, -1148.2, 1676.6], [-1148.4, 1677.4, -1146.6, 1686.6], [-1148.6, 1728, -1143.8, 1729], [-1152.4, 1732, -1150.4, 1747], [-1152.4, 1752, -1149.4, 1760]];
export const NORDOST_SHRUBS = [...[...EDGE_BEDS, ...WEST_BEDS, END_BED, ...SOUTH_BEDS, ...STRIP].map((r, i) => row(r, i, DECK + 0.1)), ...LOW.map((r, i) => row(r, i))];

/** For placePlay(). */
export const nordostPlay = (ctx) => [
  { x: -1148, z: 1692, r: 17, edge: [], things: onGround(ctx, [['rocker', -1151, 1679.4, 0.2, 0.3, 1], ['rocker', -1151, 1685.4, 0.1, 0.6, 2], ['logs', -1150.9, 1693.4, 1.6, 0.4, 3], ['rocker', -1150.9, 1702.4, 0.2, 0.8, 0], ['tower', -1146, 1702.2, 0.1, 0.5, 1]]) },
  { x: -1148, z: 1719, r: 12, edge: [], things: onGround(ctx, [['tower', -1146, 1718, 0.1, 0.4, 2], ['logs', -1149.4, 1724, 0.5, 0.7, 3], ['rocker', -1149.4, 1720.4, 0.8, 0.2, 1], ['rocker', -1149.8, 1716, 0.3, 0.5, 0]]) },
];
