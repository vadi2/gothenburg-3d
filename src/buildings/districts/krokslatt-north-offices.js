// Krokslätt north of z 2300: the offices of the 2010s north of Lyckholms, the stair at Vörtgatan's footbridge, and the car park with an open deck on top at Södra vägen, with its cars.
// Walls off photos in the city's study of the brewery, roofs and cars off its aerial photo of 2025, heights off its base map; docs/reference/krokslatt-north.md says what is a guess.
import { INDUSTRY, MODERN } from '../styles.js';
import { CARS as BY_THE_ROAD } from './molndalsvagen.js';
import { keepDecks, settleHouses } from './settle.js';

const BRICK = '#4d403b', MOSS = '#6a4237', CONCRETE = '#a9a79f', SHADE = '#3b3c3c';
const quad = (skin, at, more) => ({ at, skin, ...more });
/** Dark brick, square windows, a flat roof under moss. `works`: what stands on it. */
const office = (works, more) => ({ style: MODERN, seed: 150, brick: 1, walls: [BRICK], roof: 'flat', cap: '#6f6d69', board: 0.5, deck: [MOSS], planted: 1, works, ...more });

/** Lines between the bays of a row of `n` from [ax, az] to [bx, bz] along its closed end; `deep` metres to the right of that way, or to the left below 0. */
const bays = (ax, az, bx, bz, n, deep) => {
  const long = Math.hypot(bx - ax, bz - az), dx = (-(bz - az) / long) * deep, dz = ((bx - ax) / long) * deep;
  return quad('pale', [ax, az, ax + dx, az + dz, bx + dx, bz + dz, bx, bz], { rows: n, fill: 0.04, walls: 0.03 });
};

/** A piece of roof along the edge from [ax, az] to [bx, bz]: `from` and `to` metres along it, `near` and `far` metres to the right of that way, all off the aerial photo. */
const along = ([ax, az], [bx, bz]) => {
  const long = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / long, uz = (bz - az) / long, P = (u, v) => [ax + ux * u - uz * v, az + uz * u + ux * v];
  return (skin, from, to, near, far, walls) => quad(skin, [P(from, near), P(to, near), P(to, far), P(from, far)].flat(), { walls });
};
const river = along([1830.4, 2066.6], [1863.3, 2134.8]), north = along([1830.5, 2066.6], [1882.7, 2048]), tower = along([1899.7, 2041.4], [1912.8, 2077]);

export const LOOKS = {
  krokNorthOfficeRiver: office([river('sheet', 20, 27, 0.8, 4.8, 2)]),
  krokNorthOfficeRiverSouth: office([river('sheet', 45.5, 52.5, 0.8, 4.8, 2)]),
  krokNorthOfficeNorth: office([north('glass', 15, 23, 0.3, 4.3, 0.6), north('glass', 29, 52, 0.3, 4.3, 0.6)]),
  krokNorthTowerWhite: office([tower('sheet', 7, 10.5, -10, -6.5, 2.2), tower('sheet', 29, 32.5, -10, -6.5, 2.2)], { brick: 0, walls: ['#dfe0dc'], cap: '#e4e5e1', board: 0.9 }),
  krokNorthTowerDark: office([], { planted: 0, deck: ['#a9a8a3'], noPlant: 1, brick: 0, walls: ['#5b5552'], cap: '#5b5552', board: 1 }),
  krokNorthBridgeStair: { style: MODERN, seed: 45, walls: ['#8d9395'], roof: 'flat', felt: '#b9bcbb', cap: '#d3d5d3', board: 0.4, noPlant: 1 },
  krokNorthCarPark: { style: INDUSTRY, plain: 1, blind: 1, gable: SHADE, walls: [SHADE], hall: 3, bands: { col: CONCRETE, from: 0, to: 0.4 }, roof: 'flat', cap: CONCRETE, board: 1.1, deck: ['#a7a193'], noPlant: 1, paved: 1, street: 1, works: [
    quad('zinc', [1454.7, 1605.5, 1460.3, 1602.3, 1457.3, 1597, 1451.7, 1600.1], { walls: 2.4 }), quad('zinc', [1478.2, 1647.7, 1475, 1642, 1480.7, 1638.8, 1483.5, 1644.7], { walls: 2.4 }),
    quad('concrete', [1472.2, 1601.3, 1472.5, 1601.1, 1489.3, 1632.2, 1489, 1632.4], { walls: 1 }), quad('concrete', [1489.2, 1632.4, 1489, 1632.1, 1496.6, 1627.9, 1496.8, 1628.2], { walls: 1 }),
    bays(1455.4, 1606.6, 1474.4, 1640.8, 16, -5), bays(1472.8, 1602.4, 1489, 1632, 14, 5), bays(1472.8, 1602.4, 1489, 1632, 14, -5), bays(1484.2, 1589.4, 1498, 1613.8, 11, 5),
  ] },
};

// [x, z of the middle of the house, look, height in dm], as in settle.js
const HOUSES = [
  [1828, 2084, 'krokNorthOfficeRiver'], [1845, 2118, 'krokNorthOfficeRiverSouth'], [1860, 2065, 'krokNorthOfficeNorth'], [1916.7, 2055.7, 'krokNorthTowerWhite'], [1898, 2053, 'krokNorthTowerDark'],
  [1822.5, 1882.6, 'krokNorthBridgeStair', 118, 1], [1477.6, 1616.7, 'krokNorthCarPark', 104, 1],
];

/** One way of standing: a point on the deck, the way the cars point, and the middle of each, given as x east, z south and turned into y north. */
const row = (way, cars) => ({ on: [1481, -1616], way, cars: cars.map(([x, z]) => [x, -z]) });
/** The cars on the car park, and those on the roof in molndalsvagen.js, for ../../features/roof-cars.js. */
export const CARS = [
  ...BY_THE_ROAD,
  row([0.87, 0.49], [
    [1459.2, 1606.8], [1460.6, 1609], [1463.9, 1615.2], [1467.8, 1621.9], [1470.1, 1626.5], [1472.5, 1630.8], [1475, 1635], [1476.4, 1637.4], [1473.4, 1609.9], [1474.9, 1612.9], [1477.2, 1616.6],
    [1480.1, 1621.3], [1481.4, 1623.7], [1477.5, 1604.4], [1483.3, 1593], [1485.7, 1597.3],
  ]),
  row([0.49, -0.87], [[1461.8, 1598.7], [1464.2, 1597.4], [1466.3, 1595.9], [1468.6, 1594.6], [1476.8, 1590.2], [1487.5, 1637.3]]),
];

export function settle(buildings) {
  const found = settleHouses(buildings, HOUSES, LOOKS);
  keepDecks(buildings, LOOKS);
  return found;
}
