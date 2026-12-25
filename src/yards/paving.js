// Where the ground in the gardens of villas is paved (garden-paving.json, laid by src/features/garden-paving.js): the plants and things
// of the villa gardens (gardens.js) keep off it, except letterboxes and gates. Surveyed walls, fences and hedges, and the beds round blocks of flats, do not ask.
import { flatToXZArray, pointInRing, ringBounds } from '../core/geo.js';
import { Grid } from '../core/spatial.js';

/** {on: (x, z) => is that spot on a drive or a patio, read: (x, z) => is it in a district whose gardens were read off the photos}. */
export function pavedGardens({ areas, paved }) {
  const districts = areas.map(flatToXZArray);
  const grid = new Grid(20);
  for (const [, ...flat] of paved) {
    const rings = flat.map(flatToXZArray), a = { ...ringBounds(rings[0]), rings };
    grid.insert(a, a.minx, a.minz, a.maxx, a.maxz);
  }
  const on = (x, z) => grid.at(x, z).some((a) => x >= a.minx && x <= a.maxx && z >= a.minz && z <= a.maxz && a.rings.reduce((inside, r) => inside !== pointInRing(x, z, r), false));
  return { on, read: (x, z) => districts.some((r) => pointInRing(x, z, r)) };
}
