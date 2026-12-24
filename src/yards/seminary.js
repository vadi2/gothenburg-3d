// Seminarieparken's planting: a walk of small trees trained over black iron hoops, two rows of Japanese cherries, and dug beds beside the
// paths. Where: the city's aerial photo of 2025 and photos of 2023 (docs/reference/playgrounds-and-small-places.md); the paths are the map's.
// No three.js: trees.js, features/seminary-park.js and the tests read this. World metres, x, z pairs.

/** The arbour, from the west to the lawn in the east. `gap`: m along it where another path crosses; before it the hoops are open at the top. */
export const ARBOUR = { line: [-723.4, 1740.4, -707, 1750, -687.9, 1760.7], from: 1.9, gap: [16.9, 21.1], to: 39, half: 1.72, high: 3.05, thick: 0.5 };

const TO_THE_STREET = [-731.8, 1754.2, -721.3, 1760.7, -715.7, 1764, -696.7, 1775.2];
/** Beds along a path. side: 1 = right of the way it runs; m: between which lengths; off: from its middle to both edges; fence: hoops along the front; ivy: nothing in flower. */
export const BEDS = [
  { line: TO_THE_STREET, side: -1, m: [1, 17.2], off: [1.55, 4], fence: true },
  { line: TO_THE_STREET, side: -1, m: [20.6, 38.4], off: [1.55, 3.9], fence: true },
  { line: TO_THE_STREET, side: 1, m: [20.8, 27.8], off: [1.55, 3.7], fence: true },
  { line: TO_THE_STREET, side: 1, m: [30.8, 36.8], off: [1.55, 3.7], fence: true }, // benches stand on both sides of this one
  ...[-1, 1].flatMap((side) => [[2.1, 16.9], [21.1, 38.8]].map((m) => ({ line: ARBOUR.line, side, m, off: [1.5, 2.45], ivy: true }))), // under the hoops
];
/** A round, clipped evergreen by the way in from the street. */
export const CLIPPED = [[-731, 1759.4, 1.3]];

/** The point m metres along a line, and the way it runs there. */
export function along(line, m) {
  for (let i = 0; ; i += 2) {
    const dx = line[i + 2] - line[i], dz = line[i + 3] - line[i + 1], L = Math.hypot(dx, dz);
    if (m <= L || i + 4 >= line.length) return { x: line[i] + (dx * m) / L, z: line[i + 1] + (dz * m) / L, dx: dx / L, dz: dz / L };
    m -= L;
  }
}

/** Is this spot under the hoops, or nearer to them than a tree could grow? */
export function byArbour(x, z) {
  if (x < -730 || x > -680 || z < 1734 || z > 1768) return false;
  for (let m = 0; m <= 41; m += 1) { const p = along(ARBOUR.line, m); if ((p.x - x) ** 2 + (p.z - z) ** 2 < 16) return true; }
  return false;
}
