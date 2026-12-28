// Krokslätt north of z 2300: houses by Utlandagatan and Mölndalsvägen and in Olofshöjd whose roofs are more than a colour. After the city's aerial photo of 2025;
// the rise of the roofs is a guess from it. docs/reference/krokslatt-north.md
import { INDUSTRY, LAMELLA, PLAIN } from '../styles.js';
import { LOOKS as EKLANDAGATAN } from './eklandagatan.js';
import { houseAt, settleHouses } from './settle.js';

/** Corners of a field on a roof: u metres along its first edge, v across; a, b, c are three corners of the roof, going round. */
function field([ax, az], [bx, bz], [cx, cz]) {
  const long = Math.hypot(bx - ax, bz - az), wide = Math.hypot(cx - bx, cz - bz);
  const p = (u, v) => [ax + ((bx - ax) * u) / long + ((cx - bx) * v) / wide, az + ((bz - az) * u) / long + ((cz - bz) * v) / wide];
  const outline = (...corners) => corners.flatMap(([u, v]) => p(u, v));
  return { long, wide, outline, quad: (u0, v0, u1, v1) => outline([u0, v0], [u1, v0], [u1, v1], [u0, v1]) };
}

const IRON = { cols: ['#2e3032'], every: 4, min: 9 }; // balconies

/** Brick under a flat roof in the colour `top` with a steep edge of grey sheet. */
const bend = (wall, top) => ({ ...EKLANDAGATAN.eklaBlock, walls: [wall], roof: 'flat', sheet: '#656c75', skirt: [2.4, 2.8, top, 1] });

/** A ridge roof on low walls. `first`, `last`: a hip at that end. */
function ridgeRoof({ long, wide, outline }, skin, rise, [first, last]) {
  const half = wide / 2, u0 = first ? half : 0, u1 = long - (last ? half : 0);
  const face = (...corners) => ({ at: outline(...corners), ridge: 1, skin, rise });
  const pieces = [0, wide].map((v) => face([0, v], [long, v], [u1, half], [u0, half]));
  if (first) pieces.push(face([0, 0], [0, wide], [half, half], [half, half]));
  if (last) pieces.push(face([long, 0], [long, wide], [long - half, half], [long - half, half]));
  return pieces;
}

/** The same in brown with solar panels over most of both slopes. */
function solarRoof(a, b, c, ends) {
  const roof = field(a, b, c), { long, wide, quad } = roof, rise = 2.4, half = wide / 2, edge = 1.5, top = half - 0.35;
  const u0 = ends[0] ? half + 1 : 1, u1 = long - (ends[1] ? half + 1 : 1);
  return [
    ...ridgeRoof(roof, 'brown', rise, ends),
    ...[[0, 1], [wide, -1]].map(([v, to]) => ({
      at: quad(u0, v + to * edge, u1, v + to * top), ridge: 1, skin: 'panel', walls: 0.12 + (rise * edge) / half, rise: (rise * (top - edge)) / half,
    })),
  ];
}

/** One of the two long houses by Mölndalsvägen: blue-grey sheet, terraces in the slope to the west, long attics and lift houses in the one to the street. */
function longHouse(...corners) {
  const roof = field(...corners), { quad } = roof;
  return [
    ...ridgeRoof(roof, 'zinc', 2.8, [1, 1]),
    ...[4.5, 18, 38.5, 57.5].map((u) => ({ at: quad(u, 1.3, u + 3.6, 3.3), skin: 'dark', walls: 1.7 })),
    ...[[13.5, 27.5], [34, 48], [54, 60]].map(([u0, u1]) => ({ at: quad(u0, 6.6, u1, 10.6), skin: 'zinc', walls: 2.2, rise: 1.1 })),
    ...[7.5, 29, 49.5].map((u) => ({ at: quad(u, 6.8, u + 3, 10), skin: 'slate', walls: 3.1 })),
  ];
}

/** One of the white twins on Utlandagatan: a grey ridge roof along the street and one behind it, both full of white dormers. `x`, `z`: the corner towards north-west. */
function twin([x, z]) {
  const { quad, outline } = field([x, z], [x + 0.258, z + 0.966], [x + 1.224, z + 0.708]); // along the street, then away from it
  const box = (u0, v0, u1, v1, walls) => ({ at: quad(u0, v0, u1, v1), skin: 'cream', walls });
  return [
    { at: quad(0, 0, 23.4, 10.8), skin: 'ash', rise: 2.6 },
    ...[4.2, 8.1, 12, 15.9, 19.8].map((u) => box(u, 0.5, u + 2.3, 4, 2.1)),
    box(8, 6.6, 11.5, 10.2, 2.1), box(15.5, 6.6, 20.5, 10.2, 1.9),
    { at: outline([7.2, 9.5], [7.2, 22.6], [14.2, 22.6], [14.2, 9.5]), skin: 'ash', rise: 2.2 },
    ...[11.8, 15.3, 18.8].map((v) => box(7.9, v, 11, v + 2.2, 1.9)),
    box(14.2, 11, 17.2, 22.4, 0.3), // a terrace along the south side
  ];
}

