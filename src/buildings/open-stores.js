// Gates for the garages and doors for the sheds beyond the height grid of the city (public/data/far-houses.json) whose look has none: with a height from the survey and a look of its own
// a store counts as a house (isLow() in classify.js), and then it was bare on all four sides, or a hall with one gate and a band of windows. Which way a garage opens is `way` of
// pipeline/garage_fronts.py; where the photo did not tell, it is the nearest street, drive or paved yard.
import { findLanes } from './garage-lanes.js';
import { PLAIN } from './styles.js';
import { inside, orient, signedArea } from './shapes.js';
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
 * `lane` for the garages without a `way`: towards the asphalt right before one of its walls, else the nearest street, drive or yard. `segments`: the streets of roads.json, which count
 * before the others; `lines`: those beyond, each [[x, z], ...]; `yards`: each the outline of its asphalt and the holes in it, all as such lines.
 */
export function garageLanes(houses, segments, lines, yards) {
  const lost = houses.filter((b) => !b.lane && GARAGE.has(b.c)), within = new Set();
  const range = (ring, k) => ring.reduce(([lo, hi], p) => [Math.min(lo, p[k]), Math.max(hi, p[k])], [Infinity, -Infinity]);
  const asphalt = yards.map((rings) => ({ x: range(rings[0], 0), z: range(rings[0], 1), rings: rings.map((ring) => ring.flat()) }));
  for (const b of lost) {
    const r = orient(b.r[0], true), n = r.length, FAR = 180; // m: a long row, and the ground before it
    const near = asphalt.filter(({ x, z }) => r[0] > x[0] - FAR && r[0] < x[1] + FAR && -r[1] > z[0] - FAR && -r[1] < z[1] + FAR);
    const paved = (x, z) => near.some(({ rings: [ring, ...holes] }) => inside(ring, x, z) && !holes.some((hole) => inside(hole, x, z)));
    let east = 0, north = 0, before = 0; // the sum of the ways out over the paved ground: a yard on both sides says nothing
    for (let i = 0; i < n; i += 2) {
      const dx = r[(i + 2) % n] - r[i], dy = r[(i + 3) % n] - r[i + 1], l = Math.hypot(dx, dy);
      if (l < 2) continue;
      for (const s of [0.25, 0.5, 0.75]) for (const out of [2, 4]) if (paved(r[i] + dx * s + (dy / l) * out, -(r[i + 1] + dy * s - (dx / l) * out))) { east += dy / l; north -= dx / l; before++; }
    }
    if (before) within.add(b);
    if (Math.hypot(east, north) > 1.5) b.lane = [east, north];
  }
  const steps = (line) => line.flatMap(([x, z], i) => (i ? [x - line[i - 1][0], line[i - 1][1] - z] : [x, -z])), streets = lines.map(steps); // as findLanes() has them
  findLanes(lost.filter((b) => !b.lane && within.has(b)), segments, streets); // the nearest edge of the yard it stands in may lie behind it
  findLanes(lost.filter((b) => !b.lane && !within.has(b)), segments, [...streets, ...yards.map(([ring]) => steps([...ring, ring[0]]))]);
}
