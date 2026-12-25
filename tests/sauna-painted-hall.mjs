// The sauna in Frihamnen and the painted hall on Lindholmen: each stands on its own outline, as high as in the photos or on the city's base map; the sauna stands on legs
// with a passage below it; the hall's fields run through all colours; no way leads into either. No browser or build needed: node tests/sauna-painted-hall.mjs
import { readFileSync } from 'node:fs';
import { frihamnenSauna } from '../src/landmarks/frihamnen-sauna.js';
import works from '../src/features/landmarks/boiler-works.js';
import { worldOf } from '../src/features/landmarks/boards.js';
import { terrainField } from '../src/core/terrain-mesh.js';
import { inflate } from '../src/core/unpack.js';
import { readLayer } from './lib/sense.mjs';

let failed = 0;
const check = (name, ok, detail) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name} (${detail})`); if (!ok) failed++; };
const { buildings } = readLayer('buildings'), { segments } = readLayer('roads');
const data = new URL('../public/data/', import.meta.url), packed = (name) => { const b = readFileSync(new URL(name, data)); return inflate(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
const land = terrainField(JSON.parse(readFileSync(new URL('terrain.json', data))), await packed('terrain.bin'), await packed('terrain-fine.bin'));
const inside = (e, n, r) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if ((r[i][1] > n) !== (r[j][1] > n) && e < ((r[j][0] - r[i][0]) * (n - r[i][1])) / (r[j][1] - r[i][1]) + r[i][0]) c = !c; return c; };
const area = (r) => r.reduce((a, [x, y], i) => { const [p, q] = r[(i + 1) % r.length]; return a + x * q - p * y; }, 0) / 2;

/** Builds a landmark with a sculptor that only listens. */
function listen(e, n, build) {
  const rings = buildings.map(({ r: [r] }) => Array.from({ length: r.length / 2 }, (_, i) => [r[2 * i] / 10, r[2 * i + 1] / 10])).filter((r) => inside(e, n, r));
  const ring = rings[0] && (area(rings[0]) < 0 ? [...rings[0]].reverse() : rings[0]), base = Math.min(...ring.map(([x, y]) => land.heightAt(x, -y)));
  const got = { count: rings.length, top: 0, bad: 0, faces: [], at: [0, 0, 0] };
  const add = (p, k) => { for (const q of p) { if (q.length < 3 || !q.every(Number.isFinite)) got.bad++; got.top = Math.max(got.top, q[2]); } got.faces.push({ p, k }); };
  const s = new Proxy({ quad: (a, b, c, d, k) => add([a, b, c, d], k), tri: (a, b, c, k) => add([a, b, c], k), poly: (p, k) => add(p, k), offset: (r) => r, at: (...a) => { got.at = a; }, box: (...a) => { if (!a.slice(0, 6).every(Number.isFinite)) got.bad++; } }, { get: (t, k) => t[k] ?? (() => {}), set: () => true });
  got.solids = build(s, ring, (x, y) => land.heightAt(x, -y) - base);
  return got;
}
/** The same for a house of src/features/landmarks: corners in its own metres, with the height second. */
function model({ at: [x, z], origin, heading, solids, build }) {
  const outlines = buildings.map(({ r: [r] }) => Array.from({ length: r.length / 2 }, (_, i) => [r[2 * i] / 10, r[2 * i + 1] / 10]));
  const got = { count: outlines.filter((r) => inside(x, -z, r)).length, top: 0, bad: 0, faces: [] };
  const add = (k, ...p) => { for (const q of p) { if (q.length < 3 || !q.every(Number.isFinite)) got.bad++; got.top = Math.max(got.top, q[1]); } got.faces.push({ p, k }); };
  build({ block: (...a) => { if (!a.slice(0, 6).every(Number.isFinite)) got.bad++; }, limb: (a, b) => { if (![...a, ...b].every(Number.isFinite)) got.bad++; } }, { quad: (k, a, b, c, d) => add(k, a, b, c, d), tri: (k, a, b, c) => add(k, a, b, c) }, 0);
  const world = worldOf(origin, heading); got.solids = [...outlines.filter((r) => inside(x, -z, r)), ...solids.map((r) => r.map(world).map(([e, s]) => [e, -s]))]; // the bike stops at the outline of the map as well
  return got;
}
const sauna = listen(-577.5, 1080.3, frihamnenSauna), hall = model(works[0]);
check('Sauna: on one outline, no broken corner', sauna.count === 1 && !sauna.bad, `${sauna.count} outlines, ${sauna.bad} broken`);
check('Sauna: about 9.5 m high', sauna.top > 9 && sauna.top < 10, `${sauna.top.toFixed(1)} m`);
// Between the legs and the stair core you can walk through: no wall crosses the middle of the passage below the belly.
const crossing = sauna.faces.filter(({ p }) => p.length > 2 && Math.max(...p.map((q) => q[2])) > 1.8 && Math.min(...p.map((q) => q[2])) < 4 && inside(-0.3, -1.2, p.map((q) => [q[0], q[1]]))).length;
check('Sauna: a passage under the head', crossing === 0, `${crossing} faces in the way`);
check('Sauna: the bike stops at the slab', sauna.solids.length === 1 && Math.abs(area(sauna.solids[0]) - 43.6) < 1, `${area(sauna.solids[0]).toFixed(1)} m2`);
check('Painted hall: on one outline, no broken corner', hall.count === 1 && !hall.bad, `${hall.count} outlines, ${hall.bad} broken`);
check('Painted hall: 13.3 m to the edge of its roof, the lights on it a little higher', hall.top > 13.3 && hall.top < 15.2, `${hall.top.toFixed(1)} m`);
const hue = (k) => { const [r, g, b] = [1, 3, 5].map((i) => parseInt(k.slice(i, i + 2), 16)), hi = Math.max(r, g, b), lo = Math.min(r, g, b), d = hi - lo; return d < 50 ? -1 : (((hi === r ? (g - b) / d + 6 : hi === g ? (b - r) / d + 2 : (r - g) / d + 4) * 60) % 360); };
const seen = new Set(hall.faces.map(({ k }) => (typeof k === 'string' ? Math.floor(hue(k) / 30) : -1)).filter((h) => h >= 0));
check('Painted hall: the fields run through the colours', seen.size >= 8, `${seen.size} of 12 parts of the colour circle`);
let shut = 0, steps = 0;
for (const { t, p, n } of segments) if (t === 'road') for (let i = 2; i < p.length; i += 2) {
  const [a, b, c, d] = p.slice(i - 2, i + 2).map((x) => x / 10), N = Math.ceil(Math.hypot(c - a, d - b) / 0.3);
  if (![[-620, -540, 1040, 1120], [-1240, -960, 170, 400]].some(([x0, x1, y0, y1]) => Math.max(a, c) > x0 && Math.min(a, c) < x1 && Math.max(b, d) > y0 && Math.min(b, d) < y1)) continue;
  for (let q = 0; q <= N; q++) { steps++; const x = a + ((c - a) * q) / N, y = b + ((d - b) * q) / N; if ([...sauna.solids, ...hall.solids].some((r) => inside(x, y, r))) { if (!shut++) console.log('     ', n, x.toFixed(1), y.toFixed(1)); } }
}
check('No way leads into a wall or a block', !shut && steps > 1000, `${shut} of ${steps} places`);
process.exit(failed ? 1 : 0);
