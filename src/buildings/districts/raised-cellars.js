// The villas in and round Grimmered whose eaves are too high for one floor and too low for two: the ground floor stands on a raised cellar, as in many Swedish villas of the middle of the last century.
// The heights are measured; the cellar is a guess, no source shows the walls.
import { DISTRICTS } from '../../ui/map/districts.js';
import { isMeasured } from '../classify.js';
import { inside, nearestWall } from '../shapes.js';

const EAVES = [40, 51]; // dm: below, one floor with an ordinary foot; above, the walls get two rows of windows
const FLOOR = 3.3, MOST = 1.4; // m from the ground floor to the eaves, and of the cellar above the ground
const HOMES = new Set(['detached', 'house', 'semidetached_house']);
const RING = DISTRICTS.find(([name]) => name === 'Grimmered')[1];
const own = (x, z) => (x > -5000 && x < -4000 && z > 2538) || inside(RING, x, z);

const SILL = 0.8, HEAD = 3, LEAST = 0.3; // m: the windows above the ground floor's floor, with half a metre for an annexe further down the slope, and the lowest cellar worth drawing

/** Whether the house `o` stands against the house `b`: two of its corners are within 0.8 m of b's walls, or inside them. */
const against = (o, b) => {
  const r = o.r[0], [x, y] = b.r[0];
  if (Math.abs(r[0] - x) > 400 || Math.abs(r[1] - y) > 400) return false;
  let n = 0;
  for (let i = 0; i < r.length; i += 2) if (inside(b.r[0], r[i], r[i + 1]) || nearestWall(b.r[0], r[i], r[i + 1]).d < 8) n++;
  return n > 1;
};

export const LOOKS = {};

/** After the districts that give these houses their walls: only what has no look of its own. The eaves and the roof stay where they are. Returns how many it raised. */
export function settle(buildings) {
  let raised = 0;
  const lower = buildings.filter((o) => !o.mh && o.h < (MOST + HEAD) * 10 && o.r[0][0] < -30000 && o.r[0][1] < -25000).sort((p, q) => q.h - p.h); // porches and annexes in the south-west, the highest first
  for (const b of buildings) {
    if (b.look || b.mh || !isMeasured(b) || Math.abs(b.f) > 1 || !HOMES.has(b.c) || b.h < EAVES[0] || b.h > EAVES[1] || !own(b.r[0][0] / 10, -b.r[0][1] / 10)) continue;
    let cellar = Math.min(MOST, b.h / 10 - FLOOR);
    // Windows that a porch or an annexe hides must not look over its roof: the cellar is lower there.
    for (const o of lower) if (o !== b && o.h / 10 > cellar + SILL && o.h / 10 < cellar + HEAD && against(o, b)) cellar = o.h / 10 - HEAD;
    if (cellar < LEAST) continue;
    b.cellar = cellar;
    raised++;
  }
  return raised;
}
