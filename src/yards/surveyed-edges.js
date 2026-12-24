// The walls, fences and hedges round the plots where the city has surveyed them (pipeline/plot_edges.py): there no edges of villa plots are invented.
// Their height, their paint and the stone of the walls still are.
import { Grid } from '../core/spatial.js';
import { flatToXZArray, pointInRing } from '../core/geo.js';

const LONGEST = 9, SHORTEST = 0.8, KERB = 0.3; // m: of one row, since the ground bends; that a row stays off the carriageway
const MEET = 6; // m between two lines of one kind that belong to the same garden, a drive between them at most: one paint, one height
const hash = (a, b, k) => { const v = Math.sin(a * 127.1 + b * 311.7 + k * 74.7) * 43758.5453; return v - Math.floor(v); };

/** Generator: pauses often. add: as for placePlots(). Returns (x, z) => true where the survey is in use. */
export function* placeSurveyed(ctx, edges, add) {
  const onStreet = (x, z) => { const road = ctx.nearestRoad(x, z, 8, (s) => s.width > 3.5); return road && road.dist < road.seg.width / 2 + KERB; };
  let n = 0;
  const corners = { wall: new Grid(4), fence: new Grid(4), hedge: new Grid(4) };
  for (const kind in corners) for (const line of edges[kind]) {
    const p = flatToXZArray(line);
    let luck = hash(p[0], p[1], 41);
    for (let i = 0; i < p.length; i += 2) luck = corners[kind].near(p[i], p[i + 1], MEET).find((c) => Math.hypot(c.x - p[i], c.z - p[i + 1]) < MEET)?.luck ?? luck;
    for (let i = 0; i < p.length; i += 2) corners[kind].insert({ x: p[i], z: p[i + 1], luck }, p[i], p[i + 1], p[i], p[i + 1]);
    const h = kind === 'hedge' ? 0.95 + 0.7 * hash(luck, 1, 42) : 1;
    for (let i = 0; i + 3 < p.length; i += 2) {
      const L = Math.hypot(p[i + 2] - p[i], p[i + 3] - p[i + 1]), many = Math.ceil(L / LONGEST), len = L / many, dx = (p[i + 2] - p[i]) / L, dz = (p[i + 3] - p[i + 1]) / L;
      if (L < SHORTEST) continue;
      for (let k = 0; k < many; k++) {
        const at = (m) => [p[i] + dx * m, p[i + 1] + dz * m];
        if ([k + 0.05, k + 0.5, k + 0.95].some((m) => onStreet(...at(m * len)))) continue;
        add(...at((k + 0.5) * len), dx, dz, len, kind, 'survey', luck, h);
        if (!(++n % 60)) yield;
      }
    }
  }
  const outlines = edges.areas.map(flatToXZArray);
  return (x, z) => outlines.some((ring) => pointInRing(x, z, ring));
}
