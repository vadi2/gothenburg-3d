// Car parks as the map outlines them: public/data/car-parks.json, from pipeline/car_park_ground.py. Without these the ground between
// the lanes and the bays shows as grass or bare yard. parked.js lays the asphalt, just below that of the bays, the lanes and the paths.
import { flatToXZArray, inRings, ringBounds } from '../core/geo.js';
import { Grid } from '../core/spatial.js';

/** m above the ground: over the lawns, under everything that is laid on a car park. */
export const GROUND_LIFT = 0.055;
/** m: the hard ground of the landuse layer has no lawn below it, and lies under every cycle path, which may dip to 0.03. */
export const HARD_LIFT = 0.005;

/** m: the small holes between streets that meet are part of the carriageway. Paths that cross there lie below it, drives above. */
export const CHINK_LIFT = 0.12;

const known = new Map(); // landuse -> the answer: the parked cars and the tables of the cafés ask with the same one, outskirts.js with none
/** Resolves to { areas: rings of every car park, of the ground at the tram stops (pipeline/stop_ground.py) and of the asphalt between the carriageways of main roads (pipeline/road_medians.py), onMedian(x, z): is this on that, chinks: of the small holes where streets meet, from the same script, inChink(x, z): is this in one, hard: of the other `asphalt` of the landuse layer (pipeline/inner_yards.py), on(x, z): how high the one here lies, or 0 }. */
export function carParks(landuse) {
  if (!known.has(landuse)) known.set(landuse, outlines(landuse));
  return known.get(landuse);
}
async function outlines(landuse) {
  const read = async (name) => {
    const answer = await fetch(`${import.meta.env.BASE_URL}data/${name}.json`, { signal: AbortSignal.timeout(60000) });
    if (!answer.ok) throw new Error(answer.status);
    return answer.json();
  };
  const orNone = (name) => read(name).catch((e) => { console.warn(`${name}.json:`, e.message); return { areas: [] }; });
  const [parks, stops, between] = await Promise.all([read('car-parks'), orNone('stop-ground'), orNone('road-asphalt')]);
  const chinks = between.chinks ?? [], areas = [...parks.areas, ...stops.areas, ...between.areas], medians = new Set(between.areas), hard = landuse.filter((l) => l.c === 'asphalt').map((l) => l.r), grid = new Grid(60);
  for (const [list, lift] of [[areas, GROUND_LIFT], [chinks, CHINK_LIFT], [hard, HARD_LIFT]]) for (const rings of list) {
    const a = { ...ringBounds(flatToXZArray(rings[0])), flat: rings, within: null, lift };
    grid.insert(a, a.minx, a.minz, a.maxx, a.maxz);
  }
  const over = (a, x, z) => x >= a.minx && x <= a.maxx && z >= a.minz && z <= a.maxz && (a.within ??= inRings(a.flat.map(flatToXZArray)))(x, z);
  return {
    areas, chinks, hard,
    on: (x, z) => grid.at(x, z).reduce((high, a) => (a.lift > high && over(a, x, z) ? a.lift : high), 0),
    onMedian: (x, z) => grid.at(x, z).some((a) => medians.has(a.flat) && over(a, x, z)),
    inChink: (x, z) => grid.at(x, z).some((a) => a.lift === CHINK_LIFT && over(a, x, z)),
  };
}
