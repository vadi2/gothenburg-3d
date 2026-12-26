// Garages beyond the city's border. On a slope their floor is level with the ground before the gates, so that a car can drive in: pipeline/garage_floors.mjs works it out.
// Those traced off the photo have a guessed height that does not say so: they are garages like the others, with gates, not houses. One that no car fits in is a shed.
import { DISTRICTS } from '../../ui/map/districts.js';
import { inside, orient, signedArea } from '../shapes.js';
import FLOORS from './floors-garages.js';
import { boxMiddle, houseAt } from './settle.js';

const AREAS = [ // m, west, north, east, south (z)
  [-1500, 2500, 1000, 4540], // T62's: Toltorp west
  [1000, 2500, 2000, 4700], // T63's: Toltorp east. Gates that the photo puts elsewhere: toltorp-garages.js
];

const T62 = 1000; // x, m: west of it are T62's

/** Whether this is a garage in AREAS and in no outline of districts.js. */
export function isOurs(b) {
  if (b.c !== 'garage' && b.c !== 'garages') return false;
  const [x, z] = boxMiddle(b.r[0]);
  return AREAS.some(([w, n, e, s]) => x >= w && x < e && z >= n && z < s) && !DISTRICTS.some(([, ring]) => inside(ring, x, z));
}

const LONG = 4.4, WIDE = 2.4; // m, for a car
function fitsCar(outline) {
  const r = orient(outline, true), n = r.length;
  let long = 0;
  for (let i = 0; i < n; i += 2) long = Math.max(long, Math.hypot(r[(i + 2) % n] - r[i], r[(i + 3) % n] - r[i + 1]));
  return long >= LONG && signedArea(r) / long >= WIDE;
}

export const LOOKS = {};
export function settle(buildings) {
  for (const b of buildings) {
    if (!isOurs(b)) continue;
    if (!b.g && !b.e) {
      if (b.look || boxMiddle(b.r[0])[0] < T62) b.hut = 1; // an outbuilding: isLow() needs this for one with a look. Those without are grey with it, as T62 has them
      if (!fitsCar(b.r[0])) { b.c = 'shed'; continue; }
    }
    const garage = houseAt(FLOORS, b.r[0]);
    if (garage) { b.floor = garage[2]; b.exact = true; }
  }
  return 0; // it sets no looks
}
