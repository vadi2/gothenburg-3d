// Tracks and main roads go on beyond the edge of the map from where the city's end, and the ground does not come through them: without a browser, in a few seconds.
// Usage: node tests/beyond-edge.mjs
import { readFileSync } from 'node:fs';
import * as THREE from 'three';
import { createServer } from 'vite';
import { flatToXZArray, pointInRing } from '../src/core/geo.js';
import { heightField } from '../src/core/height-field.js';
import { terrainField } from '../src/core/terrain-mesh.js';
import { inflate } from '../src/core/unpack.js';
import { readLayer } from './lib/sense.mjs';

const vite = await createServer({ server: { middlewareMode: true, ws: false }, optimizeDeps: { noDiscovery: true }, logLevel: 'silent' }); // the features ask for import.meta.env
const { read, takenAt, cityEnds, groundDrawn, streetGeometries } = await vite.ssrLoadModule('/src/features/outskirts.js');
const { lakeWalls, lakeMesh } = await vite.ssrLoadModule('/src/features/outskirts/lakes.js');
const { plantOnApproach } = await vite.ssrLoadModule('/src/features/trees/out-there.js');
const { narrow } = await vite.ssrLoadModule('/src/features/water.js');
const { sections, level, RAILS } = await vite.ssrLoadModule('/src/features/beyond-rails.js');

