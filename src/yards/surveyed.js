// Garden walls, fences and hedges where the city has surveyed them (public/data/plot-lines.json, made by pipeline/plot_lines.py), instead of invented ones.
import { Grid } from '../core/spatial.js';

const VILLAGE = [190, 2160, 570, 2480]; // Landala Egnahem's villas, [x0, z0, x1, z1]: everything round their plots is surveyed
const SMOOTH = [[-259, 1440, 300, 1840], [420, 1500, 760, 2360]]; // Landala of the 1970s and the campus: walls of smooth blocks, not of rough stones
const LONGEST = 9, SHORTEST = 0.8, STEP = 0.4; // m
const DOORWAY = 1.6;   // m round a door
const CARS = new Set(['primary', 'secondary', 'tertiary', 'residential', 'unclassified', 'living_street']);
const TRUNK = 0.45, POST = 0.3; // m from the middle of a line to the middle of a trunk; to a lamp, a sign or a bench: there it stays open
const GATE = 0.62, TO_GATE = 3.5; // m to each side of the middle of a gate; m from where it was thought to be to the surveyed line
const ON_WALL = 0.42;  // m above the ground: the foot of a fence on a wall

const hash = (a, b, k) => { const v = Math.sin(a * 127.1 + b * 311.7 + k * 74.7) * 43758.5453; return v - Math.floor(v); };
const within = ([x0, z0, x1, z1], x, z) => x > x0 && x < x1 && z > z0 && z < z1;

/** Does the survey know what stands round this villa? */
export const villaSurveyed = (x, z) => within(VILLAGE, x, z);

/**
 * Generator: pauses often. lines: plot-lines.json; villas: from placePlots(). Moves the gates of surveyed villas onto the line that is really there, and drops those that
 * would stand in none. add(x, z, dx, dz, len, kind, sort, luck, h): puts a row there. trees: a Grid of them; crowded(x, z, r): does a row stand there already? Rows stay open at gates, doors, paths, streets, trunks and posts.
 */
export function* placeSurveyed(ctx, lines, villas, { trees, crowded, add }) {
  const parts = [], doors = new Grid(8), gates = new Grid(8);
  for (const sort in lines) for (const l of lines[sort]) for (let i = 0; i + 3 < l.length; i += 2) {
    const ax = l[i] / 10, az = -l[i + 1] / 10, bx = l[i + 2] / 10, bz = -l[i + 3] / 10, L = Math.hypot(bx - ax, bz - az);
    if (L > 0.05) parts.push({ sort, ax, az, dx: (bx - ax) / L, dz: (bz - az) / L, L });
  }
  yield;
  const e = ctx.buildings.entrances;
  for (let i = 0; i < e.length; i += 2) doors.insert([e[i], e[i + 1]], e[i], e[i + 1], e[i], e[i + 1]);
  for (const v of new Set([...villas.map.values()].flat())) if (villaSurveyed(v.x, v.z)) {
    v.gates = v.gates.filter((g) => {
      const m = (g.from + g.to) / 2, x = g.ax + g.dx * m, z = g.az + g.dz * m;
      let best = Infinity;
      for (const p of parts) { // where the way to the door crosses it
        const turn = g.nx * p.dz - g.nz * p.dx;
        if (Math.abs(turn) < 0.8) continue;
        const rx = p.ax - x, rz = p.az - z, off = (rx * p.dz - rz * p.dx) / turn, u = (rx * g.nz - rz * g.nx) / turn;
        if (u > -1 && u < p.L + 1 && Math.abs(off) < Math.min(TO_GATE, Math.abs(best))) best = off;
      }
      if (best === Infinity) return false;
      g.ax += g.nx * best; g.az += g.nz * best;
      const gx = x + g.nx * best, gz = z + g.nz * best;
      gates.insert([gx, gz], gx, gz, gx, gz);
      return true;
    });
    yield;
  }

  const clear = (x, z, tall) => {
    if (ctx.blockedAt(x, z) || doors.near(x, z, DOORWAY).some((d) => Math.hypot(d[0] - x, d[1] - z) < DOORWAY) || gates.near(x, z, GATE).some((d) => Math.hypot(d[0] - x, d[1] - z) < GATE)) return false;
    if (crowded(x, z, 0.7) || trees.at(x, z).some((t) => Math.hypot(t.x - x, t.z - z) < TRUNK) || ctx.postAt?.(x, z, POST)) return false;
    // The nearest line may be a footpath beside a wide street: both must be far enough.
    return [ctx.nearestRoad(x, z, 6), ctx.nearestRoad(x, z, 14, (s) => CARS.has(s.cls))].every((road) => !road || road.dist > (road.seg.halfAt?.(x, z) ?? (road.seg.width || 2) / 2) + tall);
  };
  const rows = []; // put there at the end: they may touch each other
  let n = 0;
  for (const { sort, ax, az, dx, dz, L } of parts) {
    if (!(++n % 40)) yield;
    const village = villaSurveyed(ax, az), wall = !village && SMOOTH.some((s) => within(s, ax, az)) ? 'blocks' : 'wall', luck = village ? 0.86 + 0.13 * hash(Math.round(ax / 25), Math.round(az / 25), 1) : 0.5;
    const put = (from, to) => {
      const len = to - from, x = ax + (dx * (from + to)) / 2, z = az + (dz * (from + to)) / 2;
      if (sort === 'hedge') add(x, z, dx, dz, len, 'hedge', 'surveyed', hash(Math.round(ax / 15), Math.round(az / 15), 2), 1.1 + 0.4 * hash(Math.round(ax / 15), Math.round(az / 15), 3));
      if (sort === 'wall' || sort === 'topped') add(x, z, dx, dz, len, wall, 'surveyed', luck, 1);
      if (sort === 'fence' || sort === 'topped') add(x, z, dx, dz, len, village ? 'fence' : 'railing', 'surveyed', luck, 1).up = sort === 'topped' ? ON_WALL : 0;
    };
    let from = null;
    for (let m = 0; ; m = Math.min(L, m + STEP)) {
      const on = clear(ax + dx * m, az + dz * m, 0.2), end = m >= L;
      if (on && from === null) from = m;
      if (from !== null && (!on || end || (m - from >= LONGEST && L - m >= SHORTEST))) { // no cut just before the end: the rest would be too short
        const to = on ? m : m - STEP;
        // Round a bend a line has many short pieces: those count too, stretched a little so that no gap shows.
        if (to - from >= Math.min(SHORTEST, L - 0.01)) rows.push([put, from, to + (end && L < 2 ? 0.05 : 0)]);
        from = on ? m : null;
      }
      if (end) break;
    }
  }
  for (const [put, from, to] of rows) { put(from, to); if (!(++n % 100)) yield; }
}
