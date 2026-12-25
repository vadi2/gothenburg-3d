// Haråsgatan 3 to 27 in Majorna, the houses of HSB:s brf Ankaret of 1960 on the rock above Karl Johansskolan: yellow brick, low roofs of dark sheet, blue balconies before white walls.
// docs/reference/harasgatan.md says what is seen and what is assumed.
import { LAMELLA } from '../styles.js';
import { houseAt, settleHouses } from './settle.js';

const ANKARET = { style: LAMELLA, walls: ['#bfa780'], brick: 1, street: 1, plain: 1, stack: 0, roof: 'hipped', pitch: 0.24, sheet: '#5b5c5b', eaves: 0.35 };
/** Balconies between these parts of a wall, seen from outside left to right, read off the association's photos from the air. */
const blue = (to, stacks, wall) => ({ kind: 'front', to, only: 1, brick: 1, stacks, out: 1.3, rail: '#648aa9', back: '#dcdad2', ...wall });

export const LOOKS = {
  ankaretYard: { ...ANKARET, bend: 1, art: [blue([-0.984, -0.179], [[0.1, 0.2], [0.39, 0.57], [0.81, 1]]), blue([0.17, -0.985], [[0.08, 0.22], [0.41, 0.56], [0.74, 0.89]], { min: 30 })] },
  ankaretSlab: { ...ANKARET, art: [
    blue([-0.984, -0.179], [[0, 0.14], [0.27, 0.41], [0.55, 0.69], [0.85, 1]], { min: 30 }),
    { kind: 'front', to: [0.179, -0.984], brick: 1, panes: [[0.42, 0.64]], max: 20 }] },
  ankaretEast: { ...ANKARET, bend: 1, art: [
    blue([-0.912, -0.411], [[0.08, 0.26], [0.42, 0.5], [0.58, 0.76], [0.84, 0.92]], { min: 30 }), blue([-0.974, -0.225], [[0, 0.24], [0.76, 1]], { max: 20 }),
    blue([0.189, -0.982], [[0.45, 0.67]], { min: 20 })] },
};

// Middle of each house and its doors, all x east, z south, metres. Seen: number 9 in the yard and 21 beside the balconies of the eastern house; the others are assumed.
const HOUSES = [
  [-2147.2, 1439.3, 'ankaretYard', [-2157.4, 1447.6, -2161.7, 1423.4, -2145.1, 1420.4, -2128.6, 1417.4]],
  [-2154.6, 1485.5, 'ankaretSlab', [-2151, 1467.6, -2149.1, 1477.8, -2146.9, 1490.3, -2144.6, 1502.8]],
  [-2089.7, 1459.4, 'ankaretEast', [-2112.5, 1453.1, -2092.5, 1449.3, -2073.2, 1442.2, -2067.4, 1456.4, -2061.5, 1470.6]],
];

/** The slab's lowest corner is rock, its floors begin above it: the middle of the house and the height of its floor, metres. */
export const FLOORS = [[-2154.6, 1485.5, 26.5]];

export function settle(buildings) {
  const found = settleHouses(buildings, HOUSES.map(([x, z, look]) => [x, z, look, look === 'ankaretEast' ? 183 : 0, 1, undefined, 6]), LOOKS);
  for (const b of buildings) {
    const house = HOUSES.find((h) => h[2] === b.look);
    if (!house) continue;
    b.doors = house[3];
    const floor = houseAt(FLOORS, b.r[0]);
    if (floor) b.floor = floor[2];
  }
  return found;
}
