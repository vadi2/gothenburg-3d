// Ponds and lakes beyond the city's streets are whole sheets of water on the ground, level and without houses or trees in them; and the golf course at Hökälla
// has its greens, sand and trees. No browser or build needed: node tests/far-parks.mjs
import { readFileSync } from 'node:fs';
import * as THREE from 'three';
import { createServer } from 'vite';
import { flatToXZArray, ringBounds } from '../src/core/geo.js';
import { heightField, onGrid } from '../src/core/height-field.js';
import { groundSink, terrainField } from '../src/core/terrain-mesh.js';
import { inflate } from '../src/core/unpack.js';
import { area as outline } from '../src/yards/far-cemeteries.js';
import { farParks, waterGeometry } from '../src/yards/far-parks.js';
import { area, middle, readLayer } from './lib/sense.mjs';

const vite = await createServer({ server: { middlewareMode: true, ws: false }, optimizeDeps: { noDiscovery: true }, logLevel: 'silent' }); // the features ask for import.meta.env
const { read, surfaceHeight } = await vite.ssrLoadModule('/src/features/outskirts.js');
let failed = 0;
const check = (name, ok, detail) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name} (${detail})`); if (!ok) failed++; };

const packed = (name) => inflate(Uint8Array.from(readFileSync(`public/data/${name}`)).buffer);
const inner = terrainField(readLayer('terrain'), await packed('terrain.bin'), await packed('terrain-fine.bin')), ring = heightField(read(await packed('outskirts.bin')));
const surfaceAt = (x, z) => (onGrid(inner, x, z) ? inner.heightAt(x, z) : surfaceHeight(ring, x, z));
const sink = groundSink(inner), drawn = (x, z) => surfaceAt(x, z) - (onGrid(inner, x, z) ? sink(x, z) : 0);
const { waters, land, ground, paths, trees } = await farParks({ load: async (name) => readLayer(name) });
const at = (list) => list.slice(0, 5).map((p) => p.map(Math.round).join(',')).join(' ');

const holed = [], buried = [];
for (const { kind, flats, rings } of waters) {
  const p = (await waterGeometry(THREE, [{ kind, flats }], ring, inner, surfaceAt, async () => {})).attributes.position.array, size = area(rings[0]) - rings.slice(1).reduce((sum, r) => sum + area(r), 0);
  let sheet = 0, below = false;
  for (let i = 0; i < p.length; i += 9) {
    sheet += Math.abs((p[i + 3] - p[i]) * (p[i + 8] - p[i + 2]) - (p[i + 6] - p[i]) * (p[i + 5] - p[i + 2])) / 2;
    const [x, y, z] = [0, 1, 2].map((k) => (p[i + k] + p[i + 3 + k] + p[i + 6 + k]) / 3);
    if (drawn(x, z) > y - 0.02) below = true;
  }
  if (Math.abs(sheet - size) > 0.01 * size) holed.push(middle(rings[0]));
  if (below) buried.push(middle(rings[0]));
}
check('Every pond and lake is covered with water from shore to shore', waters.length > 100 && !holed.length, `${waters.length} waters, not ${at(holed) || 'one'} left open`);
check('No ground comes through the water', !buried.length, at(buried) || 'none');

const uneven = waters.filter(({ kind, rings }) => {
  const { minx, minz, maxx, maxz } = ringBounds(rings[0]), { has } = outline(rings), heights = [];
  for (const { x0, z0, cell, cols, h } of [inner, ring]) for (let c = Math.ceil((minx - x0) / cell); x0 + c * cell < maxx; c++) for (let r = Math.ceil((minz - z0) / cell); z0 + r * cell < maxz; r++) {
    const x = x0 + c * cell, z = z0 + r * cell;
    if (onGrid(inner, x, z) === (cell === inner.cell) && has(x, z)) heights.push(h[r * cols + c]);
  }
  return kind === 'lake' && Math.max(...heights) - Math.min(...heights) > 1.1;
}).map(({ rings: [shore] }) => middle(shore));
check('Lakes are level', !uneven.length, at(uneven) || 'all');

const lakes = waters.map(({ rings }) => outline(rings)), wet = (x, z) => lakes.some(({ has }) => has(x, z));
const walls = [], steps = [], x1 = inner.x0 + (inner.cols - 1) * inner.cell, z1 = inner.z0 + (inner.rows - 1) * inner.cell, IN = 0.001;
let across = 0;
const seam = (x, z, dx, dz) => {
  const apart = surfaceHeight(ring, x, z) - inner.heightAt(x + dx, z + dz);
  if (wet(x, z)) { across++; if (apart > 0.2) walls.push([x, z]); } else if (Math.abs(apart) > 3 && [-40, -20, 20, 40].some((d) => (dx ? wet(x, z + d) : wet(x + d, z)))) steps.push([x, z]);
};
for (let x = inner.x0; x < x1; x += 2) { seam(x, inner.z0, 0, IN); seam(x, z1, 0, -IN); }
for (let z = inner.z0; z < z1; z += 2) { seam(inner.x0, z, IN, 0); seam(x1, z, -IN, 0); }
check("Where the city's height grid ends, no edge of the ground beyond stands in them", across > 500 && !walls.length, `${across} places, ${at(walls) || 'none'}`);
check('and there is no step of 3 m beside them', !steps.length, at(steps) || 'none');
const houses = [...readLayer('far-houses').buildings, ...readLayer('buildings').buildings].map((b) => middle(flatToXZArray(b.r[0]))).filter((p) => wet(...p));
check('No house stands in them', !houses.length, at(houses) || 'none');
const mapped = Object.values(readLayer('trees').trees).flatMap((sort) => { const p = flatToXZArray(sort); return Array.from({ length: p.length / 2 }, (_, i) => [p[2 * i], p[2 * i + 1]]); });
const drowned = [...trees, ...mapped].filter(([x, z]) => wet(x, z));
check('No tree stands in them', !drowned.length, at(drowned) || 'none');

const fords = [];
for (const s of readLayer('roads').segments) if (s.t === 'road' && !s.br && !s.tu) {
  const p = flatToXZArray(s.p);
  for (let i = 0; i + 3 < p.length; i += 2) for (let n = Math.ceil(Math.hypot(p[i + 2] - p[i], p[i + 3] - p[i + 1]) / 2), k = 0; k <= n; k++) {
    const at = [p[i] + (p[i + 2] - p[i]) * k / n, p[i + 1] + (p[i + 3] - p[i + 1]) * k / n];
    if (wet(...at)) fords.push(at);
  }
}
check('No street or path goes through them', !fords.length, at(fords) || 'none');

const count = (kind) => ground.filter(([surface]) => surface === kind).length;
// Most corners of each piece: the middle of a bent one may lie outside.
const off = ground.filter(([surface, r]) => { const p = flatToXZArray(r); let on = 0; for (let i = 0; i < p.length; i += 2) if (land.some(({ has }) => has(p[i], p[i + 1]))) on++; return surface !== 'roughgrass' && on < 0.45 * p.length; });
check('The golf course has its greens, tees, fairways and sand', count('putting') > 15 && count('teeing') >= 18 && count('fairway') >= 9 && count('bunker') > 30, ['putting', 'teeing', 'fairway', 'bunker', 'roughgrass'].map((k) => `${count(k)} ${k}`).join(', '));
check('All of it lies on the course, with paths and trees', !off.length && paths.length > 20 && trees.length > 600, `${off.length} off it, ${paths.length} paths, ${trees.length} trees`);

const warn = console.warn;
console.warn = () => {};
const none = await farParks({ load: async () => { throw new Error('offline'); } });
console.warn = warn;
check('Without the layer there are just none', Object.values(none).every((list) => !list.length), 'no fault');
await vite.close();
process.exit(failed ? 1 : 0);
