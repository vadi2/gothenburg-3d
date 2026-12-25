// Houses of Grimmered south of z 3650 and west of it that would sink into their slope: where their ground floor stands by the city's survey (pipeline/house_floors.py), and doors that stand on the ground.
import DOORS from './doors-grimmered.js';
import SOUTH from './floors-grimmered-south.js';
import WEST from './floors-grimmered-west.js';
import { inside } from '../shapes.js';
import { DISTRICTS } from '../../ui/map/districts.js';
import { giveDoors } from './entrances.js';
import { boxMiddle, houseAt } from './settle.js';
import { paler } from './grimmered-solar.js';

export const LOOKS = {};

const BLUE = 48; // how far apart the channels of a dark roof may lie that the photo shows bluish: slate and dark tiles under a blue sky
const RING = DISTRICTS.find(([name]) => name === 'Grimmered')[1], FLOORS = [...SOUTH, ...WEST];
const homes = (x, z) => (z > 3650 && inside(RING, x, z)) || (x < -4000 && z > 2500 && !DISTRICTS.some(([, ring]) => inside(ring, x, z)));

/** Sets the ground floors and the doors, and makes dark roofs paler as in the north. Returns 0: it finds no house that grimmered.js did not. */
export function settle(buildings) {
  const own = buildings.filter((b) => b.r[0][0] < -34000 && b.r[0][1] < -25000 && homes(...boxMiddle(b.r[0])));
  for (const b of own) {
    const floor = houseAt(FLOORS, b.r[0]);
    b.dips = 1; // the villas stand on slopes
    if (boxMiddle(b.r[0])[0] < -4500) b.dry = 0.4; // no door where the ground stands higher over its sill than that, m
    if (floor) b.floor = floor[2];
    if (b.rc) b.rc = paler(b.rc, BLUE);
  }
  return giveDoors(own, DOORS);
}
