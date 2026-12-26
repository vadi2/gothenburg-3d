// Tracks and main roads go on beyond the edge of the map from where the city's end, and the ground does not come through them: without a browser, in a few seconds.
// Usage: node tests/beyond-edge.mjs
import { readFileSync } from 'node:fs';
import * as THREE from 'three';
import { createServer } from 'vite';
import { foldApron, landAround, ringTriangles, shoreGround } from '../src/core/edge-seam.js';
import { Cutter, lowRings } from '../src/core/low-water.js';
import { flatToXZArray, pointInRing } from '../src/core/geo.js';
import { terrainField, terrainTiles } from '../src/core/terrain-mesh.js';
import { inflate } from '../src/core/unpack.js';
import { readLayer } from './lib/sense.mjs';

const vite = await createServer({ server: { middlewareMode: true, ws: false }, optimizeDeps: { noDiscovery: true }, logLevel: 'silent' }); // the features ask for import.meta.env
const { read, takenAt, cityEnds, groundDrawn, streetGeometries } = await vite.ssrLoadModule('/src/features/outskirts.js');
const { plantOnApproach } = await vite.ssrLoadModule('/src/features/trees/out-there.js');
const { narrow } = await vite.ssrLoadModule('/src/features/water.js');
const { sections, level, RAILS } = await vite.ssrLoadModule('/src/features/beyond-rails.js');

