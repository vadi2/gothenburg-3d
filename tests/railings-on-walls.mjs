// A railing that stands on a wall follows it: src/yards/on-wall.js, on lines of our own and on the city's survey. Without a browser.
import { readFileSync } from 'node:fs';
import { Grid } from '../src/core/spatial.js';
import { ontoWall, stepsOf } from '../src/yards/on-wall.js';

let failed = 0;
const check = (ok, text) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${text}`); if (!ok) failed++; };
/** Places along a line [x, z, ...] of a wall, as surveyed-edges.js lists them. */
function place(grid, p, high = 1) {
  for (let i = 0; i + 3 < p.length; i += 2) {
    const dx = p[i + 2] - p[i], dz = p[i + 3] - p[i + 1], L = Math.hypot(dx, dz), many = Math.max(1, Math.round(L / 0.2));
    if (L) for (let a = 0; a <= many; a++) { const x = p[i] + (dx * a) / many, z = p[i + 1] + (dz * a) / many; grid.insert([x, z, high, dx / L, dz / L], x, z, x, z); }
  }
  return grid;
}
const wall = (...p) => place(new Grid(4), p), off = (p, q) => Math.max(...q.filter((_, i) => i % 2 === 0).map((x, i) => { // m from the points of q to the line p, at most
  let d = Infinity;
  for (let k = 0; k + 3 < p.length; k += 2) {
    const dx = p[k + 2] - p[k], dz = p[k + 3] - p[k + 1], t = Math.max(0, Math.min(1, ((x - p[k]) * dx + (q[2 * i + 1] - p[k + 1]) * dz) / (dx * dx + dz * dz || 1)));
    d = Math.min(d, Math.hypot(x - p[k] - dx * t, q[2 * i + 1] - p[k + 1] - dz * t));
  }
  return d;
}));

const bent = [0, 0, 5, 0.6, 10, 0], straight = [0, 0.1, 10, 0.1], on = ontoWall(straight, wall(...bent));
check(off(bent, on) < 0.11 && on.length >= 6, 'a straight railing goes along with the bend of its wall');
const beside = [0, 0.6, 10, 0.6];
check(ontoWall(beside, wall(0, 0, 10, 0)) === beside, 'a railing beside a wall stays there');
check(ontoWall(beside, wall(0, 0, 8, 0, 10, 0.6)) === beside, 'also where that wall touches it at one end');
check(ontoWall(straight, wall(0, 0, 10, 0)) === straight, 'one that stands on its wall all the way stays as it is');
check(ontoWall(straight, wall(5, -5, 5, 5)) === straight, 'one that crosses a wall, too');

const survey = JSON.parse(readFileSync('public/data/plot-edges.json')), metres = (r) => r.map((v, i) => (i % 2 ? -v : v) / 10), stone = new Grid(4);
for (const d of Object.values(survey)) for (const [kind, from] of [['wall', 1], ['blocks', 1]]) for (const row of d[kind] ?? []) place(stone, metres(row.slice(from)), row[0] / 10);
let moved = 0, before = 0, after = 0, worse = 0;
for (const d of Object.values(survey)) for (const row of d.railing ?? []) {
  const p = metres(row), q = ontoWall(p, stone), [a, b] = [p, q].map((line) => stepsOf(line, stone));
  before += a; after += b;
  if (q !== p) moved++;
  if (b > a) worse++;
}
check(moved > 0 && !worse && after < before, `in the city ${moved} railings move; all of them step up or down ${after} times, where they lie in the survey ${before} times`);
process.exit(failed ? 1 : 0);
