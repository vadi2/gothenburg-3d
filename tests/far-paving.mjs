// What is paved beyond the old edge (public/data/far-paving.json) and the paths to the doors there: without a browser, in a few seconds.
// Usage: node tests/far-paving.mjs
import { readdirSync, readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { createServer } from 'vite';

globalThis.location = { search: '' };
const vite = await createServer({ server: { middlewareMode: true, ws: false }, optimizeDeps: { noDiscovery: true }, logLevel: 'silent' });
const { pathTo, piecesOf } = await vite.ssrLoadModule('/src/features/far-paving.js');
const { pointInRing, ringBounds, triangulateRings } = await import('../src/core/geo.js');
const { Grid } = await import('../src/core/spatial.js');

let bad = 0;
const check = (ok, what) => { if (!ok) bad++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}`); };
const json = (file) => JSON.parse(readFileSync(file, 'utf8'));
const data = json('public/data/far-paving.json'), pieces = piecesOf(data), grid = new Grid(40);
for (const { rings } of pieces) { const { minx, minz, maxx, maxz } = ringBounds(rings[0]); grid.insert(rings, minx, minz, maxx, maxz); }
const on = (x, z) => grid.at(x, z).some(([ring, ...holes]) => pointInRing(x, z, ring) && !holes.some((h) => pointInRing(x, z, h)));

const odd = pieces.filter(({ kind, rings }) => (kind !== 0 && kind !== 1) || !rings.length || rings.some((r) => r.length < 6 || r.length % 2 || !r.every(Number.isFinite)));
check(!odd.length, `${pieces.length} pieces, each with a kind and closed outlines`);
const wide = pieces.filter(({ rings }) => { const b = ringBounds(rings[0]); return b.maxx - b.minx > 101 || b.maxz - b.minz > 101; });
check(!wide.length, `none is longer than the grid of 100 m that they are cut along (${wide.length})`);

const areaOf = (r) => { let a = 0; for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) a += r[j] * r[i + 1] - r[i] * r[j + 1]; return Math.abs(a) / 2; };
const drawn = (rings) => { const t = triangulateRings(rings.map((r) => Array.from(r, (v, i) => (i % 2 ? -v : v) * 10)), 0); let a = 0; for (let i = 0; i < t.length; i += 9) a += areaOf([t[i], t[i + 2], t[i + 3], t[i + 5], t[i + 6], t[i + 8]]); return a; };
const torn = pieces.filter(({ rings }) => { const right = areaOf(rings[0]) - rings.slice(1).reduce((n, h) => n + areaOf(h), 0); return !(Math.abs(drawn(rings) - right) < 1 + right * 0.01); });
const { x0, z0, cols, rows, cell } = JSON.parse(gunzipSync(readFileSync('public/data/outskirts.bin')).toString('latin1').split('\n', 1)[0]); // its head: the land of the game
const hanging = pieces.filter(({ rings }) => { const b = ringBounds(rings[0]); return b.minx < x0 - 0.01 || b.minz < z0 - 0.01 || b.maxx > x0 + (cols - 1) * cell + 0.01 || b.maxz > z0 + (rows - 1) * cell + 0.01; });
check(!hanging.length, `none reaches over the edge of the land (${hanging.length})`);
check(!torn.length, `each is drawn as large as it is, its holes left open${torn.map(({ rings }) => ` ${rings[0].slice(0, 2).map(Math.round)}`)}`);
check(new Set(data.paving.map(String)).size === data.paving.length, 'none is there twice');

const FAR = `${process.env.PIPELINE ?? 'pipeline'}/far-paving/`; // run-all.mjs starts a test in a copy without that folder
const lists = readdirSync(FAR).map((f) => json(FAR + f));
const all = new Set(data.paving.map((p) => JSON.stringify(p)));
check(lists.flat().length === data.paving.length && lists.flat().every((p) => all.has(JSON.stringify(p))), `far-paving.json has the pieces of all ${lists.length} places and no others: else pipeline/far_layers.py`);

const { buildings } = json('public/data/far-houses.json'), middle = (r) => { let x = 0, y = 0; for (let i = 0; i < r.length; i += 2) { x += r[i]; y += r[i + 1]; } return [x / r.length / 5, -y / r.length / 5]; };
const flat = (r) => r.map((v, i) => (i % 2 ? -v : v) / 10);
const under = buildings.filter((b) => { // 10 m2 or more of it
  if (b.r.length > 1) return false;
  const r = flat(b.r[0]), xs = r.filter((_, i) => i % 2 === 0), zs = r.filter((_, i) => i % 2);
  let n = 0;
  for (let x = Math.min(...xs) + 0.5; x < Math.max(...xs); x++) for (let z = Math.min(...zs) + 0.5; z < Math.max(...zs); z++) n += on(x, z) && pointInRing(x, z, r);
  return n >= 10;
});
check(!under.length, `no house stands on it${under.slice(0, 9).map((b) => ` ${middle(b.r[0]).map(Math.round)}`)}`);
// A garage with a gate has paving before it: 0.8 m before the wall that `way` looks through
let gates = 0, paved = 0;
for (const b of buildings) {
  if (b.way === undefined) continue;
  const r = flat(b.r[0]), a = b.way * Math.PI / 180, [nx, nz] = [Math.cos(a), -Math.sin(a)], [x, z] = middle(b.r[0]);
  if (!grid.near(x, z, 60).length) continue; // a place without paving yet
  let far = -Infinity;
  for (let i = 0; i < r.length; i += 2) far = Math.max(far, (r[i] - x) * nx + (r[i + 1] - z) * nz);
  gates++; paved += on(x + nx * (far + 0.8), z + nz * (far + 0.8));
}
check(gates > 1000 && paved > gates * 0.9, `${paved} of ${gates} garages have paving before the gate`);

// Beyond the height grid no path, drive or hedge goes through a pool: paving lies as high as its water there
const { onGrid } = await import('../src/core/height-field.js'), city = json('public/data/terrain.json');
const { farByPlace } = await vite.ssrLoadModule('/src/yards/far.js'), { gardenPool } = await vite.ssrLoadModule('/src/yards/pools.js');
const outer = (row) => (Array.isArray(row[0]?.[0]) ? row[0] : row[1]), ground = [], green = farByPlace('HEDGES').flat().map((line) => (Array.isArray(line[0]) ? line.flat() : line));
for (const list of ['YARDS', 'GRAVEL', 'PAVED', 'COURTS']) for (const row of farByPlace(list).flat()) if (Array.isArray(outer(row)?.[0])) ground.push(outer(row).flat());
const wet = json('public/data/water.json').water.filter(gardenPool).map((w) => flat(w.r[0])).filter((r) => !onGrid(city, r[0], r[1]));
const covered = wet.filter((r) => {
  const { minx, minz, maxx, maxz } = ringBounds(r), near = ground.filter((g) => { const b = ringBounds(g); return b.minx < maxx && b.maxx > minx && b.minz < maxz && b.maxz > minz; });
  for (let x = minx + 0.2; x < maxx; x += 0.4) for (let z = minz + 0.2; z < maxz; z += 0.4) if (pointInRing(x, z, r) && (on(x, z) || near.some((g) => pointInRing(x, z, g)))) return true;
  return green.some((h) => { // a point every 0.4 m
    for (let i = 2; i < h.length; i += 2) for (let n = Math.ceil(Math.hypot(h[i] - h[i - 2], h[i + 1] - h[i - 1]) / 0.4), k = 0; k <= n; k++) if (pointInRing(h[i - 2] + (h[i] - h[i - 2]) * k / n, h[i - 1] + (h[i + 1] - h[i - 1]) * k / n, r)) return true;
    return false;
  });
});
check(wet.length > 14 && ground.length > 5000 && green.length > 1000 && !covered.length, `none of ${wet.length} pools lies under one of ${ground.length} yards and paths, or a hedge${covered.map((r) => ` ${r.slice(0, 2).map(Math.round)}`)}`);

// The path to a door in the wall along x = 0, whose house lies west of it
const wall = (x) => x < 0, street = (x) => x > 6, width = (r) => Math.hypot(r[0] - r.at(-2), r[1] - r.at(-1));
const straight = pathTo(0, 0, street, wall);
check(straight?.length === 8 && Math.abs(width(straight) - 1.2) < 0.01 && Math.max(...straight.filter((_, i) => i % 2 === 0)) > 6, 'a path goes straight on to the street');
check(pathTo(0, 0, (x) => x > 30, wall) === null && pathTo(0, 0, (x) => x > 0.2, wall) === null, 'none where the street is far, or at the door');
check(pathTo(0, 0, street, (x) => x < 0 || (x > 2.5 && x < 3.5)) === null, 'none through a hedge');
const bent = pathTo(0, 0, (x, z) => z > 5, wall);
check(pathTo(0, 0, (x, z) => z > 5, (x) => x < 0 || (x > 0.7 && x < 1.3)) === null, 'none with a bend behind a hedge close to the door');
check(bent?.length === 12 && bent.every(Number.isFinite) && Math.max(...bent.filter((_, i) => i % 2)) > 5, 'one with a bend to a drive at the side');
await vite.close();
if (bad) process.exitCode = 1;
