// Gates for the garages and doors for the sheds beyond the height grid of the city (public/data/far-houses.json) whose look has none: with a height from the survey and a look of its own
// a store counts as a house (isLow() in classify.js), and then it was bare on all four sides, or a hall with one gate and a band of windows. Which way a garage opens is `way` of
// pipeline/garage_fronts.py; where the photo did not tell, it is the nearest street, drive or paved yard.
import { findLanes } from './garage-lanes.js';
import { PLAIN } from './styles.js';
import { signedArea } from './shapes.js';
import { LOOKS } from './suburbs.js';

const GARAGE = new Set(['garage', 'garages']), SHED = new Set(['shed', 'annexe']);
const LOW = 60, LARGE = 1000; // decimetres and m2: what is higher or larger is a hall or a parking deck

/** Before they are built. `houses`: with their looks and heights. */
export function openStores(houses) {
  for (const b of houses) {
    const look = LOOKS[b.look], garage = GARAGE.has(b.c);
    if (!look || b.mh || b.h >= LOW || Math.abs(signedArea(b.r[0])) > LARGE * 100) continue;
    if (look.style !== PLAIN) {
      if (!garage || look.blind || look.shop || look.art) continue; // a workshop, or a front of its own
      const name = `${b.look} with gates`; // the walls that a plain garage has, where the look was made for halls or houses: these have windows
      LOOKS[name] ??= { ...look, style: PLAIN };
      b.look = name;
    } else if (!garage && !SHED.has(b.c)) continue;
    if (b.c === 'annexe') b.c = 'shed'; // one that stands alone
    b.g = 1; // as if its height were a guess: with a look only those count as outbuildings, isLow()
  }
}

/**
 * `lane` for the garages without a `way`: towards the nearest street, drive or yard. `segments`: the streets of roads.json, which count first; `lines`: those beyond, and the edges
 * of `yards`, each [[x, z], ...]. A garage inside a yard can open to any side.
 */
export function garageLanes(houses, segments, lines, yards) {
  const steps = (line) => line.flatMap(([x, z], i) => (i ? [x - line[i - 1][0], line[i - 1][1] - z] : [x, -z])); // as findLanes() has them
  findLanes(houses.filter((b) => !b.lane), segments, [...lines, ...yards.map((ring) => [...ring, ring[0]])].map(steps));
}
