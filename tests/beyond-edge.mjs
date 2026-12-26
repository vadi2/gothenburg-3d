// Tracks and main roads go on beyond the edge of the map from where the city's end, and the ground does not come through them: without a browser, in a few seconds.
// Usage: node tests/beyond-edge.mjs
import { readFileSync } from 'node:fs';
import * as THREE from 'three';
import { createServer } from 'vite';
import { inReal, STREETS } from '../src/core/beyond-edge.js';
import { distSqToSegment, flatToXZArray, pointInRing } from '../src/core/geo.js';
import { roadWidth } from '../src/core/road-width.js';
import { Grid } from '../src/core/spatial.js';
import { heightField, onGrid } from '../src/core/height-field.js';
import { Cutter, lowRings } from '../src/core/low-water.js';
import { terrainField } from '../src/core/terrain-mesh.js';
import { inflate } from '../src/core/unpack.js';
import { readLayer } from './lib/sense.mjs';

const vite = await createServer({ server: { middlewareMode: true, ws: false }, optimizeDeps: { noDiscovery: true }, logLevel: 'silent' }); // the features ask for import.meta.env
const { read, takenAt, cityEnds, groundDrawn, streetGeometries, ringGeometry, waterBeyond } = await vite.ssrLoadModule('/src/features/outskirts.js');
const { plantOnApproach } = await vite.ssrLoadModule('/src/features/trees/out-there.js');
const { gapsBetween, readTrees } = await vite.ssrLoadModule('/src/features/trees/singles.js');
const { narrow } = await vite.ssrLoadModule('/src/features/water.js');
const { lower } = await vite.ssrLoadModule('/src/features/terrain-drape.js');
const { sections, level, RAILS } = await vite.ssrLoadModule('/src/features/beyond-rails.js');

