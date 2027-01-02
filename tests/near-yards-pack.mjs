// The yards beyond the map (src/features/far-yards.js) come from files that are made when the site is published, by the square of 400 m: unpacked they are the same yards as those the browser builds itself, one whose file
// never comes is built alone and is the same too, and what other features ask for is there without them. On made-up hills, without a browser; how they come and go while one rides is in near-yards.mjs. Usage: node tests/near-yards-pack.mjs
// run-all: 90 s, 2 GB
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import * as THREE from 'three';
import { createServer } from 'vite';
import { decode, encode } from '../src/core/pieces.js';
import { readLayer } from './lib/sense.mjs';

const check = (what, ok, more = '') => { if (!ok) process.exitCode = 1; console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}${more && `: ${more}`}`); };
globalThis.window = globalThis; // src/core/loading.js
globalThis.location = { search: '' };
const vite = await createServer({ server: { middlewareMode: true, ws: false }, optimizeDeps: { noDiscovery: true }, logLevel: 'silent' });
const { default: feature } = await vite.ssrLoadModule('/src/features/far-yards.js'), { fetchPieces, nextArrived } = await vite.ssrLoadModule('/src/core/near-pieces.js');

const { cols, rows, cell, x0, z0 } = JSON.parse(readFileSync('public/data/terrain.json', 'utf8'));
const drawnAt = (x, z) => 40 + 30 * Math.sin(x / 310) * Math.cos(z / 270) + Math.sin(x / 17 + z / 23);
/** Runs the feature as the game does. */
async function yards() {
  const jobs = [], told = [], ctx = {
    THREE, told, outskirtsBuilding: true, terrain: { cols, rows, cell, x0, z0, drawnAt }, heightAt: drawnAt, stats: {}, timings: {}, posts: [], quality: 'standard',
    materials: { cover: (m) => m, use: () => ({ uniforms: {}, glsl: '' }) }, load: async (layer) => readLayer(layer),
    addPassRule() {}, addCollider: (ring, kind) => told.push(`${kind} ${[...ring].map((v) => v.toFixed(3))}`), later: (name, job) => jobs.push(job),
  };
  feature.init(ctx);
  ctx.outskirtsBuilding = false;
  for (const job of jobs) await job({ add: (group) => { ctx.made = group.children; }, until: async (there) => { if (!there()) throw new Error('waits for ever'); } });
  return ctx;
}
const said = ({ told, posts, farContainers }) => JSON.stringify([told, posts, farContainers]);

// ---------- Built here, and kept as scripts/bake.mjs does it.
const kept = [], files = new Map();
globalThis.__keepHouse = (one) => kept.push(one);
const built = await yards();
delete globalThis.__keepHouse;
const about = kept.map(({ file, about: a }, i) => { if (file) files.set(`far-yards/${i}`, file); return { ...decode(gunzipSync(a)), file: file && `far-yards/${i}` }; });
const bytes = built.made.reduce((sum, { geometry: g }) => sum + [g.index, ...Object.values(g.attributes)].reduce((n, a) => n + a.array.byteLength, 0), 0), sizes = [...files.values()].map((f) => f.length);
check('all is kept', files.size > 300 && kept.length === files.size + 1, `${built.made.length} meshes of ${(bytes / 1e6).toFixed(0)} MB, in ${files.size} files of ${(sizes.reduce((n, l) => n + l) / 1e6).toFixed(1)} MB, the largest ${(Math.max(...sizes) / 1e3).toFixed(0)} kB`);
const key = ({ name, geometry: { index, attributes: { position: p } } }) => `${name} ${[p.getX(index.array[0]), p.getZ(index.array[0])].map((v) => Math.floor(v / 400))}`;
const whole = new Map(built.made.filter((m) => m.name).map((m) => [key(m), m.geometry]));
const tall = [...whole].filter(([, { attributes: { position: p } }]) => { for (let i = 0; i < p.count; i++) if (p.getY(i) - drawnAt(p.getX(i), p.getZ(i)) > 47) return true; return false; });
check('nothing is so tall that it would be seen beyond the haze (tall-fog.js): a square would need its heights then', !tall.length, tall.map(([name]) => name).join());

// ---------- From the files.
let lost = false;
const all = encode({ houses: about });
globalThis.document = { querySelector: () => ({ content: 'far-yards.standard.0' }) };
globalThis.fetch = async (url) => { const name = url.replace(/^.*baked\/|\.bin$/g, ''), file = name === 'far-yards.standard.0' ? all : files.get(name); return { ok: !lost, status: 404, arrayBuffer: async () => Uint8Array.from(file).buffer }; };
globalThis.Worker = class { postMessage({ id, bytes: sent }) { const b = new Uint8Array(sent); this.onmessage({ data: { id, data: decode(b[0] === 0x1f && b[1] === 0x8b ? new Uint8Array(gunzipSync(b)) : b) } }); } };
fetchPieces('standard', { isWebGLRenderer: true });
const t = performance.now(), fetched = await yards(), took = performance.now() - t, pieces = new Map(fetched.made.filter((m) => m.userData.piece).map((m) => [m.userData.piece, []]));
for (const m of fetched.made) pieces.get(m.userData.piece)?.push(m);
check('with files only what is small is built', pieces.size === files.size && fetched.stats.farYardsFetched === files.size, `${fetched.made.length} meshes in ${took.toFixed(0)} ms`);
check('and it is the same for who looks at the scene or bumps into it', fetched.made.length === built.made.length && said(fetched) === said(built), `${built.told.length} things to bump into, ${built.farContainers.length} containers and packs`);
const own = (list) => list.filter((m) => !m.userData.piece && m.name).map((m) => `${m.name} ${m.geometry.index.count}`), names = new Set([...pieces.values()].flat().map((m) => m.name));
check('no mesh stands there twice', own(fetched.made).join() === own(built.made.filter((m) => !names.has(m.name))).join(), own(fetched.made).join());

/** What is not the same in two geometries, or ''. by: how far a number may be off, by the name of its attribute. */
function differ(a, b, by) {
  if (a.index.count !== b.index.count || a.index.array.some((v, i) => v !== b.index.array[i])) return 'index';
  return Object.keys(a.attributes).find((name) => {
    const [p, q] = [a, b].map((g) => g.attributes[name]);
    if (p.count !== q?.count) return true;
    for (let i = 0; i < p.count; i++) for (let k = 0; k < 3 && k < p.itemSize; k++) if (Math.abs(p.getComponent(i, k) - q.getComponent(i, k)) > (by[name] ?? 1e-6)) return true;
    return false;
  }) ?? '';
}
const BY = { position: 0.0011, normal: 0.005, color: 0.003 }; // files have places to a millimetre; a square alone may do with fewer bytes for its colours than the whole city
const come = async (piece) => { piece.want(); for (;;) { const next = nextArrived(); if (next) { next.arrive(); return; } await new Promise((r) => { setTimeout(r, 5); }); } };
const wrong = [], outside = [], heavy = [];
for (const [piece, meshes] of pieces) {
  await come(piece);
  let size = 0;
  for (const m of meshes) {
    const was = whole.get(key(m)), bad = was ? differ(was, m.geometry, BY) : 'not there', s = m.geometry.boundingSphere;
    if (bad) wrong.push(`${key(m)}: ${bad}`);
    if (piece.sphere.center.distanceTo(s.center) + s.radius > piece.sphere.radius + 0.1) outside.push(key(m));
    for (const a of [m.geometry.index, ...Object.values(m.geometry.attributes)]) size += (a.data ?? a).array.byteLength;
  }
  heavy.push([size, piece.sphere.center]);
  piece.drop(() => {});
  if (meshes.some((m) => m.geometry.attributes.position.count !== 1)) wrong.push(`${meshes[0].name}: still in memory`);
}
heavy.sort(([a], [b]) => b - a);
check('each square is the one that is built here', !wrong.length, `${pieces.size} compared, the largest ${heavy.slice(0, 5).map(([size, { x, z }]) => `${(size / 1e6).toFixed(1)} MB at ${x.toFixed(0)},${z.toFixed(0)}`).join('; ')}${wrong.slice(0, 5).map((w) => `, ${w}`)}`);
check('how far away it is, counts for all of its meshes', !outside.length, outside.slice(0, 5).join());

// ---------- A landing asks for many squares in one frame, in any order, and the game puts one a frame into the city.
{
  const list = [...pieces.keys()].slice(0, 30), far = (i) => (i * 7) % 30, asked = [], order = [], { fetch } = globalThis; // the one that is far(i) away
  globalThis.fetch = (url) => { asked.push(url.replace(/^.*baked\/|\.bin$/g, '')); return fetch(url); };
  list.forEach((piece, i) => piece.want({ far: () => far(i), goes: 100 }));
  while (!list.every((piece) => piece.shapes)) await new Promise((r) => { setTimeout(r, 5); });
  for (let next; (next = nextArrived());) { next.arrive(); order.push(far(list.indexOf(next))); next.drop(() => {}); }
  globalThis.fetch = fetch;
  const first = list.map((_, i) => i).sort((a, b) => far(a) - far(b)).slice(0, 12).map((i) => `far-yards/${about.findIndex((h) => h.i === i)}`);
  check('the nearest is fetched first, and is there first', order.join() === [...list.keys()].join() && asked.slice(0, 12).join() === first.join(), `${order.join()}; ${asked.slice(0, 12).join()}`);
}

// ---------- No file comes any more. The one with the most meshes, and some others.
lost = true;
const wait = globalThis.setTimeout, { warn } = console;
globalThis.setTimeout = (fn, ms, ...rest) => wait(fn, Math.min(ms, 5), ...rest); // it asks once more after 3 s
console.warn = () => {};
const busiest = [...pieces].sort(([, a], [, b]) => b.length - a.length)[0], some = [busiest, ...[...pieces].filter((_, i) => i % 60 === 7)], alone = [];
let slowest = 0;
for (const [piece, meshes] of some) {
  const from = performance.now();
  await come(piece);
  slowest = Math.max(slowest, performance.now() - from);
  for (const m of meshes) { const was = whole.get(key(m)), bad = was ? differ(was, m.geometry, BY) : 'not there'; if (bad) alone.push(`${key(m)}: ${bad}`); }
}
globalThis.setTimeout = wait; console.warn = warn;
check('a square that is built alone is the same', some.length > 5 && !alone.length, `${some.length} compared, at most ${slowest.toFixed(0)} ms each${alone.slice(0, 5).map((w) => `, ${w}`)}`);
await vite.close();
process.exit();
