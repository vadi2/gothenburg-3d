// Which closed street is a point on? For closed-streets.mjs (who drives there) and parked-cars.mjs (who is parked there).
import { flatToXZArray } from '../../src/core/geo.js';
import { roadWidth } from '../../src/core/road-width.js';
import { readLayer, STREETS } from './sense.mjs';

export const roads = readLayer('roads').segments.filter((s) => s.t === 'road');
export const closed = (s) => s.c === 'pedestrian' || s.no === 1 || s.no === 3;
const lines = (list) => list.map((s) => ({ p: flatToXZArray(s.p), half: roadWidth(s) / 2, name: s.n ?? s.c }));
// Highways are left to the check by lane: where a closed ramp leaves one, the two lie on top of each other for a while.
const flat = roads.filter((s) => !s.tu && !s.br && !s.lv && (!s.no || (s.c !== 'motorway' && s.c !== 'trunk')));
export const STREET_LINES = { shut: lines(flat.filter(closed)), open: lines(flat.filter((s) => STREETS.has(s.c) && !closed(s))), busway: lines(flat.filter((s) => s.c === 'service' && s.no === 2)) };

/** closedAt(x, z, bus) for STREET_LINES. Also runs in the page, as text: so it uses nothing from outside itself. */
export function closedFinder(streets) {
  const CELL = 20, grid = new Map(), id = (i, j) => i * 100003 + j;
  for (const [kind, list] of Object.entries(streets)) for (const { p, half, name } of list) for (let k = 0; k + 3 < p.length; k += 2) {
    const e = { kind, half, name, ax: p[k], az: p[k + 1], bx: p[k + 2], bz: p[k + 3] };
    for (let i = Math.floor((Math.min(e.ax, e.bx) - half) / CELL); i <= Math.floor((Math.max(e.ax, e.bx) + half) / CELL); i++)
      for (let j = Math.floor((Math.min(e.az, e.bz) - half) / CELL); j <= Math.floor((Math.max(e.az, e.bz) + half) / CELL); j++) {
        if (!grid.has(id(i, j))) grid.set(id(i, j), []);
        grid.get(id(i, j)).push(e);
      }
  }
  /** The closed street a point is on, unless a street for cars crosses it there, or for a bus on its own street that one. */
  return (x, z, bus = false) => {
    let on = null;
    for (const e of grid.get(id(Math.floor(x / CELL), Math.floor(z / CELL))) ?? []) {
      const dx = e.bx - e.ax, dz = e.bz - e.az, t = Math.max(0, Math.min(1, ((x - e.ax) * dx + (z - e.az) * dz) / (dx * dx + dz * dz || 1)));
      const d = Math.hypot(x - e.ax - dx * t, z - e.az - dz * t);
      if ((e.kind === 'open' || (bus && e.kind === 'busway')) && d < e.half) return null;
      if (e.kind === 'shut' && d < e.half - 0.4) on = e.name;
    }
    return on;
  };
}