/** The common house of Olofshöjd: brown sheet, one slope to the north, three hipped bays to the south and glass in the two valleys between them. */
function commonHouse() {
  const { quad, outline } = field([1446.9, 2190.1], [1487.3, 2178.4], [1489.2, 2185]), rise = 1.9, ridge = 4.2;
  const face = (...corners) => ({ at: outline(...corners), ridge: 1, skin: 'brown', rise });
  const bay = (u0, u1, south) => {
    const mid = (u0 + u1) / 2, tip = south - Math.min((u1 - u0) / 2, 5);
    return [
      face([u0, south], [u1, south], [mid, tip], [mid, tip]),
      ...[u0, u1].map((u) => face([u, south], [u, ridge], [mid, ridge], [mid, tip])),
    ];
  };
  return [
    face([0, 0], [42, 0], [42, ridge], [0, ridge]),
    ...bay(0, 7, 13), ...bay(10, 20.5, 14.4), ...bay(23.5, 36.5, 14.4),
    ...[[7, 10], [20.5, 23.5]].map(([u0, u1]) => ({ at: quad(u0, ridge, u1, 14.2), skin: 'glass', walls: 0.15, rise: 0.9, ridge: 0 })),
  ];
}

const STREET_SLAB = [[1484.9, 1772.4], [1533, 1853.6], [1545.2, 1846.4]]; // three corners of its roof
// The roof is in the works: below them a flat one of the same colour.
const flats = (wall, roof, more) => ({ style: LAMELLA, walls: [wall], roof: 'flat', felt: roof, cap: roof, board: 0.15, ...more });
const slab = (works) => flats('#ab7f55', '#6d6461', { brick: 1, balcony: { cols: ['#b9a287'], every: 3, min: 7 }, works });
const long = (works) => flats('#b99d68', '#6c7680', { brick: 1, balcony: { cols: ['#4a443c'], every: 2, min: 9 }, works });
const white = (works) => flats('#e4e4e0', '#6e6d6c', { balcony: { cols: ['#5b6064'], every: 3, min: 7 }, works });

const SHED = { style: INDUSTRY, walls: ['#a4a8a6'], plain: 1 };
const HUT = { style: PLAIN, roof: 'flat', rim: 0.08, board: 0.15, noPlant: 1 };
const STRIPS_ROOF = field([1384.6, 1511.2], [1396.2, 1532.5], [1403, 1528.5]);

