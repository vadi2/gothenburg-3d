// Fyrklöversgatan and Tolered between Björlandavägen and Östanvindsgatan.
// Sources: Göteborgs Stad's book on BoStad2021 (page 27, an air view over the new houses and the slabs), Göteborgs stadsmuseum's photo of the
// slabs before they were rebuilt (GSMArkiv:170012:428) and its conservation programme (Tolered, 31:B) for the terraces of 1962, the city's aerial
// photo of 2025, which shows the walls that face north as well as the roofs. Heights: eaves in the city's base map.
// Guesses: the south walls of the new houses, the walls of the car park, of the block round a yard and of the plastered slabs of three floors.
import { LAMELLA } from '../styles.js';
import { settlePostwar } from '../postwar.js';

// New in 2019 and 2020: a floor of dark slabs, then smooth plaster on the tall part and striped brick of two colours on the lower one.
const fresh = (walls, more) => ({ style: LAMELLA, fresh: 1, walls, foot: [3.3, '#4b4749', 1], roof: 'gabled', pitch: 0.62, tiles: 1, sheet: '#4a4f57', rail: '#2f3033', ...more });
const slab = (walls, more) => ({ style: LAMELLA, walls, foot: [0.6, '#8f8d88'], roof: 'gabled', pitch: 0.5, tiles: 1, ...more });
const row = (walls, more) => ({ style: LAMELLA, plain: 1, walls, roof: 'gabled', pitch: 0.16, stack: 0, sheet: '#59626a', ...more });

const REBUILT = { style: LAMELLA, walls: ['#d3d1c8', '#d6d5cf'], gable: '#dcdbd6', ends: 0.5, foot: 0, roof: 'gabled', pitch: 0.16, tiles: 1, sheet: '#4c545c', stack: 0, balcony: { cols: ['#c9cbc8', '#c9cbc8', '#c9cbc8', '#98594e'], every: 4, min: 20 } };
// The open top floor of the car park, off the photo: the lines between the bays, and the ramp down between low walls with the dark way in under it. Metres east and south.
const strip = (skin, walls, wide, [ax, az, bx, bz]) => {
  const l = Math.hypot(bx - ax, bz - az), x = (-(bz - az) / l) * wide / 2, z = ((bx - ax) / l) * wide / 2;
  return { at: [ax - x, az - z, bx - x, bz - z, bx + x, bz + z, ax + x, az + z], skin, walls };
};
const bays = (n, [ax, az, bx, bz], deep) => Array.from({ length: n + 1 }, (_, i) => { const x = ax + ((bx - ax) * i) / n, z = az + ((bz - az) * i) / n; return strip('white', 0.03, 0.1, [x, z, x + deep, z + deep * 0.08]); });
const DECK = [
  ...bays(10, [-1967, -2272.6, -1970.2, -2247.6], 5), ...bays(6, [-1956.4, -2266, -1958.1, -2250.6], 4.6),
  strip('dark', 0.04, 5.4, [-1948.4, -2249, -1949.8, -2243.4]),
  { at: [-1951.3, -2264.2, -1945.6, -2263.7, -1947.1, -2249, -1953, -2249.4], skin: 'drab', walls: 0.05, rise: 0.7, ridge: 0 },
  ...[[-1951.4, -2264.2, -1953.2, -2243.4], [-1945.3, -2268.6, -1946.6, -2243.2], [-1953.2, -2243.4, -1946.6, -2243.2]].map((side) => strip('cream', 1, 0.25, side)),
];
/** The cars on it, for features/roof-cars.js. */
export const DECK_CARS = [{ on: [-1960, 2258], way: [1, -0.08], cars: [
  [-1963.9, 2271], [-1964.8, 2266.6], [-1965.1, 2264], [-1965.5, 2261.5], [-1966.8, 2253.9], [-1967.1, 2251.3], [-1953.9, 2264.1], [-1955.4, 2253.9], [-1955.5, 2251.3],
] }];

export const LOOKS = {
  kvilleredOchre: fresh(['#c4902f']),
  kvilleredOchreStripe: fresh(['#a68d50'], { brick: 1 }),
  kvilleredRust: fresh(['#b36a4c']),
  kvilleredRustStripe: fresh(['#907468'], { brick: 1 }),
  kvilleredCorner: { style: LAMELLA, fresh: 1, walls: ['#c4902f'], foot: [3.6, '#4b4749'], roof: 'flat', cap: '#5f676d', deck: ['#6f7a83'], rail: '#2f3033' },
  kvilleredCars: { style: LAMELLA, plain: 1, blind: 1, street: 1, paved: 1, noPlant: 1, walls: ['#9a9f9b'], gable: '#9a9f9b', roof: 'flat', cap: '#d8d6b8', board: 1, deck: ['#958d88'], works: DECK },
  // 1959 and 1960, built of finished panels; since then rebuilt with new balconies and a low roof of dark sheet.
  fyrkloverSlab: REBUILT,
  fyrkloverSolar: { ...REBUILT, solar: { parts: [[0.193, 0.283], [0.302, 0.395], [0.414, 0.502], [0.52, 0.614], [0.629, 0.69]].map(([from, to]) => [0, -1, from, to, 0.24, 0.8]) } },
  fyrkloverShed: { style: LAMELLA, plain: 1, walls: ['#cfcdc4'], roof: 'flat', cap: '#6d7479', deck: ['#6d757c'] },
  // Seven houses of four and five floors in a park, their roofs in two steps.
  svenAgne: { style: LAMELLA, walls: ['#ece2bb'], foot: [0.5, '#a5a198'], roof: 'gabled', pitch: 0.3, tiles: 1, stack: 0, sheet: '#9aa0a3', rail: '#e6e2d2' },
  // Terraces of 1962, two floors.
  toleredRow: row(['#d9c076']),
  toleredRowBrick: row(['#d9c076'], { gable: '#7d5a4e', ends: 0.6 }),
  toleredGarage: { style: LAMELLA, plain: 1, walls: ['#7c5a44'], roof: 'flat', cap: '#3f4448', deck: ['#3f4448'] },
  toleredYard: { style: LAMELLA, fresh: 1, walls: ['#c3c9cb'], foot: 0, roof: 'gabled', pitch: 0.4, tiles: 1, sheet: '#5b656d', rail: '#5b656d' },
  toleredPale: slab(['#ddd2ae', '#e0dac9', '#d8cba0', '#dcd6c0']),
  bjurslattSchool: { style: LAMELLA, plain: 1, walls: ['#bd9f69'], brick: 1, foot: 0, pitch: 0.5, tiles: 1 }, // no `roof`: its plan has too many corners for a ridge, so it would get a flat one
};