let bad = 0;
const check = (ok, what) => { if (!ok) bad++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}`); };
const file = (name) => readFileSync(new URL(`../public/data/${name}`, import.meta.url)), json = (name) => JSON.parse(file(name));
const packed = (name) => inflate(Uint8Array.from(file(name)).buffer);
const inner = terrainField(json('terrain.json'), await packed('terrain.bin'), await packed('terrain-fine.bin')), data = read(await packed('outskirts.bin')), ring = heightField(data);
const [west, south, east, north] = json('meta.json').extent_m, { segments } = readLayer('roads');
const out = (x, z) => Math.hypot(Math.max(west - x, x - east, 0), Math.max(-north - z, z + south, 0));
const { drawnAt: ground } = groundDrawn(inner, ring); // as the game asks for it

// The lakes: the ground map has water in squares of 8 m, and on nearly all of it lies water with a real shore.
{
  const { lakes } = json('far-lakes.json'), walls = [], still = readLayer('water').water.filter((w) => w.r);
  const within = (x, z) => walls.find(({ ring, x0, x1, z0, z1 }) => x >= x0 && x <= x1 && z >= z0 && z <= z1 && pointInRing(x, z, ring));
  const wall = (ring, kind, data) => { const of = (k) => ring.filter((_, i) => i % 2 === k); walls.push({ ring, kind, data, x0: Math.min(...of(0)), x1: Math.max(...of(0)), z0: Math.min(...of(1)), z1: Math.max(...of(1)) }); };
  const rules = [], ctx = { THREE, addCollider: wall, addPassRule: (fn) => rules.push(fn), blockedAt: (x, z) => { const c = within(x, z); return c && !rules.some((fn) => fn(x, z, c)) ? c : null; }, water: { material: new THREE.MeshPhongMaterial() } };
  const inWater = lakeWalls(ctx, lakes), islands = lakes.flatMap((w) => w.r.slice(1)).map((r) => flatToXZArray(r));
  const middle = (r) => [0, 1].map((k) => r.filter((_, i) => i % 2 === k).reduce((a, b) => a + b) / (r.length / 2));
  const dry = islands.map(middle).filter(([x, z]) => islands.some((r) => pointInRing(x, z, r)));
  check(dry.length > 20 && dry.every(([x, z]) => !inWater(x, z) && within(x, z)), `${dry.length} islands in ${lakes.length} lakes are land`);
  for (const w of still) wall(flatToXZArray(w.r[0]), 'water', w);
  let squares = 0, wet = 0;
  data.ground.forEach((v, i) => {
    if ((v & 7) !== 4) return;
    const x = data.x0 + (i % data.width + 0.5) * data.pixel, z = data.z0 + (Math.floor(i / data.width) + 0.5) * data.pixel;
    if (!out(x, z)) return;
    squares++;
    if (within(x, z)) wet++;
  });
  check(wet > squares * 0.95, `real water lies on ${(wet / squares * 100).toFixed(1)} % of the ${squares} squares of water in the ground map`);
  const { geometry: g } = await lakeMesh(ctx, lakes, (x, z) => (x > inner.x0 && z > inner.z0 && x < inner.x0 + (inner.cols - 1) * inner.cell && z < inner.z0 + (inner.rows - 1) * inner.cell ? inner : ring), async () => {});
  const p = g.attributes.position;
  check(p.count > 3000 && p.count < 400000 && p.array.every(Number.isFinite), `they are ${p.count / 3} triangles`);
}

// The river is one kind of water all along, though the edges of the map cut it up: the piece north of the city was drawn as a canal, with stripes from house walls.
{
  const { water } = json('water.json'), pieceAt = (x, z) => water.find((w) => w.r && pointInRing(x, z, flatToXZArray(w.r[0])));
  const along = { 'Götaverken': [-1500, 300], 'Marieholm': [1640, -2500], 'Backa': [1660, -2900], 'Bäckebol': [1860, -3300], 'the harbour mouth': [-5000, 2300] }, small = { 'the small river': [1660, -1150] };
  const wrong = [...Object.entries(along).filter(([, at]) => { const w = pieceAt(...at); return !w || narrow(w); }), ...Object.entries(small).filter(([, at]) => { const w = pieceAt(...at); return !w || !narrow(w); })];
  const canals = water.filter((w) => w.r && w.c === 'canal');
  check(!wrong.length && canals.length > 3 && canals.every(narrow), `the river is wide water from the harbour mouth to the north, and the canals are not ${wrong.map(([name, at]) => `${name} ${at}`).join('; ')}`);
}

// The tracks: each of the city's that ends on the edge goes on, and no hump of the ground comes through a bed near the city.
const { tracks } = json('beyond-rails.json');
const bothEnds = ({ c, p }) => [[c, p[0], p[1]], [c, p.at(-2), p.at(-1)]], ends = tracks.flatMap(bothEnds);
const onEdge = segments.filter((s) => s.t === 'rail' && !s.tu && (s.c === 'tram' || s.c === 'standard_gauge')).flatMap(bothEnds)
  .filter(([, x, y]) => Math.min(x - west * 10, east * 10 - x, y - south * 10, north * 10 - y) < 10 && out(x / 10, -y / 10) < 1);
const cut = onEdge.filter(([c, x, y]) => !ends.some(([d, u, v]) => c === d && Math.hypot(x - u, y - v) <= 2));
check(onEdge.length > 10 && !cut.length, `each of the ${onEdge.length} tracks that reach the edge goes on where it ends there (if not: run pipeline/beyond_rails.py again)${cut.map(([, x, y]) => ` ${x / 10},${-y / 10}`)}`);
let through = 0, metres = 0, highest = 0;
for (const t of tracks) {
  const line = sections(t, out), wide = t.c === 'tram' ? 1.1 : 1.8;
  level(line, ground);
  for (let i = 1; i < line.length; i++) {
    const a = line[i - 1], b = line[i], l = b.d - a.d;
    if (a.deck || b.deck || out(a.x, a.z) > RAILS) continue;
    highest = Math.max(highest, a.y - ground(a.x, a.z));
    metres += l;
    for (const u of [-wide, 0, wide]) {
      const at = (q) => [q.x + q.nx * u, q.z + q.nz * u], [p, q] = [at(a), at(b)], [ya, yb] = [[a, p], [b, q]].map(([e, xz]) => Math.max(e.y, ground(...xz)) + 0.17); // as draw() sets the top of a bed
      for (let d = 0.5; d < l; d++) if (ground(p[0] + (q[0] - p[0]) * d / l, p[1] + (q[1] - p[1]) * d / l) > ya + (yb - ya) * d / l) through++;
    }
  }
}
check(metres > 30000 && through < 30 && highest < 2, `along ${Math.round(metres / 1000)} km of track near the city the ground comes through at ${through} places, and the bed lies at most ${highest.toFixed(1)} m above it`);
// A track that comes off a bridge at the edge goes down gently from the height of the bridge until it meets the ground, whichever way it was drawn and whether the ground rises
// or not (the last 60 m before that are evened out); one that ends at the ground follows the ground.
const bridge = (x) => (x < 1 ? 5.12 : undefined), rail = Array.from({ length: 201 }, (_, i) => ({ x: i * 4, z: 0, d: i * 4 }));
for (const [land, slope] of [['rising', (x) => Math.min(x / 40, 8)], ['flat', () => 0]]) for (const [name, line] of [['away from', rail.map((q) => ({ ...q }))], ['towards', rail.toReversed().map((q, i) => ({ ...q, d: i * 4 }))]]) {
  level(line, slope, bridge);
  const height = (x) => 5 - x * 0.015, free = (q) => slope(q.x) < height(q.x), low = line.filter((q) => free(q) && slope(q.x + 60) < height(q.x + 60) && Math.abs(q.y - height(q.x)) > 0.02), wrong = line.filter((q) => !!q.raised !== free(q));
  check(line.some((q) => q.raised) && !line.every((q) => q.raised) && !low.length && !wrong.length, `over ${land} ground a track drawn ${name} its bridge goes down gently from the deck to the ground (${low.length} points off it, ${wrong.length} on the wrong side)`);
}
const slope = (x) => x / 40, plain = rail.map(({ x, z, d }) => ({ x, z, d }));
level(plain, slope, () => 0.2);
check(plain.every((q) => !q.raised), 'a track that ends at the ground gets no viaduct');
// The simple trees near the player give way to those of the city, once, and only there; these are as close as in a wood by the map, stand clear of walls and are solid.
{
  const N = 900, lumps = new THREE.InstancedMesh(new THREE.BufferGeometry(), undefined, N), at = (i) => [(i % 30) * 20 + 10.1, Math.floor(i / 30) * 20 + 10.3], planted = [], tiles = [];
  for (let i = 0; i < N; i++) { const [x, z] = at(i); lumps.setMatrixAt(i, new THREE.Matrix4().makeScale(12, 10, 12).setPosition(x, 0, z)); }
  lumps.boundingSphere = new THREE.Sphere(new THREE.Vector3(300, 0, 300), 430);
  const t0 = performance.now(), taken = await takenAt(data, new Map([[0, { pitched: [[9000, 0, 12, 4, 0, 0, 0, 8], [3800, 0, 12, 4, 0, 0, 0, 8]], flat: [], tanks: [] }]]), out, async () => {}), spent = performance.now() - t0;
  check(taken(9000, 3) && !taken(9000, 40), 'a house that is too far out to be a wall is known as one');
  let onLine = 0, middles = 0; // of the mapped streets, wherever they are
  for (let s = 0, first = 0; s < data.streets; first += data.way.count[s++]) for (let i = 1; i < data.way.count[s]; i++) {
    const [x, z] = [[data.way.x, data.x0], [data.way.z, data.z0]].map(([v, from]) => from + (v[first + i - 1] + v[first + i]) / 2 * data.unit);
    middles++; if (taken(x, z)) onLine++;
  }
  check(middles > 10000 && onLine === middles, `no tree on any of the ${middles} pieces of street beyond the map (${onLine} known; indexed in ${Math.round(spent)} ms)`);
  const wall = (x, z) => x > 80 && x < 120, ctx = { THREE, quality: 'standard', stats: {}, camera: { position: new THREE.Vector3(0, 2, 0) }, postAt: () => null, blockedAt: (x, z) => (wall(x, z) ? { kind: 'outskirts' } : null), spare: (step) => { while (!step()); return true; } };
  const cell = { mesh: lumps, spruce: false, items: Array.from({ length: N }, (_, i) => [at(i)[0], at(i)[1], 12, 10]) };
  const frame = plantOnApproach(ctx, [cell], { step: () => 20, close: 9, free: (x, z) => z < 1000, groundAt: () => 0 });
  const left = () => Array.from({ length: N }, (_, i) => i).filter((i) => lumps.instanceMatrix.array[i * 16 + 5] > 0);
  frame();
  check(left().length === N, 'as long as the trees of the city are not there, the simple ones stay');
  ctx.plantTile = (list) => { tiles.push(list); planted.push(...list); };
  for (let i = 0; i < 3; i++) frame();
  const stay = left(), far = (i) => Math.hypot(...at(i)), first = planted.length;
  check(stay.length < N && stay.every((i) => far(i) > 150) && Array.from({ length: N }, (_, i) => i).every((i) => far(i) < 250 || stay.includes(i)), `simple trees give way near the player, and only there (${N - stay.length} of ${N})`);
  check(first > 2.5 * (N - stay.length) && first < 6 * (N - stay.length), `${first} trees stand in their place, as dense as by the map`);
  check(!planted.some((t) => wall(t.x + 2, t.z) || wall(t.x - 2, t.z)), 'none of them in a wall or right beside one');
  let tight = Infinity;
  for (const [i, a] of planted.entries()) for (const b of planted.slice(i + 1)) tight = Math.min(tight, Math.hypot(a.x - b.x, a.z - b.z));
  check(tight > 3, `two of them stand at least 3 m apart (${tight.toFixed(1)})`);
  const t = planted[0];
  check(ctx.postAt(t.x - 0.3, t.z, 0.35, 1, 0)?.kind === 'tree' && !ctx.postAt(t.x - 0.3, t.z, 0.35, -1, 0), 'one bumps into a trunk, and can ride away from it');
  ctx.camera.position.set(30, 2, 0); frame(); ctx.camera.position.set(0, 2, 0); for (let i = 0; i < 3; i++) frame();
  const spots = new Set(planted.map((p) => `${p.x} ${p.z}`));
  check(spots.size === planted.length, 'whoever comes back finds the same trees, not a second set');
  // Once trees.js has its pictures, those take the place of the lumps that are left, and give way to real trees like them.
  const gone = N - left().length, before = planted.length;
  let pictured = null;
  new THREE.Group().add(lumps);
  ctx.farTrees = (list) => { list.reverse(); pictured = list; const mesh = new THREE.InstancedMesh(new THREE.BufferGeometry(), undefined, list.length); list.forEach((t, i) => mesh.setMatrixAt(i, new THREE.Matrix4().setPosition(t.x, 0, t.z))); mesh.geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 6); return mesh; };
  for (let i = 0; i < 3; i++) frame();
  check(cell.mesh !== lumps && cell.mesh.parent && !lumps.parent && pictured.length === N - gone && !pictured.some((t) => Math.hypot(t.x, t.z) < 150), `pictures of trees take the place of the ${pictured.length} simple ones that are left, and of no others`);
  ctx.camera.position.set(590, 2, 590); for (let i = 0; i < 3; i++) frame();
  const { array } = cell.mesh.instanceMatrix, off = pictured.filter((t, i) => !array[i * 16 + 5]), fresh = planted.slice(before);
  check(off.length > 0 && off.every((t) => Math.hypot(t.x - 590, t.z - 590) < 250) && off.filter((t) => fresh.some((q) => Math.hypot(q.x - t.x, q.z - t.z) < 0.01 && q.sp === t.sp && q.s === t.s && q.tint === t.tint)).length > off.length * 0.9, `near the player ${off.length} of the pictures become real trees of the same kind and size at the same place`);
}
// The motorways and trunk roads go on from the city's at the same height. From the height grid of the city on, the finer relief there counts: where only its
// coarse part was asked, the motorway at Kungssten lay 2.3 m above the ground, and with it above the city's end of it.
const beside = { THREE, nearestRoad: () => null }, up = (x, z, to) => { to[0] = to[2] = 0; to[1] = 1; };
const streets = await streetGeometries(beside, data, cityEnds(segments, out), ground, up, out, () => {});
const points = streets.filter((g) => g.name === 'streets').flatMap(({ attributes: { position: { array, count } } }) => Array.from({ length: count }, (_, i) => array.slice(3 * i, 3 * i + 3)));
const roads = segments.filter((s) => s.t === 'road' && !s.tu && !s.br && !s.sc && (s.c === 'motorway' || s.c === 'trunk'))
  .flatMap(({ p, w }) => [[p[0], p[1], w], [p.at(-2), p.at(-1), w]]).map(([x, y, w]) => [x / 10, -y / 10, w / 20])
  .filter(([x, z]) => out(x, z) < 1 && Math.min(x - west, east - x, -south - z, z + north) < 1);
const wrong = roads.flatMap(([x, z, half]) => {
  // Its first cross-section: two points half a road to either side, a little way back under the city's asphalt.
  const near = points.filter((q) => Math.hypot(q[0] - x, q[2] - z) < half + 6), first = near.filter((q) => Math.abs(Math.hypot(q[0] - x, q[2] - z) - half) < 0.3);
  const over = near.map((q) => q[1] - ground(q[0], q[2])), low = Math.min(...over), high = Math.max(...over);
  const joined = first.some((a) => first.some((b) => Math.hypot((a[0] + b[0]) / 2 - x, (a[2] + b[2]) / 2 - z) < 1));
  return joined && low > 0 && high < 0.6 ? [] : [`${x},${z}: ${joined ? `${low.toFixed(1)} to ${high.toFixed(1)} m above the ground` : 'does not go on'}`];
});
check(roads.length > 3 && !wrong.length, `each of the ${roads.length} ends of motorways and trunk roads on the edge goes on at its height ${wrong.join('; ')}`);
await vite.close();
process.exit(bad ? 1 : 0);