export const LOOKS = {
  krokNorthSolarStreet: slab([
    ...solarRoof(...STREET_SLAB, [1, 1]),
    // lift houses in the slope towards the street
    ...[21, 61.5].map((u) => ({ at: field(...STREET_SLAB).quad(u, 9, u + 4.5, 12), skin: 'pale', walls: 2.2 })),
  ]),
  // Four lengths, each a step to the side
  krokNorthSolarSlope: slab([
    ...solarRoof([1462, 1754.7], [1477, 1780.6], [1468.2, 1785.7], [1, 0]), ...solarRoof([1475.3, 1781.6], [1486.3, 1800.6], [1477.6, 1805.6], [0, 0]),
    ...solarRoof([1483.4, 1802.2], [1498.3, 1828.1], [1488.8, 1833.6], [1, 0]), ...solarRoof([1496.8, 1829], [1509.5, 1851], [1500.4, 1856.2], [0, 1]),
  ]),
  krokNorthTwin: white(twin([1386.2, 1954.3])),
  krokNorthTwinSouth: white(twin([1394.9, 1985])),
  krokNorthLong: long(longHouse([1575.9, 1952.7], [1608.7, 2010], [1618.9, 2004.1])),
  krokNorthLongSouth: long(longHouse([1613.9, 2018.1], [1646.5, 2075], [1656.4, 2069.3])),
  krokNorthCommon: flats('#a96f50', '#6d6461', { brick: 1, works: commonHouse() }),
  // The low house between the brick slabs: a deck with a court in it.
  krokNorthPodium: { style: LAMELLA, walls: ['#7f4a3a'], brick: 1, roof: 'flat', felt: '#98908a', cap: '#c9c8c3', board: 0.5, works: [
    { at: field([1461.5, 1907.5], [1464, 1917], [1475.5, 1914]).quad(0, 0, 9.8, 11.9), skin: 'dark', walls: 0.2 },
    { at: field([1471, 1881], [1481.5, 1921], [1485.5, 1920]).quad(0, 0, 41, 4.1), skin: 'brown', walls: 0.4 },
  ] },
  // Where Eklandagatan's block ends in a point: steep tiles with dormers to the streets, a flat top of mauve felt. That goes on level to the court in the photo; here it falls to it in the same slope.
  krokNorthTip: { ...EKLANDAGATAN.eklaRender, roof: 'flat', skirt: [4.4, 3.2, '#75676a', 1], felt: '#c98452', clay: [0.76, 0.85], sheetBy: { col: '#75676a', at: [[1249, 1362]] } },
  // The south end of Eklandagatan's rows, across the street from each other: a steep edge round a flat top. The two corner houses in the brick, a shade darker than in the sun, and the roof colours of a street photo
  // (docs/reference/korsvagen-liseberg-orgryte.md), one with small iron balconies; the walls of the other two are guesses.
  krokNorthBendCorner: { ...bend('#835f53', '#765040'), dormers: 2, balcony: IRON },
  krokNorthBendWing: { ...EKLANDAGATAN.eklaBlock, walls: ['#835f53'], balcony: IRON }, // its wing in the row
  krokNorthBendBrick: bend('#a0604a', '#805050'),
  krokNorthBendCream: { ...bend('#dfd5bb', '#805050'), brick: 0 },
  krokNorthCorner: { ...bend('#a35f48', '#3a4048'), sheet: '#343a42', balcony: undefined, plain: 1 },
  // The clinic in the corner of Carlanderska's park, once a chapel: OpenStreetMap has its walls as brown brick, the photo a low pyramid of grey sheet.
  krokNorthClinic: { style: LAMELLA, walls: ['#6f4a3a'], brick: 1, plain: 1, roof: 'hipped', pitch: 0.35, sheet: '#7d8286' },
  // Sheds at Södra vägen: a high one under grey sheet, a low one with pale strips across its dark roof, and a flat one behind the flats. Their walls are a guess.
  krokNorthShed: { ...SHED, roof: 'gabled', sheet: '#9aa3ab', pitch: 0.12 },
  krokNorthShedStrips: flats(SHED.walls[0], '#6f7780', { ...SHED, works: [4.4, 9, 13.6, 18.2].map((u) => ({ at: STRIPS_ROOF.quad(u, 0.2, u + 0.6, 7.6), skin: 'pale', walls: 0.05 })) }),
  krokNorthShedFlat: flats(SHED.walls[0], '#6b6f6e', SHED),
  // Two low stores at Olofshöjd, open to the paved yard west of them. Red boards are a guess.
  krokNorthYardStore: { style: PLAIN, walls: ['#7d2f26'], roof: 'flat', felt: '#5b666d', cap: '#4a5359', rim: 0.08, board: 0.15, noPlant: 1, gates: [-0.96, -0.27] },
  krokNorthPen: { style: PLAIN, walls: ['#6b716c'], roof: 'flat', felt: '#2c7d66', cap: '#d6d6d0', rim: 0.08, board: 0.15, noPlant: 1, gates: [0, 1] }, // the pen between them, under a green cover; a fence runs round its southern end
  // Low houses the map gives no use for, so that the game made cottages of them. Roofs and heights are the city's, walls a guess, and that those with a drive are garages.
  krokNorthRiverAnnexe: { ...HUT, walls: ['#4a4d4e'], felt: '#45494c', cap: '#3a3e40' }, // of the old works, between their two ends; it lies in the shade on the photo
  krokNorthPlant: { ...HUT, walls: ['#b4b0a6'], felt: '#98a4a8', cap: '#7d878b', gates: [0.26, 0.97] }, // six walls and two cut corners
  krokNorthPavilion: { style: PLAIN, walls: ['#d2cbb9'], roof: 'hipped', sheet: '#93a7b0', pitch: 0.3, eaves: 0.25, gates: [-0.86, -0.51] }, // on Norra Krokslättsgatan, entered from the street
  krokNorthGarageStreet: { ...HUT, walls: ['#c9c4b6'], felt: '#a3a7a8', cap: '#8c8f90', gates: [-0.96, 0.28] }, // between two houses on Eklandagatan
  krokNorthGarageDark: { ...HUT, walls: ['#e2dfd6'], felt: '#3d4245', cap: '#33383a', gates: [-0.34, 0.94] },
  krokNorthShedWhite: { ...HUT, walls: ['#e6e3da'], felt: '#d8d8d4', cap: '#c4c4c0', gates: [0.36, -0.93] }, // no garage: a fence stands across its northern end, and in the south lies the garden
  krokNorthGarageRed: { ...HUT, walls: ['#e2dfd6'], felt: '#9a4f4c', cap: '#7e403e', gates: [0.34, -0.94] },
  krokNorthGarageBrown: { ...HUT, walls: ['#e2dfd6'], felt: '#7a665e', cap: '#65544d', gates: [-0.24, 0.97] }, // along the side of a house
  krokNorthGarageTiles: { style: PLAIN, walls: ['#e2dfd6'], roof: 'gabled', pitch: 0.35, tiles: 1, gates: [0.33, 0.94] },
  krokNorthPatio: { style: LAMELLA, walls: ['#ab7f55'], brick: 1, shut: 1, plain: 1, roof: 'flat', felt: '#808284', cap: '#8a6a55', board: 0.9, noPlant: 1 },
};

