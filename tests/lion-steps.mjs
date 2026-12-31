// Lejontrappan (src/landmarks/lion-steps.js), without a browser: the ground is cut open only where stone closes it, the walls beside it end where it begins, and a bike rolls
// from the street down to the water without a jump.
import { readFileSync } from 'node:fs';
import * as THREE from 'three';
import { BINS, DROP as HERE, HOLE, LIONS, WALLS, depthAt, lampOffRailing, lionSteps, local, openShore, world } from '../src/landmarks/lion-steps.js';
import { clearShips } from '../src/landmarks/afloat.js';
import { DROP } from '../src/core/low-water.js';
import { pointInRing } from '../src/core/geo.js';
import { buildShore } from '../src/bridges/shore.js';
import { openCity, readLayer } from './lib/sense.mjs';

let failed = 0;
const check = (name, ok, detail) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name} (${detail})`); if (!ok) failed++; };
const city = openCity({ buildings: readLayer('buildings').buildings, segments: readLayer('roads').segments, water: readLayer('water').water });

// Everything the stair is made of, as triangles in u, v, y.
const tris = [], fans = (p) => { for (let i = 1; i + 1 < p.length; i++) tris.push([p[0], p[i], p[i + 1]]); };
const pen = {
  at() {}, photo() {}, finish() {}, beam() {}, quad: (a, b, c, d) => fans([a, b, c, d]),
  cap(ring, y) { for (const t of THREE.ShapeUtils.triangulateShape(ring.map((p) => new THREE.Vector2(...p)), [])) tris.push(t.map((i) => [...ring[i], y])); },
  box(u0, u1, v0, v1, y0, y1) { fans([[u0, v0, y1], [u1, v0, y1], [u1, v1, y1], [u0, v1, y1]]); },
};
const solids = lionSteps(pen);
/** Height of the highest stone at u, v that looks up, or null. */
function topAt(u, v) {
  let best = null;
  for (const [a, b, c] of tris) {
    const d = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]);
    if (d < 1e-6) continue; // upright, or seen from below
    const p = ((u - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (v - a[1])) / d, q = ((b[0] - a[0]) * (v - a[1]) - (u - a[0]) * (b[1] - a[1])) / d;
    if (p >= -1e-6 && q >= -1e-6 && p + q <= 1 + 1e-6) best = Math.max(best ?? -Infinity, a[2] + (b[2] - a[2]) * p + (c[2] - a[2]) * q);
  }
  return best;
}
check('All numbers are numbers', tris.flat(2).every(Number.isFinite), `${tris.length} triangles`);

let open = 0, asked = 0, far = 0, ridden = 0;
for (let x = 44; x < 64; x += 0.13) for (let z = 50; z < 82; z += 0.13) if (pointInRing(x, z, HOLE)) {
  const [u, v] = local(x, z), top = topAt(u, v), depth = depthAt(x, z);
  if (!city.wetAt(x, z)) { asked++; if (top === null) open++; }
  if (depth !== null && top !== null && !solids.some((r) => pointInRing(x, -z, r.flat())) && !WALLS.some(([ax, az, bx, bz]) => Math.hypot(x - ax, z - az) + Math.hypot(x - bx, z - bz) < Math.hypot(bx - ax, bz - az) + 0.4)) { ridden++; if (Math.abs(top - (DROP - depth)) > 0.14) far++; }
}
check('No hole beside or below the stone', open === 0, `${open} of ${asked} spots on land`);
check('The wheels follow the stone', far < ridden * 0.01, `${far} of ${ridden} spots are off by more than a step`);
const line = Array.from({ length: 91 }, (_, i) => depthAt(...world(8, 7 - i * 0.08)) ?? 0), jump = Math.max(...line.slice(1).map((d, i) => Math.abs(d - line[i])));
check('A bike rolls down the stair', jump < 0.08 && line[0] === 0 && line.at(-1) > 1.2, `${line.at(-1).toFixed(2)} m down, the largest jump ${jump.toFixed(3)}`);

const shore = buildShore(readLayer('water').water, readLayer('meta').extent_m, () => 0), before = shore.edges.length;
openShore(shore);
const here = shore.edges.filter((e) => Math.hypot(e.mx - 52, e.mz - 66) < 40), low = here.filter((e) => depthAt(e.mx + e.nx * 0.5, e.mz + e.nz * 0.5) !== null);
const south = world(22, 0), gap = Math.min(...here.flatMap((e) => [[e.ax, e.az], [e.bx, e.bz]]).map(([x, z]) => Math.hypot(x - south[0], z - south[1])));
check('The walls beside it end where it begins', before > here.length && here.length > 2 && !low.length && gap < 0.1, `${low.length} run through it, ${gap.toFixed(3)} m to its southern end`);
check('The shore finds the cut pieces too, or they get no railing', here.every((e) => shore.edgesNear(e.mx, e.mz, 10).includes(e)), `${here.length} pieces`);
check('It starts from the same height as the water', HERE === DROP, `${HERE} and ${DROP}`);
const lamps = [600, -777, 593, -822]; lampOffRailing(lamps);
check('The lamp in the railing steps back onto the street, its neighbour stays', depthAt(lamps[0] / 10, -lamps[1] / 10) === null && local(lamps[0] / 10, -lamps[1] / 10)[0] > 22.9 && lamps[2] === 593 && lamps[3] === -822, lamps.join());
check('The bins stand on it, the lions on their blocks', BINS.every(([u, v]) => depthAt(...world(u, v)) !== null) && LIONS.every(({ x, z }) => solids.some((r) => pointInRing(x, -z, r.flat()))), `${BINS.length} and ${LIONS.length}`);
const { segments } = readLayer('roads'), stairs = () => segments.filter((s) => s.c === 'steps' && s.p.some((_, i) => i % 2 === 0 && depthAt(s.p[i] / 10, -s.p[i + 1] / 10) !== null)).length, had = stairs();
clearShips({ buildings: [], water: [], segments });
check('The short stair that the map has here is gone', had === 1 && stairs() === 0, `${had} before, ${stairs()} left`);
const { moored } = JSON.parse(readFileSync(new URL('../src/features/boats.data.json', import.meta.url))), aground = [];
for (let i = 0; i < moored.length; i += 4) for (let k = -21; k <= 21; k += 3) for (const side of [-8, 8]) { // the corners and sides of a rowing boat, in dm
  const a = moored[i + 3] / 100, x = (moored[i + 1] + Math.sin(a) * k + Math.cos(a) * side) / 10, n = (moored[i + 2] + Math.cos(a) * k - Math.sin(a) * side) / 10;
  if (depthAt(x, -n) !== null) aground.push(i / 4);
}
check('No moored boat lies on the quay', !aground.length, `${moored.length / 4} boats`);
process.exit(failed ? 1 : 0);
