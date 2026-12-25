// Krokslätt north of z 2300: flats by Utlandagatan and Mölndalsvägen whose roofs are more than a colour. After the city's aerial photo of 2025;
// the rise of the roofs is a guess from it. docs/reference/krokslatt-north.md
import { LAMELLA } from '../styles.js';
import { settleHouses } from './settle.js';

/** Corners of a field on a roof: u metres along its first edge, v across; a, b, c are three corners of the roof, going round. */
function field([ax, az], [bx, bz], [cx, cz]) {
  const long = Math.hypot(bx - ax, bz - az), wide = Math.hypot(cx - bx, cz - bz);
  const p = (u, v) => [ax + ((bx - ax) * u) / long + ((cx - bx) * v) / wide, az + ((bz - az) * u) / long + ((cz - bz) * v) / wide];
  return { long, wide, quad: (u0, v0, u1, v1) => [p(u0, v0), p(u1, v0), p(u1, v1), p(u0, v1)].flat(), p };
}

/** A brown ridge roof with solar panels over most of both slopes. `first`, `last`: a hip at that end. */
function solarRoof(a, b, c, [first, last]) {
  const { long, wide, quad, p } = field(a, b, c), rise = 2.4, half = wide / 2, edge = 1.5, top = half - 0.35;
  const u0 = first ? half : 0, u1 = long - (last ? half : 0);
  const face = (...corners) => ({ at: corners.flatMap(([u, v]) => p(u, v)), ridge: 1, skin: 'brown', rise });
  const pieces = [[0, 1], [wide, -1]].flatMap(([v, to]) => [
    face([0, v], [long, v], [u1, half], [u0, half]),
    { at: quad(u0 + 1, v + to * edge, u1 - 1, v + to * top), ridge: 1, skin: 'panel', walls: 0.12 + (rise * edge) / half, rise: (rise * (top - edge)) / half },
  ]);
  if (first) pieces.push(face([0, 0], [0, wide], [half, half], [half, half]));
  if (last) pieces.push(face([long, 0], [long, wide], [long - half, half], [long - half, half]));
  return pieces;
}

/** One of the white twins on Utlandagatan: a grey ridge roof along the street and one behind it, both full of white dormers. `x`, `z`: the corner towards north-west. */
function twin([x, z]) {
  const { quad, p } = field([x, z], [x + 0.258, z + 0.966], [x + 1.224, z + 0.708]); // along the street, then away from it
  const box = (u0, v0, u1, v1, walls) => ({ at: quad(u0, v0, u1, v1), skin: 'cream', walls });
  return [
    { at: quad(0, 0, 23.4, 10.8), skin: 'drab', rise: 2.6 },
    ...[4.2, 8.1, 12, 15.9, 19.8].map((u) => box(u, 0.5, u + 2.3, 4, 2.1)),
    box(8, 6.6, 11.5, 10.2, 2.1), box(15.5, 6.6, 20.5, 10.2, 1.9),
    { at: [...p(7.2, 9.5), ...p(7.2, 22.6), ...p(14.2, 22.6), ...p(14.2, 9.5)], skin: 'drab', rise: 2.2 },
    ...[11.8, 15.3, 18.8].map((v) => box(7.9, v, 11, v + 2.2, 1.9)),
    box(14.2, 11, 17.2, 22.4, 0.3), // a terrace along the south side
  ];
}

const STREET_SLAB = [[1484.9, 1772.4], [1533, 1853.6], [1545.2, 1846.4]]; // three corners of its roof
const slab = (works) => ({ style: LAMELLA, walls: ['#ab7f55'], brick: 1, roof: 'flat', felt: '#6d6461', cap: '#6d6461', board: 0.15, balcony: { cols: ['#b9a287'], every: 3, min: 7 }, works });
const white = (works) => ({ style: LAMELLA, walls: ['#e4e4e0'], roof: 'flat', felt: '#8d867d', cap: '#8d867d', board: 0.15, balcony: { cols: ['#5b6064'], every: 3, min: 7 }, works });

export const LOOKS = {
  northSolarStreet: slab([
    ...solarRoof(...STREET_SLAB, [1, 1]),
    // lift houses in the slope towards the street
    ...[21, 61.5].map((u) => ({ at: field(...STREET_SLAB).quad(u, 9, u + 4.5, 12), skin: 'pale', walls: 2.2 })),
  ]),
  // Four lengths, each a step to the side
  northSolarSlope: slab([
    ...solarRoof([1462, 1754.7], [1477, 1780.6], [1468.2, 1785.7], [1, 0]), ...solarRoof([1475.3, 1781.6], [1486.3, 1800.6], [1477.6, 1805.6], [0, 0]),
    ...solarRoof([1483.4, 1802.2], [1498.3, 1828.1], [1488.8, 1833.6], [1, 0]), ...solarRoof([1496.8, 1829], [1509.5, 1851], [1500.4, 1856.2], [0, 1]),
  ]),
  northTwin: white(twin([1386.2, 1954.3])),
  northTwinSouth: white(twin([1394.9, 1985])),
  // The low house between the brick slabs: a deck with a court in it.
  northPodium: { style: LAMELLA, walls: ['#7f4a3a'], brick: 1, roof: 'flat', felt: '#98908a', cap: '#c9c8c3', board: 0.5, works: [
    { at: field([1461.5, 1907.5], [1464, 1917], [1475.5, 1914]).quad(0, 0, 9.8, 11.9), skin: 'dark', walls: 0.2 },
    { at: field([1471, 1881], [1481.5, 1921], [1485.5, 1920]).quad(0, 0, 41, 4.1), skin: 'brown', walls: 0.4 },
  ] },
  northPatio: { style: LAMELLA, walls: ['#ab7f55'], brick: 1, shut: 1, plain: 1, roof: 'flat', felt: '#b0aca4', cap: '#8a6a55', board: 0.9, noPlant: 1 },
};

// [x, z of the middle of the house, look], as in settle.js
const HOUSES = [
  [1515, 1809, 'northSolarStreet'], [1481, 1805, 'northSolarSlope'], [1487, 1763, 'northPatio'], [1399, 1964, 'northTwin'], [1408, 1995, 'northTwinSouth'],
  [1468, 1904, 'northPodium'],
];

export const settle = (buildings) => settleHouses(buildings, HOUSES, LOOKS);
