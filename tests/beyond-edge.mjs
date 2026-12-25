// Roads and tracks go on beyond the edge of the map without a gap or a step: without a browser, in a few seconds.
// Usage: node tests/beyond-edge.mjs
import { readFileSync } from 'node:fs';
import * as THREE from 'three';
import { createServer } from 'vite';
import { flatToXZArray } from '../src/core/geo.js';
import { heightField } from '../src/core/height-field.js';
import { terrainField } from '../src/core/terrain-mesh.js';
import { inflate } from '../src/core/unpack.js';
import { readLayer } from './lib/sense.mjs';

const vite = await createServer({ server: { middlewareMode: true, ws: false }, optimizeDeps: { noDiscovery: true }, logLevel: 'silent' }); // the features ask for import.meta.env
const { read, cityEnds, drawnHeight, streetGeometries } = await vite.ssrLoadModule('/src/features/outskirts.js');
const { sections, level, RAILS } = await vite.ssrLoadModule('/src/features/beyond-rails.js');

let bad = 0;
const check = (ok, what) => { if (!ok) bad++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}`); };
const file = (name) => readFileSync(new URL(`../public/data/${name}`, import.meta.url)), json = (name) => JSON.parse(file(name));
const packed = (name) => inflate(Uint8Array.from(file(name)).buffer);
const inner = terrainField(json('terrain.json'), await packed('terrain.bin'), await packed('terrain-fine.bin')), data = read(await packed('outskirts.bin')), ring = heightField(data);
const [west, south, east, north] = json('meta.json').extent_m, { segments } = readLayer('roads');
const out = (x, z) => Math.hypot(Math.max(west - x, x - east, 0), Math.max(-north - z, z + south, 0));
const inGrid = (x, z) => x >= inner.x0 && z >= inner.z0 && x <= inner.x0 + (inner.cols - 1) * inner.cell && z <= inner.z0 + (inner.rows - 1) * inner.cell;
const ground = (x, z) => (inGrid(x, z) ? inner.heightAt(x, z) : drawnHeight(ring, x, z));

// The tracks: each of the city's that ends on the edge goes on, and no hump of the ground comes through a bed near the city.
const { tracks } = json('beyond-rails.json');
const ends = tracks.flatMap(({ c, p }) => [[c, p[0], p[1]], [c, p.at(-2), p.at(-1)]]);
const onEdge = segments.filter((s) => s.t === 'rail' && !s.tu && (s.c === 'tram' || s.c === 'standard_gauge')).flatMap(({ c, p }) => [[c, p[0], p[1]], [c, p.at(-2), p.at(-1)]])
  .filter(([, x, y]) => Math.min(x - west * 10, east * 10 - x, y - south * 10, north * 10 - y) < 10 && out(x / 10, -y / 10) < 1);
const cut = onEdge.filter(([c, x, y]) => !ends.some(([d, u, v]) => c === d && Math.hypot(x - u, y - v) <= 2));
check(onEdge.length > 10 && !cut.length, `each of the ${onEdge.length} tracks that reach the edge goes on where it ends there${cut.map(([, x, y]) => ` ${x / 10},${-y / 10}`)}`);
let through = 0, looked = 0;
for (const t of tracks) {
  const line = sections(t, out);
  level(line, ground);
  for (let i = 1; i < line.length; i++) {
    const [a, b] = [line[i - 1], line[i]];
    if (a.deck || b.deck || out(a.x, a.z) > RAILS) continue;
    looked++;
    const top = (Math.max(a.y, ground(a.x, a.z)) + Math.max(b.y, ground(b.x, b.z))) / 2;
    if (ground((a.x + b.x) / 2, (a.z + b.z) / 2) > top + 0.19) through++;
  }
}
check(looked > 1000 && through < looked * 0.005, `the ground comes through the tracks at ${through} of ${looked} places`);

// The motorways and trunk roads go on from the city's at the same height. From the height grid of the city on, the finer relief there counts: where only its
// coarse part was asked, the motorway at Kungssten lay 2.3 m above the ground, and with it above the city's end of it.
const beside = { THREE, nearestRoad: () => null }, up = (x, z, to) => { to[0] = to[2] = 0; to[1] = 1; };
const streets = await streetGeometries(beside, data, cityEnds(segments, out), ground, up, out, () => {});
const points = streets.filter((g) => g.name === 'streets').flatMap((g) => Array.from({ length: g.attributes.position.count }, (_, i) => [g.attributes.position.getX(i), g.attributes.position.getY(i), g.attributes.position.getZ(i)]));
const roads = segments.filter((s) => s.t === 'road' && !s.tu && !s.br && !s.sc && (s.c === 'motorway' || s.c === 'trunk'))
  .flatMap(({ p, w }) => [[p[0], p[1], w], [p.at(-2), p.at(-1), w]]).map(([x, y, w]) => [x / 10, -y / 10, w / 20])
  .filter(([x, z]) => out(x, z) < 1 && Math.min(x - west, east - x, -south - z, z + north) < 1);
const wrong = roads.flatMap(([x, z, half]) => {
  const near = points.filter((q) => Math.hypot(q[0] - x, q[2] - z) < half + 6), off = Math.max(...near.map((q) => q[1] - ground(q[0], q[2])));
  return near.length > 1 && off < 0.6 ? [] : [`${x},${z}: ${near.length ? `${off.toFixed(1)} m above the ground` : 'ends'}`];
});
check(roads.length > 3 && !wrong.length, `each of the ${roads.length} ends of motorways and trunk roads on the edge goes on at its height ${wrong.join('; ')}`);
await vite.close();
process.exit(bad ? 1 : 0);
