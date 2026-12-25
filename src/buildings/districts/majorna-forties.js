// Two houses of the 1940s in Majorna that the city museum's conservation programme describes (Majorna 20-23, pages 294, 295 and 303), both of yellow brick;
// docs/reference/majorna-forties.md says what is seen and what is assumed.
import { LAMELLA } from '../styles.js';
import { settleHouses } from './settle.js';

const YELLOW = '#c4ab78', GRANITE = '#a09c94';
const flats = { style: LAMELLA, walls: [YELLOW], brick: 1 };
/** Enhörningen's stairwells stand out a little and end in a pointed gable under copper: width, height of the gable, floors below it, metres it rises above the eaves. */
const STAIRS = [3.6, 1.7, 1, 0.5];
const enhorningen = { ...flats, tiles: 1, hall: 5, roof: 'gabled', joined: [8, 0.62, 4.4], felt: '#7b6152', crossSheet: '#9fc4b4', balcony: { cols: ['#dfd9c4'], to: [-0.87, -0.49], both: 1, every: 3, from: 0 } };
const granite = (near, from, upto) => ({ near, parts: [{ from, upto, ground: GRANITE }] });

/** The four houses of Enhörningen, 1949, that step down Kaptensgatan: middle, the door to the street under the stairwell, in the middle of a bay of windows, and the one to the yard, all x east, z south, metres. */
const STEPS = [
  [[-2173.8, 1292.2], [-2168.9, 1289.7, -2179.8, 1293.5]], [[-2181, 1277.2], [-2176.73, 1272.9, -2185.9, 1280]],
  [[-2187.8, 1265], [-2183.51, 1260.65, -2192.8, 1267.9]], [[-2194.9, 1252.4], [-2190.66, 1247.88, -2200, 1255.2]],
];

export const LOOKS = {
  ...Object.fromEntries(STEPS.map(([, [x, z]], i) => [`enhorningen${i}`, { ...enhorningen, bays: [[x, -z, ...STAIRS]] }])),
  // The post office at Jaegerdorffsplatsen, 1945: a steep roof, and on the corner the way in to the post, framed in granite. The slab behind it is not described.
  postOffice: { ...flats, tiles: 1, plain: 1, roof: 'hipped', pitch: 0.75, felt: '#b56f47', dress: { fronts: [granite([-3020.2, -1813.5], 0.7, 1), granite([-3017.5, -1837.5], 0, 0.25)] } },
  postSlab: { ...flats, grounded: 1, roof: 'flat', felt: '#6d7472', cap: '#b9c2bd' },
};

const HOUSES = [...STEPS.map(([at], i) => [...at, `enhorningen${i}`]), [-3011.6, 1827.2, 'postOffice'], [-2984.4, 1782.9, 'postSlab']];

export function settle(buildings) {
  const found = settleHouses(buildings, HOUSES, LOOKS);
  for (const b of buildings) if (b.look?.startsWith('enhorningen')) b.doors = STEPS[+b.look.at(-1)][1];
  return found;
}
