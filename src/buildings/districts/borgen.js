// Borgen on Godhemsberget (Dahlströmsgatan), a ring of flats of about 1960 round a yard on the hill above Majorna: four floors over a half-cellar, red-brown brick with stacks of white balconies on
// the outside, yellow brick in the yard (borgen-art.js), a low dark roof. docs/reference/godhemsberget.md. The outline is cut in pipeline/blocks/borgen.py.
import { LAMELLA } from '../styles.js';
import { houseAt, settleHouses } from './settle.js';

const FLOORS_UP = 5, FH = 2.9, HEIGHT = FLOORS_UP * FH * 10;
/** One wall to the yard: [east, north] of its middle, and its doors in metres from the left end, seen from the yard. */
const yard = (near, doors = []) => ({ kind: 'borgenYard', min: 1.5, near, n: FLOORS_UP, fh: FH, doors });
const ring = (art) => ({
  style: LAMELLA, walls: ['#80584a'], brick: 1, sober: 1, joined: [8, 0.27, 5], pasted: 1, felt: '#5c636a', upright: '#6d6f70', lights: 0, noPlant: 1, stack: 0, foot: [0.6, '#aaa498'],
  balcony: { cols: ['#eeede8'], outer: 1, every: 4, from: 1, min: 20 }, art,
});

export const LOOKS = {
  borgenNorth: ring([yard([-2048.25, -1547.95], [18, 36.5]), yard([-2087.85, -1543.8], [11, 31.5, 51]), yard([-2096.75, -1589.6], [11, 34, 57])]),
  borgenSouth: ring([yard([-2072.6, -1615]), yard([-2051.1, -1636.1], [10, 29, 48]), yard([-2017.15, -1649.45], [11, 33]), yard([-2009.75, -1619.55], [11, 32]), yard([-2020.05, -1599.9]), yard([-2028, -1584.1], [9, 26]), yard([-2036.2, -1569.15])]),
};

// Middle of each part on the map (x east, z south, metres), its look, and how high its cellar floor lies in the game (metres).
const HOUSES = [[-2078.3, 1570.9, 'borgenNorth', 47.6], [-2029.8, 1618.9, 'borgenSouth', 49.5]];

/** By the roof edges in the city's base map, 64.1 and 66 m over the sea, and five floors down from there. */
export const FLOORS = HOUSES.map(([x, z, , floor]) => [x, z, floor]);

export function settle(buildings) {
  const found = settleHouses(buildings, HOUSES.map(([x, z, look]) => [x, z, look, HEIGHT, 1, undefined, FLOORS_UP]), LOOKS);
  for (const b of buildings) {
    const house = LOOKS[b.look] && houseAt(HOUSES, b.r[0]);
    if (house) { b.e = b.h; b.floor = house[3]; b.exact = 1; b.doors = []; b.pathDoors = undefined; } // measured at the eaves, see isMeasured(); the doors are drawn with the yard
  }
  return found;
}
