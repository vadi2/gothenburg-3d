// Villas on the rock west of Tuvevägen and one on the wooded hill east of it, beyond the old edge of the map: the shape of their roofs, read off the city's aerial photo of 2025, where the map
// tells none and the game chose another. Two garages also stood too high, for want of a measured height. x east and z south, m; decimetres up to the eaves.
import { houseAt } from './settle.js';

export const LOOKS = {};
const ROOFS = {
  hipped: [[-1724.3, -3395.9], [-1720.8, -3353.4], [-1683.8, -3411.4], [-1677.2, -3439.6], [-1627.3, -3253.4], [-1583.5, -3038.1], [-1559.7, -3033.4], [-1795.9, -3310.8], [-1790.1, -3337.7], [-1275.6, -3085.8]],
  gabled: [[-1705.2, -3381.7], [-1750.3, -3354.9], [-1621.7, -3376.9, 26], [-1647.0, -3290.7], [-1631.8, -3073.8], [-1817.0, -3174.1]],
  flat: [[-1902.0, -3326.2], [-1610.8, -3020.4, 30]],
};
const HOUSES = Object.entries(ROOFS).flatMap(([shape, places]) => places.map(([x, z, high]) => [x, z, shape, high]));

export function settle(buildings) {
  let found = 0;
  for (const b of buildings) {
    const [x, y] = b.r[0];
    if (b.mh || b.look || x < -20500 || x > -12000 || y < 29900) continue; // both sides of Tuvevägen, dm
    const house = houseAt(HOUSES, b.r[0]);
    if (!house) continue;
    b.rs = house[2];
    b.h = house[3] ?? b.h;
    found++;
  }
  return found;
}
