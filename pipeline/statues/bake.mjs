// Bakes the bronze figures in figures.mjs into public/data/statues.bin (needs `npm i --no-save meshoptimizer`).
//   node pipeline/statues/bake.mjs   (then `python3 -I pipeline/pack.py public/data --squeeze`: 12% smaller)
// File: gzip of uint32 header length, JSON header [{ name, scale, lods: [{ vertices, indices }] }], then per level
// int16 xyz (position / scale * 32767), int8 xyz normal, uint8 shade (0 = deep fold, 255 = open), uint16 indices.
import { writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import { gzipSync } from 'node:zlib';
import * as THREE from 'three';
import * as figures from './figures.mjs';

const from = process.env.MESHOPT ?? createRequire(import.meta.url).resolve('meshoptimizer');
const { MeshoptSimplifier: simplifier } = await import(pathToFileURL(from));
await simplifier.ready;
const LODS = [14000, 1500]; // triangles: close up, and from across the square (or the figure's own `lods`)

const header = [], blobs = [];
for (const [name, make] of Object.entries(figures).filter(([, f]) => typeof f === 'function')) {
  const made = make(THREE), skins = made.map(([g]) => g), pos = [], nor = [], shade = [], index = [];
  for (const [g, share] of made) {
    const P = g.attributes.position.array, N = g.attributes.normal.array, base = pos.length / 3;
    for (let i = 0; i < P.length; i += 3) {
      let dark = 0;
      for (const d of [0.015, 0.035, 0.07, 0.12]) {
        const near = Math.min(...skins.map((s) => s.userData.distance(P[i] + N[i] * d, P[i + 1] + N[i + 1] * d, P[i + 2] + N[i + 2] * d)));
        dark += Math.max(0, 1 - near / d) * 0.4;
      }
      shade.push(Math.round(255 * Math.max(0, 1 - dark)));
    }
    let ids = g.index.array;
    if (made.bend) { // unrolled round a drum of this radius: bend it, and leave out the back nobody sees
      ids = ids.filter((_, i, a) => { const t = i - (i % 3); return [0, 1, 2].some((k) => N[3 * a[t + k] + 2] > -0.5); });
      for (let i = 0; i < P.length; i += 3) {
        const a = P[i] / made.bend, q = made.bend + P[i + 2], [nx, nz] = [N[i], N[i + 2]], c = Math.cos(a), s = Math.sin(a);
        P[i] = s * q; P[i + 2] = c * q; N[i] = nx * c + nz * s; N[i + 2] = nz * c - nx * s;
      }
    }
    for (const v of P) pos.push(v);
    for (const v of N) nor.push(v);
    index.push([Uint32Array.from(ids, (v) => base + v), share]);
  }
  const scale = pos.reduce((m, v) => Math.max(m, Math.abs(v)), 0), P = Float32Array.from(pos), entry = { name, scale, lods: [] };
  for (const target of made.lods ?? LODS) {
    const small = index.flatMap(([full, share]) => [...simplifier.simplify(full, P, 3, Math.min(Math.round(target * share) * 3, full.length), 0.05)[0]]);
    const ids = new Map(), out = new Uint16Array(small.length);
    small.forEach((v, i) => { if (!ids.has(v)) ids.set(v, ids.size); out[i] = ids.get(v); });
    const n = ids.size, p = new Int16Array(n * 3), m = new Int8Array(n * 3), s = new Uint8Array(n);
    for (const [v, i] of ids) {
      for (let a = 0; a < 3; a++) { p[3 * i + a] = Math.round((pos[3 * v + a] / scale) * 32767); m[3 * i + a] = Math.round(nor[3 * v + a] * 127); }
      s[i] = shade[v];
    }
    entry.lods.push({ vertices: n, indices: out.length });
    for (const a of [p, m, s, out]) blobs.push(Buffer.from(a.buffer), Buffer.alloc((4 - (a.byteLength % 4)) % 4)); // each block 4-byte aligned
    console.log(name, `${index.reduce((m, [f]) => m + f.length / 3, 0)} -> ${out.length / 3} triangles, ${n} vertices`);
  }
  header.push(entry);
}
let json = JSON.stringify(header);
json += ' '.repeat((4 - (json.length % 4)) % 4);
const size = Buffer.alloc(4); size.writeUInt32LE(json.length);
const file = gzipSync(Buffer.concat([size, Buffer.from(json), ...blobs]), { level: 9 });
writeFileSync(new URL('../../public/data/statues.bin', import.meta.url), file);
console.log(`${(file.length / 1024).toFixed(0)} kB`);
