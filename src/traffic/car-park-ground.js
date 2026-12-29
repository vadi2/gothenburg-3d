// Car parks as the map outlines them: public/data/car-parks.json, from pipeline/car_park_ground.py. Without these the ground between
// the lanes and the bays shows as grass or bare yard. parked.js lays the asphalt, just below that of the bays, the lanes and the paths.
import { flatToXZArray, pointInRing, ringBounds } from '../core/geo.js';
import { Grid } from '../core/spatial.js';

/** m above the ground: over the lawns, under everything that is laid on a car park. */
export const GROUND_LIFT = 0.055;
/** m: the hard ground of the landuse layer has no lawn below it, and lies under every cycle path, which may dip to 0.03. */
export const HARD_LIFT = 0.005;
/** m: the paved strips between the carriageways of a highway (pipeline/highway_medians.py) lie just below the streets, whose edges they go in under. */
export const MEDIAN_LIFT = 0.115;
const isMedian = (l) => l.yard === 25;

const known = new Map(); // landuse -> the answer: the parked cars and the tables of the cafés ask with the same one, outskirts.js with none
/** Resolves to { areas: rings of every car park and of the ground at the tram stops (pipeline/stop_ground.py), hard: of the other `asphalt` of the landuse layer (pipeline/inner_yards.py), medians: of that between carriageways, on(x, z): how high the one here lies, or 0 }. */
export function carParks(landuse) {
  if (!known.has(landuse)) known.set(landuse, outlines(landuse));
  return known.get(landuse);
}
async function outlines(landuse) {
  const read = async (name) => {
    const answer = await fetch(`${import.meta.env.BASE_URL}data/${name}.json`, { signal: AbortSignal.timeout(60000) });
    if (!answer.ok) throw new Error(answer.status);
    return (await answer.json()).areas;
  };
  const [parks, stops] = await Promise.all([read('car-parks'), read('stop-ground').catch((e) => { console.warn('stop-ground.json:', e.message); return []; })]);
  const areas = [...parks, ...stops], paved = landuse.filter((l) => l.c === 'asphalt'), hard = paved.filter((l) => !isMedian(l)).map((l) => l.r), medians = paved.filter(isMedian).map((l) => l.r), grid = new Grid(60);
  for (const [list, lift] of [[areas, GROUND_LIFT], [hard, HARD_LIFT], [medians, MEDIAN_LIFT]]) for (const rings of list) {
    const a = { ...ringBounds(flatToXZArray(rings[0])), flat: rings, rings: null, lift };
    grid.insert(a, a.minx, a.minz, a.maxx, a.maxz);
  }
  return {
    areas, hard, medians,
    on: (x, z) => grid.at(x, z).reduce((high, a) => (a.lift > high && x >= a.minx && x <= a.maxx && z >= a.minz && z <= a.maxz
      && (a.rings ??= a.flat.map(flatToXZArray)).reduce((inside, r) => inside !== pointInRing(x, z, r), false) ? a.lift : high), 0),
  };
}
