// The villas in and round the south of Grimmered whose eaves are too high for one floor and too low for two: the ground floor stands on a raised cellar, as in many Swedish villas of the middle of the last century.
// The heights are measured; the cellar is a guess, no source shows the walls.
import { DISTRICTS } from '../../ui/map/districts.js';
import { isMeasured } from '../classify.js';
import { inside } from '../shapes.js';

const EAVES = [40, 51]; // dm: below, one floor with an ordinary foot; above, the walls get two rows of windows
const FLOOR = 3.3, MOST = 1.4; // m from the ground floor to the eaves, and of the cellar above the ground
const HOMES = new Set(['detached', 'house', 'semidetached_house']);
const RING = DISTRICTS.find(([name]) => name === 'Grimmered')[1];
const own = (x, z) => (x > -5000 && x < -4000 && z > 2538) || (z > 3650 && inside(RING, x, z));

export const LOOKS = {};

/** After the districts that give these houses their walls: only what has no look of its own. The eaves and the roof stay where they are. Returns how many it raised. */
export function settle(buildings) {
  let raised = 0;
  for (const b of buildings) {
    if (b.look || b.mh || !isMeasured(b) || Math.abs(b.f) > 1 || !HOMES.has(b.c) || b.h < EAVES[0] || b.h > EAVES[1] || !own(b.r[0][0] / 10, -b.r[0][1] / 10)) continue;
    b.cellar = Math.min(MOST, b.h / 10 - FLOOR);
    raised++;
  }
  return raised;
}
