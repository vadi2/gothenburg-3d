// Garages beyond the city's border. On a slope their floor is level with the ground before the gates, so that a car can drive in: pipeline/garage_floors.mjs works it out.
// The map gives some a height of 2.6 m that nobody measured: they are garages like the others, with gates, not houses.
import { DISTRICTS } from '../../ui/map/districts.js';
import { inside } from '../shapes.js';
import FLOORS from './floors-garages.js';
import { boxMiddle, houseAt } from './settle.js';

const AREAS = [[-1500, 2500, 1000, 4540]]; // m, west, north, east, south (z). T62's: Toltorp west

/** Whether this is a garage in AREAS and in no outline of districts.js. */
export function isOurs(b) {
  if (b.c !== 'garage' && b.c !== 'garages') return false;
  const [x, z] = boxMiddle(b.r[0]);
  return AREAS.some(([w, n, e, s]) => x >= w && x < e && z >= n && z < s) && !DISTRICTS.some(([, ring]) => inside(ring, x, z));
}

export const LOOKS = {};
export function settle(buildings) {
  for (const b of buildings) {
    if (!isOurs(b)) continue;
    if (!b.e && b.h < 35) b.g = 1; // a guess
    const garage = houseAt(FLOORS, b.r[0]);
    if (garage) { b.floor = garage[2]; b.exact = true; }
  }
  return 0; // it sets no looks
}
