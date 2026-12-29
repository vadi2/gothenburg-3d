// Kärrdalen, north-west of Tolered: villas round two valleys beyond the city's own streets, from pipeline/far/karrdalen.json (T73). Outlines and eaves are the city's survey, the roofs read off its aerial photo of 2025, by pipeline/western_villas.py and by eye.
// No photo from the street was found: walls, doors and windows are guesses by the kind of house. docs/reference/karrdalen.md. x east and z south, m.
import { LAMELLA, WOOD } from '../styles.js';
import DOORS from './karrdalen-doors.js';
import { giveDoors } from './entrances.js';
import { settleHouses } from './settle.js';

const row = (walls, more) => ({ style: LAMELLA, walls, plain: 1, roof: 'gabled', pitch: 0.14, pasted: 1, stack: 0, ...more });
/** Two homes under one roof, one and a half storeys, with two small gables over the front. */
const pair = (wall) => ({ style: WOOD, walls: [wall], roof: 'gabled', pitch: 0.62, stack: 0, lights: 0 });
const chain = (wall) => ({ style: WOOD, walls: [wall], roof: 'flat', cap: '#50565a', board: 0.25, stack: 0, noPlant: 1, plain: 1 });
export const LOOKS = {
  karrdalStep: row(['#dedad0']), // Gisslefjällsliden: five homes, each a step behind the next
  karrdalRow: row(['#8d6a58'], { brick: 1 }),
  karrdalSolstrale: row(['#e2dfd6']), // three homes in each
  karrdalSchool: row(['#d9d4c6'], { pasted: 0, sheet: '#6f7d87' }), // Kärrdalsskolan
  karrdalPreschool: row(['#a9583f'], { pitch: 0.1 }), // at Lilla Solstrålegatan
  karrdalPair0: pair('#e8e4d8'), karrdalPair1: pair('#ddd0a8'), karrdalPair2: pair('#e6e4dc'), karrdalPair3: pair('#c9cfc9'),
  karrdalTwin: { style: WOOD, walls: ['#ddd3bd'], roof: 'gabled', pitch: 0.42, stack: 0, plain: 1 }, // two storeys, with a wing at either end
  karrdalChain0: chain('#e4e2da'), karrdalChain1: chain('#d6d4cb'), karrdalChain2: chain('#8b8d8a'),
  karrdalEnd: { ...chain('#e4e2da'), cap: '#70767b', rim: 0.12 }, // the last on Lilla Solstrålegatan: grey felt inside a pale edge
};

const HOUSES = [
  [-3548, -3727, 'karrdalStep'], [-3543, -3735, 'karrdalStep'], [-3580, -3695, 'karrdalStep'], [-3570, -3707, 'karrdalStep'], [-3559, -3719, 'karrdalStep'], [-3589, -3682, 'karrdalStep'], [-3591.7, -3671.6, 'karrdalStep'],
  [-3526.2, -3688.3, 'karrdalRow'], [-3551.5, -3647, 'karrdalRow'], [-3977.3, -3517.6, 'karrdalSolstrale'], [-3970.4, -3541.7, 'karrdalSolstrale'],
  [-2863.9, -4122.6, 'karrdalSchool'], [-2859.3, -4150.2, 'karrdalSchool'], [-3969, -3608.6, 'karrdalPreschool'], [-3998.2, -3666.8, 'karrdalEnd'],
];
const PARTS = [[-3548.5, -3726.9], [-3591.5, -3672]]; // of the stepped row that belong to the home beside them: no door of their own
const LANE = [-3998, -3790, -3900, -3645]; // the houses of Lilla Björlandavägen and Solstrålegatan that stand side by side under flat roofs, most of them two storeys high

const size = ({ r: [ring] }) => Math.abs(ring.reduce((sum, v, i) => sum + (i % 2 ? 0 : v * ring[(i + 3) % ring.length] - ring[(i + 2) % ring.length] * ring[i + 1]), 0)) / 200; // m2

/** Comes before westernVillas, which gives all the others the shape of their roofs. */
export function settle(buildings) {
  let found = settleHouses(buildings, HOUSES, LOOKS), next = 0;
  const [x0, z0, x1, z1] = [-4000, -4250, -2110, -3450];
  for (const b of buildings) {
    const x = b.r[0][0] / 10, z = -b.r[0][1] / 10;
    if (x < x0 || x > x1 || z < z0 || z > z1 || b.words === undefined || b.mh) continue;
    if (b.look === 'karrdalEnd') { b.rs = 'flat'; continue; }
    if (b.look === 'karrdalStep' && PARTS.some(([a, c]) => Math.hypot(a - x, c - z) < 12) && size(b) < 65) b.doors = [];
    if (!b.look && b.words === 'flat' && b.h > 38 && x > LANE[0] && x < LANE[2] && z > LANE[1] && z < LANE[3]) { b.look = `karrdalChain${next++ % 3}`; b.rs = 'flat'; found++; }
    else if (!b.look && b.c === 'terrace') { b.look = !b.words.includes('D') && b.h > 45 ? 'karrdalTwin' : `karrdalPair${next++ % 4}`; b.rs = 'gabled'; b.gables = b.words; found++; }
    else if (b.look?.startsWith('karrdal')) b.rs = 'gabled';
  }
  giveDoors(buildings, DOORS, 'pathDoors', { low: 26, short: 3 }); // as pipeline/far_doors.py chose them
  return found;
}