// [x, z of the middle of the house, look], as in settle.js
const HOUSES = [
  [1515, 1809, 'krokNorthSolarStreet'], [1481, 1805, 'krokNorthSolarSlope'], [1487, 1763, 'krokNorthPatio'], [1399, 1964, 'krokNorthTwin'], [1408, 1995, 'krokNorthTwinSouth'],
  [1468, 1904, 'krokNorthPodium'], [1597, 1978, 'krokNorthLong'], [1635, 2044, 'krokNorthLongSouth'], [1468, 2190, 'krokNorthCommon'], [1243, 1349, 'krokNorthTip'], [1261, 1728, 'krokNorthClinic'],
  [1247, 1514, 'krokNorthBendCorner'], [1243, 1498, 'krokNorthBendWing'], [1268, 1511, 'krokNorthBendBrick'], [1287, 1503, 'krokNorthBendCream'], [1188, 1513, 'krokNorthCorner'],
  [1384, 1500, 'krokNorthShed'], [1394, 1520, 'krokNorthShedStrips'], [1452, 1573, 'krokNorthShedFlat'],
  [1829.5, 2162.8, 'krokNorthRiverAnnexe'], [1520.2, 1855.3, 'krokNorthPlant'], [1600.5, 2020.2, 'krokNorthPavilion'], [1212, 2176.2, 'krokNorthGarageStreet'], [1267, 2271.5, 'krokNorthGarageDark'],
  [1174.1, 2281.7, 'krokNorthShedWhite'], [1382.2, 2116.2, 'krokNorthGarageRed'], [1348.4, 2237.8, 'krokNorthGarageBrown'], [1356.8, 2175.7, 'krokNorthGarageTiles'],
  [1609.3, 2227.8, 'krokNorthYardStore'], [1614.3, 2245, 'krokNorthYardStore'], [1604.6, 2239.9, 'krokNorthPen'],
];
const LOW = new Set(['krokNorthYardStore', 'krokNorthShedWhite', 'krokNorthPen', 'krokNorthRiverAnnexe', 'krokNorthPlant', 'krokNorthPavilion']);
// Dug into the slope behind it: a garage between two houses, whose floor lies a metre above its drive, not two. [x, z, m above the sea]
// The plant house: level with the paved court before its door.
export const FLOORS = [[1312.7, 2255.2, 43.4], [1520.2, 1855.3, 12.1]];
// Garages before whose gates the aerial photo has a yard with a car, and the game had a bare wall there. [x, z, that wall's way out: east, north]
const GATES = [[1291.6, 2273.2, -0.32, 0.95], [1240.2, 2281.6, -0.95, -0.32], [1217.5, 2288.3, 0.26, -0.97]];

export function settle(buildings) {
  const found = settleHouses(buildings, HOUSES, LOOKS);
  for (const b of buildings) {
    if (LOW.has(b.look)) { b.c = 'shed'; b.hut = 1; } // isLow() in ../classify.js
    if (b.look?.startsWith('krokNorthGarage')) b.c = 'garage';
    const gate = houseAt(GATES, b.r[0]);
    if (gate) { b.c = 'garage'; b.gates = [gate.slice(2)]; }
    const dug = houseAt(FLOORS, b.r[0]);
    if (dug) { b.floor = dug[2]; b.exact = 1; }
  }
  return found;
}
