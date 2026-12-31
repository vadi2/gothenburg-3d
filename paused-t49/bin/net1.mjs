import { readFileSync } from 'node:fs';
import { cycleNetwork } from '../r3/src/cyclists/network.js';
import { execSync } from 'node:child_process';
const now = JSON.parse(readFileSync('public/data/roads.json')).segments, ow = now.map((s) => (s.ow && s.f || s.ow && s.c === 'path' ? { ...s, ow: undefined } : s));
const run = (segs) => { const g = cycleNetwork(segs); let r; do r = g.next(); while (!r.done); return r.value; };
for (const [n, segs] of [['two-way', ow], ['one-way', now]]) {
  const { edges, cells } = run(segs); const lines = new Set(); let m = 0, d = 0;
  for (const e of edges) if (e.own) { d += e.len; const k = [e.xz[0] + e.xz.at(-2), e.xz[1] + e.xz.at(-1), Math.round(e.len)].join(); if (!lines.has(k)) { lines.add(k); m += e.len; } }
  console.log(n, 'edges', edges.length, 'km directed', (d / 1000).toFixed(1), 'km of path ridden', (m / 1000).toFixed(1), 'cells', cells.size);
  globalThis[n] = lines; if (n === 'one-way') { const lost = [...globalThis['two-way']].filter((k) => !lines.has(k)).map((k) => k.split(',').map(Number)).sort((a, b) => b[2] - a[2]); let t = 0; for (const l of lost) t += l[2]; console.log('lost', lost.length, t, lost.slice(0, 25).map(([x, z, l]) => `(${Math.round(x / 2)},${Math.round(z / 2)}) ${l}`).join('  ')); }
}
