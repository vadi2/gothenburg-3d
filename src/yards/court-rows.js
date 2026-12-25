// What grows in the raised beds, the stepped park and the courtyard in Kallebäck, between the terraces in Skår and between the stepped homes in Mölndal (T55): rows of shrubs for place.js, [x, z, dx, dz, length, no hedge, in a narrow bed beside a path].
import { bedRows } from './karralund-gardens.js';
import { RING_BEDS, RING_BOXES, RING_PLAY } from './kalleback-ring.js';
import { BEDS } from './kalleback-site.js';
import { STEP_BEDS } from './kalleback-steps.js';
import { TERRACE_BEDS } from './skar-terraces.js';
import { WORKS_BEDS } from './works-courts.js';

const LONGEST = 4, STEP = 0.25; // m. Short pieces: where a path crosses a row, place.js keeps only the longest part of it

/** The middles of the growing boxes: x, z, turn. */
export const GROWING = RING_BOXES.flatMap(([ax, az, bx, bz, n]) => Array.from({ length: n }, (_, k) => [ax + ((bx - ax) * k) / (n - 1), az + ((bz - az) * k) / (n - 1), -Math.atan2(bz - az, bx - ax)]));
const kept = (x, z) => RING_PLAY.some(([a, b, r]) => Math.hypot(x - a, z - b) < r + 0.7) || GROWING.some(([a, b]) => Math.hypot(x - a, z - b) < 1.2);

/** Cut where children play and where the growing boxes stand. */
const cut = ([x, z, dx, dz, len]) => {
  const pieces = [];
  let from = null;
  for (let u = -len / 2; from !== null || u < len / 2; u += STEP) {
    const free = u <= len / 2 && !kept(x + dx * u, z + dz * u);
    if (free) from ??= u;
    if (from !== null && (!free || u - from >= LONGEST)) {
      const to = free ? u : u - STEP, mid = (from + to) / 2;
      if (to - from > 0.6) pieces.push([x + dx * mid, z + dz * mid, dx, dz, to - from]);
      from = null;
    }
  }
  return pieces;
};

/** Along each part of a raised bed, 1.1 m apart. */
const raised = BEDS.flatMap(([line, wide]) => line.slice(1).flatMap(([bx, bz], i) => {
  const [ax, az] = line[i], len = Math.hypot(bx - ax, bz - az), dx = (bx - ax) / len, dz = (bz - az) / len, n = Math.round((wide - 0.4) / 1.1);
  return Array.from({ length: n }, (_, k) => { const v = ((k + 0.5) / n - 0.5) * (wide - 0.4); return [(ax + bx) / 2 - dz * v, (az + bz) / 2 + dx * v, dx, dz, len - 0.6]; });
}));

export const COURT_ROWS = [...bedRows([...RING_BEDS, ...STEP_BEDS, ...WORKS_BEDS]).flatMap(cut), ...bedRows(TERRACE_BEDS, true).map((row) => [...row, undefined, true]), ...raised];