// A point inside each house (metres east and north), its look, its height in metres (2: measured at the eaves).
const HOUSES = [
  // Kvillered and the block at Gamla Björlandavägen, in the parts of pipeline/blocks/fyrklover.py.
  [-2204, 2290, 'kvilleredOchre', 21.5, 2], [-2181, 2285, 'kvilleredOchreStripe', 15.1, 2], [-2169, 2272, 'kvilleredOchreStripe', 12.5, 2],
  [-2141, 2285, 'kvilleredRust', 21.4, 2], [-2115, 2283, 'kvilleredRustStripe', 15.3, 2], [-2104, 2266, 'kvilleredRustStripe', 12.5, 2],
  [-2077, 2279, 'kvilleredRust', 21.7, 2], [-2051, 2277, 'kvilleredRustStripe', 15.5, 2], [-2040, 2259, 'kvilleredRustStripe', 12.8, 2],
  [-2013, 2272, 'kvilleredRust', 21.4, 2], [-1990, 2267, 'kvilleredRustStripe', 15.2, 2],
  [-1930, 2255, 'kvilleredCorner', 20.8, 2], [-1952, 2257, 'kvilleredCars', 16.0, 2],
  [-2386, 2319, 'toleredYard', 18.6, 2], [-2409, 2299, 'toleredYard', 14.2, 2], [-2372, 2291, 'toleredYard', 12.8, 2],
  [-2083, 2177, 'fyrkloverSlab', 11.5, 2], [-2103, 2135, 'fyrkloverShed', 3.7, 2],
  // Slabs of four floors, 1959 to 1960.
  [-2126, 2243, 'fyrkloverSolar', 11.8, 2], [-1975, 2228, 'fyrkloverSlab', 11.5, 2], [-1908, 2173, 'fyrkloverSlab', 11.6, 2], [-2230, 2204, 'fyrkloverSlab', 11.6, 2], [-2204, 2190, 'fyrkloverSlab', 11.7, 2],
  [-2157, 2186, 'fyrkloverSlab', 11.6, 2], [-2130, 2183, 'fyrkloverSlab', 11.9, 2], [-2056, 2174, 'fyrkloverSlab', 11.8, 2], [-2011, 2170, 'fyrkloverSlab', 11.6, 2], [-1983, 2169, 'fyrkloverSlab', 11.7, 2],
  [-1937, 2164, 'fyrkloverSlab', 11.6, 2],
  [-2102, 2218, 'fyrkloverShed'], [-1955, 2204, 'fyrkloverShed'],
  // Sven-Agne Larssons väg.
  [-2090, 1908, 'svenAgne'], [-2048, 1907, 'svenAgne'], [-2004, 1904, 'svenAgne'], [-1964, 1903, 'svenAgne'], [-2072, 1864, 'svenAgne'],
  [-2031, 1863, 'svenAgne'], [-1989, 1861, 'svenAgne'],
  // Terraces of 1962 and their garages.
  [-2331, 2280, 'toleredRow'], [-2278, 2272, 'toleredRow'],
  [-2323, 2245, 'toleredRowBrick'], [-2293, 2235, 'toleredRowBrick'], [-2263, 2230, 'toleredRowBrick'],
  [-2330, 2295, 'toleredGarage'], [-2275, 2286, 'toleredGarage'],
  // Slabs of three floors.
  [-2162, 1817, 'toleredPale'], [-2102, 1816, 'toleredPale', 11.6, 2], [-2042, 1813, 'toleredPale', 11.7, 2], [-2197, 1782, 'toleredPale', 11.1, 2], [-2137, 1779, 'toleredPale', 11.5, 2],
  [-2078, 1776, 'toleredPale', 11.5, 2], [-2017, 1774, 'toleredPale', 11.2, 2], [-1934, 1791, 'toleredPale', 12.0, 2], [-2231, 1815, 'toleredPale'], [-2254, 1784, 'toleredPale'],
  [-2275, 1754, 'toleredPale', 11.0, 2], [-1886, 1790, 'toleredPale'], [-1848, 1787, 'toleredPale'],
  // Bjurslättsskolan, 1949.
  [-1844, 1903, 'bjurslattSchool'],
];

/** Gives every listed house its look. Returns how many were found. */
export function settle(buildings) {
  const found = settlePostwar(buildings, HOUSES);
  for (const b of buildings) if (HOUSES.some(([, , l]) => l === b.look)) {
    if (LOOKS[b.look].deck || LOOKS[b.look].sheet) b.rc = undefined; // known better than their colour in the sun
    if (b.look === 'kvilleredCars') b.c = 'parking'; // the map has it as homes
  }
  return found;
}
