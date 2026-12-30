// Puts the trees of public/data/far-trees.txt that stand in a street as the game draws it, with round bends (src/core/far-streets.js), beside it, or leaves them out where there is no room.
// far_trees.py knows those streets only as they are in the data, up to 1.2 m from there. Usage: node pipeline/far_trees_aside.mjs   (from the top folder, after far_trees.py)
import { readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { gunzipSync } from 'node:zlib';
import { createServer } from 'vite';
import { STREETS } from '../src/core/beyond-edge.js';
import { distSqToSegment, pointInRing } from '../src/core/geo.js';
import { Grid } from '../src/core/spatial.js';
import { readLayer } from '../tests/lib/sense.mjs';

const FILE = 'public/data/far-trees.txt', FAR = 3, APART = 1, WALL = 1; // m: how far one is moved at most, what stays between two, and to a wall
globalThis.location ??= { search: '', href: 'http://localhost/' }; // what the modules of the game ask for as they load
const vite = await createServer({ server: { middlewareMode: true, ws: false }, optimizeDeps: { noDiscovery: true }, logLevel: 'silent' });
const [{ takenAt }, { read }, { far }] = await Promise.all(['/src/features/outskirts.js', '/src/core/land-beyond.js', '/src/yards/far.js'].map((m) => vite.ssrLoadModule(m)));
const json = (name) => JSON.parse(readFileSync(`public/data/${name}`)), raw = gunzipSync(readFileSync('public/data/outskirts.bin'));
const street = await takenAt(read(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length)), new Map(), () => 0, async () => {});
await vite.close();
const real = [...STREETS, [-4180, 2785, -3970, 3034]], felled = new Set(far('FELLED').map(String)); // there the game draws other streets (REAL_STREETS in outskirts.js), and those trees not at all
const walls = new Grid(20), trees = new Grid(20);
for (const { r: [ring] } of [...readLayer('buildings').buildings, ...json('far-houses.json').buildings]) {
  const points = ring.map((v, i) => (i % 2 ? -v : v) / 10), xs = points.filter((_, i) => !(i % 2)), zs = points.filter((_, i) => i % 2);
  walls.insert(points, Math.min(...xs) - WALL, Math.min(...zs) - WALL, Math.max(...xs) + WALL, Math.max(...zs) + WALL);
}
const built = (x, z) => walls.at(x, z).some((p) => pointInRing(x, z, p) || p.some((_, i) => i % 2 === 0 && distSqToSegment(x, z, p[i], p[i + 1], p[(i + 2) % p.length], p[(i + 3) % p.length]) < WALL ** 2));
const lines = readFileSync(FILE, 'utf8').trimEnd().split('\n'), list = lines.map((l) => l.split(' ').map(Number));
for (const t of list) trees.insert(t, t[0] / 2, t[1] / 2, t[0] / 2, t[1] / 2);
const steps = []; // half metres, the nearest first
for (let i = -FAR * 2; i <= FAR * 2; i++) for (let j = -FAR * 2; j <= FAR * 2; j++) if (Math.hypot(i, j) <= FAR * 2) steps.push([i, j]);
steps.sort((a, b) => Math.hypot(...a) - Math.hypot(...b));
let moved = 0, gone = 0;
const kept = list.flatMap((t, n) => {
  const [x, z] = [t[0] / 2, t[1] / 2];
  if (!street(x, z) || felled.has(`${x},${z}`) || real.some(([x0, z0, x1, z1]) => x >= x0 && x <= x1 && z >= z0 && z <= z1)) return [lines[n]];
  const step = steps.find(([i, j]) => { const u = x + i / 2, v = z + j / 2; return !street(u, v) && !built(u, v) && trees.near(u, v, APART).every((o) => o === t || Math.hypot(o[0] / 2 - u, o[1] / 2 - v) >= APART); });
  if (!step) { gone++; return []; }
  moved++;
  return [[t[0] + step[0], t[1] + step[1], ...t.slice(2)].join(' ')];
});
writeFileSync(FILE, `${kept.join('\n')}\n`);
execFileSync('python3', ['-I', 'pipeline/far_layers.py'], { stdio: 'inherit' });
console.log(`${moved} trees put beside a street, ${gone} left out`);
