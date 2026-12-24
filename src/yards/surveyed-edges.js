// The walls, fences and hedges round the plots where the city has surveyed them (pipeline/plot_edges.py): there no edges of villa plots are invented.
// Their height, their paint and the stone of the walls still are.
// Six kinds: `blocks` are walls of smooth blocks, `railing` an iron fence, `topped` one that stands on a wall.
import { Grid } from '../core/spatial.js';
import { flatToXZArray, pointInRing } from '../core/geo.js';

const LONGEST = 9, SHORTEST = 0.8, STEP = 0.4; // m: of one row, since the ground bends; between two spots that are asked about
const MEET = 6; // m between two lines of one kind that belong to the same garden, a drive between them at most: one paint, one height
const ON_WALL = 0.42; // m above the ground: the foot of a railing on a wall
const EGNAHEM = [190, 2150, 570, 2480]; // Landala Egnahem, [x0, z0, x1, z1]: fences tarred, now and then bare wood, none white
const TO_GATE = 3.5, STUB = 0.6; // m from where it was thought to be to the surveyed line; of a row beside a gate, at least
const hash = (a, b, k) => { const v = Math.sin(a * 127.1 + b * 311.7 + k * 74.7) * 43758.5453; return v - Math.floor(v); };

/**
 * Generator: pauses often. open(x, z, dx, dz, kind): must there be an opening at this spot of a line that runs along (dx, dz)?
 * add: as for placePlots(). Returns (x, z) => true where the survey is in use.
 */
export function* placeSurveyed(ctx, edges, { open, add }) {
  let n = 0;
  for (const kind of ['wall', 'blocks', 'fence', 'railing', 'topped', 'hedge']) {
    const corners = new Grid(4);
    for (const line of edges[kind] ?? []) {
      const p = flatToXZArray(line);
      let luck = hash(p[0], p[1], 41);
      for (let i = 0; i < p.length; i += 2) luck = corners.near(p[i], p[i + 1], MEET).find((c) => Math.hypot(c.x - p[i], c.z - p[i + 1]) < MEET)?.luck ?? luck;
      for (let i = 0; i < p.length; i += 2) corners.insert({ x: p[i], z: p[i + 1], luck }, p[i], p[i + 1], p[i], p[i + 1]);
      if (kind === 'fence' && p[0] > EGNAHEM[0] && p[1] > EGNAHEM[1] && p[0] < EGNAHEM[2] && p[1] < EGNAHEM[3]) luck = 0.72 + 0.27 * luck;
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
            for (let j = 0, m = from * step + len / 2; run >= SHORTEST && j < many; j++, m += len) add(p[i] + dx * m, p[i + 1] + dz * m, dx, dz, len, kind === 'topped' ? 'railing' : kind, 'survey', luck, h).up = kind === 'topped' ? ON_WALL : 0;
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

/**
 * Generator, for villas inside the survey: moves each gate of placePlots() onto the surveyed line that the way to the door crosses, cuts the rows open there, and drops a gate
 * that would stand in none. rows: of placeRows(), cut in place. taken: its Grid of spots [x, z, kind]; those in a gate lose their kind.
 */
export function* openGates(villas, rows, taken) {
  const near = new Grid(12);
  for (const r of rows) near.insert(r, r.x, r.z, r.x, r.z);
  yield;
  for (const v of new Set([...villas.map.values()].flat())) {
    if (v.kind !== 'surveyed') continue;
    v.gates = v.gates.filter((g) => {
      const m = (g.from + g.to) / 2, x = g.ax + g.dx * m, z = g.az + g.dz * m;
      const half = Math.min(1.25, Math.max(0.62, (g.to - g.from) / 2 + 0.42)); // m to each side of its middle: see the gates in gardens.js
      let best = Infinity;
      for (const r of near.near(x, z, TO_GATE + LONGEST)) {
        const dx = Math.sin(r.rot), dz = Math.cos(r.rot), turn = g.nx * dz - g.nz * dx;
        if (Math.abs(turn) < 0.8) continue;
        const rx = r.x - x, rz = r.z - z, off = (rx * dz - rz * dx) / turn, u = (rx * g.nz - rz * g.nx) / turn;
        if (Math.abs(u) < r.len / 2 + 1 && Math.abs(off) < Math.min(TO_GATE, Math.abs(best))) best = off;
      }
      if (best === Infinity) return false;
      g.ax += g.nx * best; g.az += g.nz * best;
      const gx = x + g.nx * best, gz = z + g.nz * best;
      for (const r of near.near(gx, gz, LONGEST)) {
        const dx = Math.sin(r.rot), dz = Math.cos(r.rot), u = (gx - r.x) * dx + (gz - r.z) * dz, end = r.len / 2;
        if (Math.abs((gx - r.x) * dz - (gz - r.z) * dx) > 0.7 || Math.abs(u) > end + half) continue;
        const parts = [[-end, u - half], [u + half, end]].filter(([a, b]) => b - a >= STUB), { x: x0, z: z0 } = r;
        r.len = 0; // nothing left of it, or the first of what is
        parts.forEach(([a, b], i) => {
          const piece = i ? { ...r } : r;
          Object.assign(piece, { x: x0 + (dx * (a + b)) / 2, z: z0 + (dz * (a + b)) / 2, len: b - a });
          if (i) { rows.push(piece); near.insert(piece, piece.x, piece.z, piece.x, piece.z); }
        });
      }
      for (const q of taken.near(gx, gz, half)) if (Math.hypot(q[0] - gx, q[1] - gz) < half) q[2] = '';
      return true;
    });
    yield;
  }
  for (let i = rows.length; i--;) if (!rows[i].len) rows.splice(i, 1);
}
