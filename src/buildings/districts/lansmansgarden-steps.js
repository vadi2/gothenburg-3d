// The ends of the two bent slabs with red edges in Länsmansgården, which come down in steps (pipeline/blocks/lansmansgarden_steps.py). On every step lies a terrace, sunk between slopes of brown
// tiles at the end and along both sides. Read off the city's aerial photos of 2017 to 2025 (CC0); how high the slopes rise is a guess from their shadows. docs/reference/lansmansgarden-west.md
import { houseAt } from './settle.js';

const WIDE = 2.4, EDGE = 0.7, RISE = 1.8, IN = 0.25; // m: of a slope, of the low wall round a flat roof, of a slope above that, and between the two

/** [x east, z south, look] of every step, end by end. OUT: the way from the slab to its end, x east and z south. */
export const ENDS = [
  { out: [0.32, -0.95], steps: [[-4161.5, -3419.1], [-4158, -3427.6], [-4156.2, -3432.4], [-4154.4, -3437.4]] },
  { out: [0.17, -0.99], steps: [[-4102.3, -3542.4], [-4100.6, -3549.8], [-4099.9, -3554.8], [-4099, -3560]] },
  { out: [-0.31, 0.95], steps: [[-4126.9, -3446.6], [-4128.3, -3442], [-4129.7, -3437.3], [-4131.3, -3432.6]] },
];
export const STEPS = ENDS.flatMap(({ steps }) => steps);

/** The three slopes round the terrace on the step with the outline `r` (dm, y north), whose end looks `out`. */
export function slopes(r, [ox, oz]) {
  const corner = (along, across) => { // the one furthest that way
    let best, far = -Infinity;
    for (let i = 0; i < r.length; i += 2) {
      const x = r[i] / 10, z = -r[i + 1] / 10, d = along * (x * ox + z * oz) + across * (z * ox - x * oz);
      if (d > far) { far = d; best = [x, z]; }
    }
    return best;
  };
  const a = corner(1, -1), b = corner(1, 1), c = corner(-1, 1), d = corner(-1, -1), deep = Math.hypot(a[0] - d[0], a[1] - d[1]), long = Math.hypot(a[0] - b[0], a[1] - b[1]);
  const at = (u, v) => [0, 1].map((i) => (a[i] * (1 - u) + b[i] * u) * (1 - v) + (d[i] * (1 - u) + c[i] * u) * v); // u from side to side, v from the end to the slab
  const u0 = IN / long, u1 = (IN + WIDE) / long, v0 = IN / deep, v1 = (IN + WIDE) / deep, tiled = { skin: ['oldTile', 'cream'], walls: EDGE, rise: RISE, ridge: 1 };
  return [
    { at: [...at(u0, v0), ...at(1 - u0, v0), ...at(1 - u0, v1), ...at(u0, v1)], ...tiled, hip: (u1 - u0) / (1 - 2 * u0) },
    ...[[u0, u1], [1 - u0, 1 - u1]].map(([from, to]) => ({ at: [...at(from, v1), ...at(from, 1), ...at(to, 1), ...at(to, v1)], ...tiled })),
  ];
}

/** Gives the steps their slopes. Returns how many it found. */
export function settleSteps(buildings) {
  let found = 0;
  for (const b of buildings) {
    if (b.mh) continue;
    for (const { out, steps } of ENDS) if (houseAt(steps, b.r[0])) { b.works = slopes(b.r[0], out); found++; }
  }
  return found;
}