let bad = 0;
const check = (ok, what) => { if (!ok) bad++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}`); };
const file = (name) => readFileSync(new URL(`../public/data/${name}`, import.meta.url)), json = (name) => JSON.parse(file(name));
const packed = (name) => inflate(Uint8Array.from(file(name)).buffer);
const inner = terrainField(json('terrain.json'), await packed('terrain.bin'), await packed('terrain-fine.bin')), data = read(await packed('outskirts.bin')), ring = heightField(data);
const [west, south, east, north] = json('meta.json').extent_m, { segments } = readLayer('roads');
const out = (x, z) => Math.hypot(Math.max(west - x, x - east, 0), Math.max(-north - z, z + south, 0));
const { drawnAt: ground } = groundDrawn(inner, ring); // as the game asks for it

// The river is one kind of water all along, though the edges of the map cut it up: the piece north of the city was drawn as a canal, with stripes from house walls.
{
  const { water } = json('water.json'), pieceAt = (x, z) => water.find((w) => w.r && pointInRing(x, z, flatToXZArray(w.r[0])));
  const along = { 'Götaverken': [-1500, 300], 'Marieholm': [1640, -2500], 'Backa': [1660, -2900], 'Bäckebol': [1860, -3300], 'the harbour mouth': [-5000, 2300] }, small = { 'the small river': [1660, -1150] };
  const wrong = [...Object.entries(along).filter(([, at]) => { const w = pieceAt(...at); return !w || narrow(w); }), ...Object.entries(small).filter(([, at]) => { const w = pieceAt(...at); return !w || !narrow(w); })];
  const canals = water.filter((w) => w.r && w.c === 'canal');
  check(!wrong.length && canals.length > 3 && canals.every(narrow), `the river is wide water from the harbour mouth to the north, and the canals are not ${wrong.map(([name, at]) => `${name} ${at}`).join('; ')}`);
}

// The ground beyond the height grid of the city is cut open for the river: it lay over the water, which is lower. And no gap at the shore: a bank goes down from it.
{
  const water = lowRings(json('water.json').water, readLayer('buildings').buildings), far = waterBeyond({ ...inner, water }), cut = new Cutter(far), g = ringGeometry(THREE, ring, inner, far);
  const p = g.attributes.position.array, i = g.index.array, spots = [];
  for (let z = -5100; z < 7000; z += 37) for (let x = -6500; x < 6300; x += 37) if (!onGrid(inner, x, z) && cut.wet(x, z) && [[9, 0], [-9, 0], [0, 9], [0, -9]].every(([a, b]) => cut.wet(x + a, z + b))) spots.push([x, z]);
  const at = new Map();
  for (const s of spots) { const k = `${Math.floor(s[0] / 48)},${Math.floor(s[1] / 48)}`; if (!at.has(k)) at.set(k, []); at.get(k).push(s); }
  // Dry places right beside the water, which the cutting must leave.
  const beside = [], dry = new Set();
  for (const [x, z] of spots) for (const [a, b] of [[60.3, 0], [-60.3, 0], [0, 60.3], [0, -60.3]]) if (!onGrid(inner, x + a, z + b) && !cut.wet(x + a, z + b)) beside.push([x + a, z + b]);
  for (const s of beside) { const k = `${Math.floor(s[0] / 48)},${Math.floor(s[1] / 48)}`; if (!at.has(k)) at.set(k, []); at.get(k).push(s); }
  const covered = new Set();
  let banks = 0, folded = 0, joint = 0;
  for (let t = 0; t < i.length; t += 3) {
    const [a, b, c] = [i[t] * 3, i[t + 1] * 3, i[t + 2] * 3], up = (p[b + 2] - p[a + 2]) * (p[c] - p[a]) - (p[b] - p[a]) * (p[c + 2] - p[a + 2]); // twice the area, seen from above
    if (up < -0.01) folded++;
    else if (up < 0.01) joint++; // upright: the edge between this ground and the city's
    else if (Math.min(p[a + 1], p[b + 1], p[c + 1]) < -1.2) banks++;
    const xs = [p[a], p[b], p[c]], zs = [p[a + 2], p[b + 2], p[c + 2]];
    for (let u = Math.floor(Math.min(...xs) / 48); u <= Math.max(...xs) / 48; u++) for (let v = Math.floor(Math.min(...zs) / 48); v <= Math.max(...zs) / 48; v++) for (const s of at.get(`${u},${v}`) ?? []) {
      if (pointInRing(...s, [xs[0], zs[0], xs[1], zs[1], xs[2], zs[2]])) (beside.includes(s) ? dry : covered).add(`${s}`);
    }
  }
  check(spots.length > 700 && !covered.size, `beyond the height grid the ground is open over the river: ${covered.size} of ${spots.length} places covered ${[...covered].slice(0, 5).join(' ')}`);
  check(beside.length > 100 && beside.every((s) => dry.has(`${s}`)), `and there is ground right beside it, at ${dry.size} of ${new Set(beside.map(String)).size} places ${beside.filter((s) => !dry.has(`${s}`)).slice(0, 5).join(' ')}`);
  // The water itself: level out there and on the wide river, on the height it has in the harbour.
  const places = far.flatMap(([r]) => Array.from({ length: r.length / 2 }, (_, k) => [r[2 * k], 0, r[2 * k + 1]])), heights = (still) => {
    const some = places.filter(([x, , z]) => !still || !onGrid(inner, x, z)), position = some.flat();
    lower({ position, color: some.flatMap(() => [still, 0, 1]) }, inner);
    return position.filter((_, k) => k % 3 === 1);
  };
  check(places.length > 400 && [...heights(0), ...heights(0.6)].every((y) => Math.abs(y + 1.55) < 1e-6), `the river is level at the ${places.length} corners of its outline`);
  check(banks > 500 && !folded, `banks go down from it into the water: ${banks} triangles, ${folded} that face down`);
  check(joint > 2000, `and the joint with the ground of the city is closed all round: ${joint} triangles`);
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
  const N = 900, lumps = new THREE.InstancedMesh(new THREE.BufferGeometry(), undefined, N), at = (i) => [(i % 30) * 20 + 10, Math.floor(i / 30) * 20 + 10], planted = [], tiles = [];
  for (let i = 0; i < N; i++) { const [x, z] = at(i); lumps.setMatrixAt(i, new THREE.Matrix4().makeScale(12, 10, 12).setPosition(x, 0, z)); }
  lumps.boundingSphere = new THREE.Sphere(new THREE.Vector3(300, 0, 300), 430);
  const t0 = performance.now(), taken = await takenAt(data, new Map([[0, { pitched: [[9000, 0, 12, 4, 0, 0, 0, 8], [3800, 0, 12, 4, 0, 0, 0, 8]], flat: [], tanks: [] }]]), out, async () => {}), spent = performance.now() - t0;
  check(taken(9000, 3) && taken(9006.5, 0) && !taken(9000, 6) && !taken(9000, 40), 'a house that is too far out to be a wall is known as one, in its own shape');
  const turned = await takenAt({ ...data, streets: 0 }, new Map([[0, { pitched: [[9000, 0, 60, 4, 0, 0, Math.PI / 6, 10]], flat: [], tanks: [] }]]), out, async () => {});
  check(turned(9000 + 28 * Math.cos(Math.PI / 6), -28 * Math.sin(Math.PI / 6)) && !turned(9000 + 28 * Math.cos(Math.PI / 6), 28 * Math.sin(Math.PI / 6)), 'and turned as it is drawn');
  let onLine = 0, middles = 0; // of the mapped streets, wherever they are
  for (let s = 0, first = 0; s < data.streets; first += data.way.count[s++]) for (let i = 1; i < data.way.count[s]; i++) {
    const [x, z] = [[data.way.x, data.x0], [data.way.z, data.z0]].map(([v, from]) => from + (v[first + i - 1] + v[first + i]) / 2 * data.unit);
    middles++; if (taken(x, z)) onLine++;
  }
  check(middles > 10000 && onLine === middles, `no tree on any of the ${middles} pieces of street beyond the map (${onLine} known; indexed in ${Math.round(spent)} ms)`);
  const wall = (x, z) => x > 80 && x < 120, ctx = { THREE, quality: 'standard', stats: {}, camera: { position: new THREE.Vector3(0, 2, 0) }, postAt: () => null, blockedAt: (x, z) => (wall(x, z) ? { kind: 'outskirts' } : null), spare: (step) => { while (!step()); return true; } };
  const frame = plantOnApproach(ctx, [{ mesh: lumps, spruce: false }], { step: () => 20, close: 9, free: (x, z) => z < 1000, groundAt: () => 0 });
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
}
// The trees outside the woods out there (pipeline/far_trees.py): surveyed, or seen from space.
{
  const list = readTrees(await packed('far-trees.bin')), within = (x0, z0, x1, z1) => list.filter((t) => t.x > x0 && t.x < x1 && t.z > z0 && t.z < z1);
  check(list.length > 60000 && list.every((t) => out(t.x, t.z) > 0 && !inReal(t.x, t.z)), `${list.length} single trees beyond the map, none where the city's own data has them`);
  check(list.every((t) => t.high < 45) && list.some((t) => t.needle && t.surveyed) && list.some((t) => !t.surveyed), 'heights as of trees, conifers among them, and crowns seen from space');
  check(within(-4390, 5590, -4310, 5650).length >= 40, `the square by the ball court south-west of Grimmered has its trees (${within(-4390, 5590, -4310, 5650).length})`);
  const wood = list.filter((t) => { const c = Math.floor((t.x - data.x0) / data.pixel), r = Math.floor((t.z - data.z0) / data.pixel); return (data.ground[r * data.width + c] & 7) === 1; });
  check(wood.length < list.length * 0.001, `none in a wood, which is filled up anyway (${wood.length})`); // rounding to half a metre
  const streets = await takenAt(data, new Map(), out, async () => {}), shut = list.filter((t) => streets(t.x, t.z) && ![...STREETS, [-4180, 2785, -3970, 3034]].some(([x0, z0, x1, z1]) => t.x >= x0 && t.x <= x1 && t.z >= z0 && t.z <= z1));
  // Between the real streets (see REAL_STREETS in outskirts.js) those are not drawn.
  check(!shut.length, `none in a street, path or hedge as they are drawn there${shut.slice(0, 5).map((t) => ` ${t.x},${t.z}`)} (if some: run pipeline/far_trees.py again)`);
  const ROOM = 10; // for houses and streets added since that script last ran: the game leaves out a tree that stands in one
  const real = new Grid(20), ways = segments.filter((s) => s.t === 'road' && !s.tu);
  for (const s of ways) for (let i = 2, r = roadWidth(s) / 2 + 0.25, { p } = s; i < p.length; i += 2) {
    const [a, b, c, d] = [p[i - 2] / 10, -p[i - 1] / 10, p[i] / 10, -p[i + 1] / 10];
    if (out(a, b) || out(c, d)) real.insert([a, b, c, d, r], Math.min(a, c) - r, Math.min(b, d) - r, Math.max(a, c) + r, Math.max(b, d) + r);
  }
  const run = list.filter((t) => real.at(t.x, t.z).some(([a, b, c, d, r]) => distSqToSegment(t.x, t.z, a, b, c, d) < r * r));
  check(real.at(-4403, -2644.5).length && run.length <= ROOM, `nor, but for ${run.length}, in one of the real streets out there${run.slice(0, 5).map((t) => ` ${t.x},${t.z}`)}`);
  let told = '';
  try { readTrees(new TextEncoder().encode('<!DOCTYPE html><title>Not here</title>').buffer); } catch (e) { told = e.message; }
  check(told, 'a server that answers with its start page is found out');
  const houses = [...readLayer('buildings').buildings, ...json('far-houses.json').buildings].map((b) => b.r[0].map((v, i) => (i % 2 ? -v : v) / 10)).filter((r) => out(r[0], r[1]) > 0), at = new Map();
  for (const t of list) { const k = `${Math.floor(t.x / 50)} ${Math.floor(t.z / 50)}`; if (!at.has(k)) at.set(k, []); at.get(k).push(t); }
  const inside = houses.reduce((n, r) => {
    const xs = r.filter((_, i) => !(i % 2)), zs = r.filter((_, i) => i % 2);
    for (let i = Math.floor(Math.min(...xs) / 50); i <= Math.max(...xs) / 50; i++) for (let j = Math.floor(Math.min(...zs) / 50); j <= Math.max(...zs) / 50; j++) n += (at.get(`${i} ${j}`) ?? []).filter((t) => pointInRing(t.x, t.z, r)).length;
    return n;
  }, 0);
  check(houses.length > 5000 && inside <= ROOM, `hardly any in one of ${houses.length} houses (${inside}; if more: run pipeline/far_trees.py again)`);
  const row = Array.from({ length: 4 }, (_, i) => ({ x: i * 10, z: 0, surveyed: true })), gap = gapsBetween([...row, { x: 200, z: 0, surveyed: false }]);
  check(!gap(15, 20) && gap(15, 60) && !gap(203, 0) && gap(210, 0), 'small trees are made up only where the ground is not surveyed, and clear of the crowns that are known');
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
