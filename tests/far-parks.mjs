// Ponds and lakes beyond the city's streets are whole sheets of water on the ground, level and without houses or trees in them, and mirror their banks; and the golf course at Hökälla
// has its greens, sand and trees. No browser; needs far-houses.json, which the build puts together: npm run build && node tests/far-parks.mjs
import { readFileSync } from 'node:fs';
import * as THREE from 'three';
import { createServer } from 'vite';
import { landAround, surfaceHeight } from '../src/core/edge-seam.js';
import { flatToXZArray, ringBounds } from '../src/core/geo.js';
import { onGrid } from '../src/core/height-field.js';
import { groundSink, terrainField } from '../src/core/terrain-mesh.js';
import { inflate } from '../src/core/unpack.js';
import { levelBodies } from '../src/core/water-mirror.js';
import { area as outline } from '../src/yards/far-cemeteries.js';
import { farParks, waterGeometry } from '../src/yards/far-parks.js';
import { area, middle, readLayer } from './lib/sense.mjs';

const vite = await createServer({ server: { middlewareMode: true, ws: false }, optimizeDeps: { noDiscovery: true }, logLevel: 'silent' }); // the features ask for import.meta.env
const { read } = await vite.ssrLoadModule('/src/core/land-beyond.js');
let failed = 0;
const check = (name, ok, detail) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name} (${detail})`); if (!ok) failed++; };

const packed = (name) => inflate(Uint8Array.from(readFileSync(`public/data/${name}`)).buffer);
const inner = terrainField(readLayer('terrain'), await packed('terrain.bin'), await packed('terrain-fine.bin')), ring = landAround(read(await packed('outskirts.bin')), inner, []);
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
// far_parks.py leaves out water where the ground is steep: not by the joint of the two grids, in the middle of a shore. Points in Delsjön and by the lake at (4922, -60).
const dry = [[4808, 2884], [4808, 3320], [4811, 2080], [4811, -130]].filter(([x, z]) => !waters.some(({ rings }) => outline(rings).has(x, z)));
check('The lakes keep their water where the city ends', !dry.length, at(dry) || 'all four points');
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

// Reeds and wet earth lie at the height of the ground as it is drawn: where water climbs a bank they would do so too.
const climbs = [];
for (const water of waters) if (water.kind === 'lake') {
  const p = (await waterGeometry(THREE, [water], ring, inner, surfaceAt, async () => {})).attributes.position.array, heights = p.filter((_, i) => i % 3 === 1).sort(), level = heights[heights.length >> 1];
  let off = 0;
  for (const y of heights) if (Math.abs(y - level) > 0.3) off++;
  if (off > 0.05 * heights.length) climbs.push(middle(water.rings[0]));
}
check('Their water does not climb the banks', !climbs.length, at(climbs) || 'none of them');

const mirrors = levelBodies(await waterGeometry(THREE, waters, ring, inner, surfaceAt, async () => {}), true).slice(1);
const blind = [[4300, 2500], [5899, 2787], [-4883, -2164], [-950, 4250]].filter(([x, z]) => !mirrors.some(({ box }) => x > box.min.x && x < box.max.x && z > box.min.z && z < box.max.z));
check('The large ones can mirror their banks', !blind.length, at(blind) || `${mirrors.length} waters can`);

const lakes = waters.map(({ rings }) => outline(rings)), wet = (x, z) => lakes.some(({ has }) => has(x, z));
const houses = [...readLayer('far-houses').buildings, ...readLayer('buildings').buildings].map((b) => middle(flatToXZArray(b.r[0]))).filter((p) => wet(...p));
check('No house stands in them', !houses.length, at(houses) || 'none');
const drowned = trees.filter(([x, z]) => wet(x, z));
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