let bad = 0;
const check = (ok, what) => { if (!ok) bad++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}`); };
const file = (name) => readFileSync(new URL(`../public/data/${name}`, import.meta.url)), json = (name) => JSON.parse(file(name));
const packed = (name) => inflate(Uint8Array.from(file(name)).buffer);
const inner = terrainField(json('terrain.json'), await packed('terrain.bin'), await packed('terrain-fine.bin')), data = read(await packed('outskirts.bin')), low = lowRings(readLayer('water').water, readLayer('buildings').buildings), ring = landAround(data, inner, low);
const [west, south, east, north] = json('meta.json').extent_m, { segments } = readLayer('roads');
const out = (x, z) => Math.hypot(Math.max(west - x, x - east, 0), Math.max(-north - z, z + south, 0));
const { drawnAt: ground, inGrid } = groundDrawn(inner, ring); // as the game asks for it

// The land around meets the ground of the city along the whole edge of its height grid, and does not lie over the river.
{
  const x1 = inner.x0 + (inner.cols - 1) * inner.cell, z1 = inner.z0 + (inner.rows - 1) * inner.cell, step = 1e-6;
  let worst = 0;
  const meets = (x, z, dx, dz) => { worst = Math.max(worst, Math.abs(ground(x + dx * step, z + dz * step) - inner.heightAt(x, z))); };
  for (let x = inner.x0; x < x1; x += 2) { meets(x, inner.z0, 0, -1); meets(x, z1, 0, 1); }
  for (let z = inner.z0; z < z1; z += 2) { meets(inner.x0, z, -1, 0); meets(x1, z, 1, 0); }
  check(worst < 0.05, `at the edge of the city's height grid the ground goes on at the same height (${worst.toFixed(2)} m apart at most)`);
  // The city's ground as it is drawn along that edge, from corner to corner of its grid.
  const tiles = terrainTiles(inner, [0, 0, 0], [1, 1, 1], low), rimAt = new Map(), key = (x, z) => `${x},${z}`;
  for (const { position: p } of tiles) for (let i = 0; i < p.length; i += 3) if (inGrid(p[i], p[i + 2]) && !((p[i] - inner.x0) % inner.cell) && !((p[i + 2] - inner.z0) % inner.cell)) rimAt.set(key(p[i], p[i + 2]), p[i + 1]);
  const drawn = (x, z) => {
    const u = (x - inner.x0) / inner.cell, v = (z - inner.z0) / inner.cell, t = u % 1 || v % 1, on = (f) => rimAt.get(key(inner.x0 + f(u) * inner.cell, inner.z0 + f(v) * inner.cell));
    return t ? on(Math.floor) * (1 - t) + on(Math.ceil) * t : on(Math.floor);
  };
  const water = new Cutter(low), at = [], rows = ringTriangles(ring, inner, (x, z, y) => at.push([x, y, z]) - 1);
  let row = rows.next(), flooded = 0, area = 0, dry = 0, closed = 0, ajar = 0, sides = 0, bent = 0, bend = '';
  while (!row.done) row = rows.next();
  for (let i = 0; i < row.value.length; i += 3) {
    const [a, b, c] = [0, 1, 2].map((k) => at[row.value[i + k]]), up = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]), m2 = up / 2;
    if (water.wet((a[0] + b[0] + c[0]) / 3, (a[2] + b[2] + c[2]) / 3)) flooded += m2;
    area += m2;
    if (m2 > 1e-6) {
      // Between two corners on the edge the ground follows the city's too, and everywhere in the row beside it things stand on what is drawn.
      for (const [p, q] of [[a, b], [b, c], [c, a]]) if (inGrid(p[0], p[2]) && inGrid(q[0], q[2]) && (p[0] === q[0] || p[2] === q[2])) {
        for (let t = 0.125; t < 1; t += 0.125) {
          const [x, y, z] = p.map((v, k) => v + (q[k] - v) * t), d = Math.abs(drawn(x, z) - y);
          if (d >= 0) { ajar = Math.max(ajar, d); sides += Math.hypot(q[0] - p[0], q[2] - p[2]) / 7; } // else: at a shore, where a corner is missing
        }
      }
      const [x, y, z] = [0, 1, 2].map((k) => (a[k] + b[k] + c[k]) / 3), d = Math.abs(ground(x, z) - 0.1 - y);
      if (x > inner.x0 - ring.cell && x < x1 + ring.cell && z > inner.z0 - ring.cell && z < z1 + ring.cell && d > bent) { bent = d; bend = ` at ${x.toFixed(1)}, ${z.toFixed(1)}`; }
    }
    if (Math.abs(m2) > 1e-6) continue;
    // A piece of the wall under the joint: which way does it face?
    const nx = (b[1] - a[1]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[1] - a[1]), nz = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]), l = Math.hypot(nx, nz);
    if (l && inGrid(a[0] + nx / l, a[2] + nz / l)) closed += l / 2;
  }
  const rim = at.filter(([x, , z]) => inGrid(x, z)), off = rim.filter(([x, y, z]) => { const d = drawn(x, z) - y; return !(Math.abs(d) <= 0.01 || Math.abs(d - 6) <= 0.01); });
  check(rim.length > 1000 && !off.length, `every corner of that mesh on the edge lies on the city's ground as it is drawn or at the foot of the wall there (${off.length} of ${rim.length} do not)`);
  check(sides > 36000 && ajar < 0.1, `between them too (${ajar.toFixed(2)} m off at most, along ${(sides / 1000).toFixed(1)} km)`);
  check(at.flat().every(Number.isFinite) && bent < 0.25, `what stands in the first ${ring.cell} m beyond that edge stands on the ground as it is drawn (${bent.toFixed(2)} m off at most${bend})`);
  const beyond = (x, z) => x > ring.x0 && z > ring.z0 && x < ring.x0 + (ring.cols - 1) * ring.cell && z < ring.z0 + (ring.rows - 1) * ring.cell && !inGrid(x, z);
  for (const z of [inner.z0, z1]) for (let x = inner.x0 + 0.5; x < x1; x++) if (!water.wet(x, z)) dry += 1;
  for (const x of [inner.x0, x1]) for (let z = inner.z0 + 0.5; z < z1; z++) if (!water.wet(x, z)) dry += 1;
  check(Math.abs(closed / 6 / dry - 1) < 0.01, `and a wall of 6 m closes the joint, seen from the city (${(closed / 6 / dry * 100).toFixed(1)} % of it, but for the water)`);
  const all = (ring.cols - 1) * (ring.rows - 1) * ring.cell ** 2 - (x1 - inner.x0) * (z1 - inner.z0);
  let river = 0; // m2 of it out there, by points 8 m apart
  for (let z = ring.z0 + 4; z < ring.z0 + (ring.rows - 1) * ring.cell; z += 8) for (let x = ring.x0 + 4; x < ring.x0 + (ring.cols - 1) * ring.cell; x += 8) if (beyond(x, z) && water.wet(x, z)) river += 64;
  let uneven = 0, where = ''; // between the banks, which are built before that ground is there, and the ground behind them
  const bank = shoreGround(inner.heightAt, inner);
  for (const rings of low) for (const r of rings) for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) {
    const n = Math.ceil(Math.hypot(r[i] - r[j], r[i + 1] - r[j + 1]) / 4);
    for (let k = 0; k < n; k++) {
      const x = r[j] + (r[i] - r[j]) * k / n, z = r[j + 1] + (r[i + 1] - r[j + 1]) * k / n, d = beyond(x, z) ? Math.abs(ground(x, z) - bank(x, z)) : 0;
      if (d > uneven) { uneven = d; where = ` at ${x.toFixed(1)}, ${z.toFixed(1)}`; }
    }
  }
  check(uneven < 0.3, `the banks reach up to that ground all along the rivers (${uneven.toFixed(2)} m apart at most${where})`);
  // The rim of the city's own ground is folded down into the joint, and nothing else of it: at the shores there were pits, down to the sky.
  let pits = 0, pit = '', flat = 0;
  const skirt = new Set();
  for (const { position: p, index } of tiles) {
    foldApron(p, inner);
    for (let i = 0; i < p.length; i += 3) if (!inGrid(p[i], p[i + 2])) flat++; else if (p[i + 1] < inner.heightAt(p[i], p[i + 2]) - 5) skirt.add(`${Math.round(p[i])},${Math.round(p[i + 2])}`);
    for (let i = 0; i < index.length; i += 3) {
      const [a, b, c] = [0, 1, 2].map((k) => index[i + k] * 3), x = (p[a] + p[b] + p[c]) / 3, z = (p[a + 2] + p[b + 2] + p[c + 2]) / 3;
      if (x < inner.x0 + 0.03 || x > x1 - 0.03 || z < inner.z0 + 0.03 || z > z1 - 0.03) continue; // the skirt begins 2 cm inside
      if ([a, b, c].some((k) => p[k + 1] < inner.heightAt(p[k], p[k + 2]) - 3)) { pits++; pit = ` at ${x.toFixed(1)}, ${z.toFixed(1)}`; }
    }
  }
  let hems = 0, open = 0;
  const hem = (x, z) => { hems++; if (!skirt.has(`${x},${z}`) && !water.wet(x, z)) open++; };
  for (let x = inner.x0; x <= x1; x += inner.cell) { hem(x, inner.z0); hem(x, z1); }
  for (let z = inner.z0; z <= z1; z += inner.cell) { hem(inner.x0, z); hem(x1, z); }
  check(!flat && open < hems * 0.01, `the rim is folded down all round (${flat} corners still lie outside, and ${open} of ${hems} places on the edge have no skirt)`);
  check(!pits, `no pit in the ground of the city along its edge (${pits} triangles${pit})`);
  check(river > 1e6 && flooded < 200, `the ground is cut open for the river beyond the city's grid (${Math.round(flooded)} m2 of ${Math.round(river / 1e4)} ha under it)`);
  check(Math.abs(area + river - all) < all * 0.001, `and for nothing else (${((area + river) / all * 100).toFixed(2)} % of the land around is ground or river)`);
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
  const N = 900, lumps = new THREE.InstancedMesh(new THREE.BufferGeometry(), undefined, N), at = (i) => [(i % 30) * 20 + 10, Math.floor(i / 30) * 20 + 10], planted = [], tiles = [];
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
