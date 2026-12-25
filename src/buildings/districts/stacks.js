// Chimneys where the aerial photo has them: in rows along the ridge of a slab or a bent row, as many metres apart as its stairwells, instead of some by lot.
import { PLAIN, F_BRICK, F_RAISED } from '../styles.js';
import { chimney } from '../roofs.js';
import { distSqToSegment } from '../../core/geo.js';

/**
 * A look's `stacks` is { every, rows, to, from, size, high, col }: metres from one chimney to the next along each wall that faces `to` [east, north] (without it along
 * all of them); a row of them for every number in `rows`, metres from the ridge towards that wall, below 0 beyond it, or [metres, n] with only every nth chimney; the first one `from` metres from the end of the wall (half of
 * `every`); [half the length, half the width]; how high above the roof; plaster or sheet in this colour instead of brick.
 */
export function addStackRows(t, d, { ring, roof, eaves, up, cap, seed }) {
  const { every, rows = [0], to, from = every / 2, size: [hu, hv] = [0.75, 0.5], high = 1.7, col } = d, n = ring.length, { box, hip } = roof;
  const depth = box ? box.hw : roof.inset + (hip?.depth ?? 0), slope = box ? 0 : hip?.slope ?? roof.rise / roof.inset;
  const edge = (x, y) => { let best = Infinity; for (let i = 0; i < n; i += 2) { const k = (i + 2) % n; best = Math.min(best, distSqToSegment(x, y, ring[i], ring[i + 1], ring[k], ring[k + 1])); } return Math.sqrt(best); };
  t.setColor(cap.set(col ?? '#85503f')); t.setFac(PLAIN, seed, 1, (col ? 0 : F_BRICK) | F_RAISED);
  const put = [];
  for (let i = 0; i < n; i += 2) {
    const k = (i + 2) % n, L = Math.hypot(ring[k] - ring[i], ring[k + 1] - ring[i + 1]), ux = (ring[k] - ring[i]) / L, uy = (ring[k + 1] - ring[i + 1]) / L;
    if ((to && uy * to[0] - ux * to[1] < 0.5) || (box && Math.abs(ux * box.ax + uy * box.ay) < 0.7) || L < every * 0.6) continue;
    const start = Math.min(from, L / 2), steps = Math.round((L - 2 * start) / every);
    for (const [row, nth] of rows.map((v) => [v, 1].flat().slice(0, 2))) for (let q = 0; q <= steps; q += nth) {
      const s = steps ? start + ((L - 2 * start) * q) / steps : L / 2, x = ring[i] + ux * s, y = ring[i + 1] + uy * s;
      // From a wall that stands in or out a little the ridge is nearer or further than half the house.
      const deep = (box ? (x - box.cx) * uy - (y - box.cy) * ux : depth) - row, px = x - uy * deep, py = y + ux * deep, far = edge(px, py);
      if (far < 0.8 || put.some(([a, b]) => Math.hypot(a - px, b - py) < 1.6)) continue;
      put.push([px, py]);
      const foot = eaves + (box ? up(px, py, 0) : Math.min(far, depth) * slope);
      chimney(t, px, py, ux, uy, hu, hv, foot - 0.9, foot + high);
    }
  }
}
