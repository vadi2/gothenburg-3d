// The walls, fences and hedges round the plots where the city has surveyed them (pipeline/plot_edges.py): there no edges of villa plots are invented.
// Their height, their paint and the stone of the walls still are.
import { Grid } from '../core/spatial.js';
import { flatToXZArray, pointInRing } from '../core/geo.js';

const LONGEST = 9, SHORTEST = 0.8, STEP = 0.4; // m: of one row, since the ground bends; between two spots that are asked about
const MEET = 6; // m between two lines of one kind that belong to the same garden, a drive between them at most: one paint, one height
const hash = (a, b, k) => { const v = Math.sin(a * 127.1 + b * 311.7 + k * 74.7) * 43758.5453; return v - Math.floor(v); };

/**
 * Generator: pauses often. open(x, z, dx, dz, kind): must there be an opening at this spot of a line that runs along (dx, dz)?
 * add: as for placePlots(). Returns (x, z) => true where the survey is in use.
 */
export function* placeSurveyed(ctx, edges, { open, add }) {
  let n = 0;
  for (const kind of ['wall', 'fence', 'hedge']) {
    const corners = new Grid(4);
    for (const line of edges[kind]) {
      const p = flatToXZArray(line);
      let luck = hash(p[0], p[1], 41);
      for (let i = 0; i < p.length; i += 2) luck = corners.near(p[i], p[i + 1], MEET).find((c) => Math.hypot(c.x - p[i], c.z - p[i + 1]) < MEET)?.luck ?? luck;
      for (let i = 0; i < p.length; i += 2) corners.insert({ x: p[i], z: p[i + 1], luck }, p[i], p[i + 1], p[i], p[i + 1]);
      const h = kind === 'hedge' ? 0.95 + 0.7 * hash(luck, 1, 42) : 1;
      for (let i = 0; i + 3 < p.length; i += 2) {
        const L = Math.hypot(p[i + 2] - p[i], p[i + 3] - p[i + 1]);
        if (L < SHORTEST) continue;
        const dx = (p[i + 2] - p[i]) / L, dz = (p[i + 3] - p[i + 1]) / L, steps = Math.ceil(L / STEP), step = L / steps;
        let from = null; // the first step of the run that the row will stand on
        for (let k = 0; k <= steps; k++) {
          const stands = k < steps && !open(p[i] + dx * (k + 0.5) * step, p[i + 1] + dz * (k + 0.5) * step, dx, dz, kind);
          if (from !== null && !stands) {
            const run = (k - from) * step, many = Math.ceil(run / LONGEST), len = run / many;
            for (let j = 0, m = from * step + len / 2; run >= SHORTEST && j < many; j++, m += len) add(p[i] + dx * m, p[i + 1] + dz * m, dx, dz, len, kind, 'survey', luck, h);
            from = null;
          }
          if (stands) from ??= k;
          if (!(++n % 60)) yield;
        }
      }
    }
  }
  const outlines = edges.areas.map(flatToXZArray);
  return (x, z) => outlines.some((ring) => pointInRing(x, z, ring));
}
