// Car parks as the map outlines them: public/data/car-parks.json, from pipeline/car_park_ground.py. Without these the ground between
// the lanes and the bays shows as grass or bare yard. parked.js lays the asphalt, just below that of the bays, the lanes and the paths.
import { flatToXZArray, pointInRing, ringBounds, triangulateRings } from '../core/geo.js';
import { Grid } from '../core/spatial.js';

/** m above the ground: over the lawns, under everything that is laid on a car park. */
export const GROUND_LIFT = 0.055;

/** Resolves to { areas: rings of every car park, triangles(area): x, 0, z of its corners, on(x, z): is this on one }. */
export async function carParks() {
  const answer = await fetch(`${import.meta.env.BASE_URL}data/car-parks.json`);
  if (!answer.ok) throw new Error(`car-parks.json: ${answer.status}`);
  const { areas } = await answer.json(), grid = new Grid(60);
  for (const rings of areas) {
    const a = { ...ringBounds(flatToXZArray(rings[0])), flat: rings, rings: null };
    grid.insert(a, a.minx, a.minz, a.maxx, a.maxz);
  }
  return {
    areas,
    triangles: (rings) => triangulateRings(rings, 0),
    on: (x, z) => grid.at(x, z).some((a) => x >= a.minx && x <= a.maxx && z >= a.minz && z <= a.maxz
      && (a.rings ??= a.flat.map(flatToXZArray)).reduce((inside, r) => inside !== pointInRing(x, z, r), false)),
  };
}
