import { readFileSync } from 'node:fs';
const R = process.env.R || '/home/user/gothenburg-3d/';
const { cycleNetwork } = await import(R + 'src/cyclists/network.js'), { newRider, think, move } = await import(R + 'src/cyclists/riders.js');
const src = readFileSync(R + 'tests/cyclists.mjs', 'utf8'), beside = new Function(src.slice(src.indexOf('function beside'), src.indexOf('{ // Everywhere')) + '\nreturn beside;')();
const g = cycleNetwork(JSON.parse(readFileSync(process.argv[2])).segments); let d; do d = g.next(); while (!d.done);
const { edges } = d.value; let seed = 5; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 2 ** 32; };
for (const [px, pz] of [[1860.5, 1014], [1509.5, 1074.5], [1889.5, 925.5], [1601.5, 1100], [1907, 1038]]) {
  console.log('==', px, pz); const seen = new Map();
  const close = edges.filter((e) => { for (let i = 0; i < e.xz.length; i += 2) if (Math.hypot(e.xz[i] - px, e.xz[i + 1] - pz) < 25) return true; return false; });
  for (const e of close) for (let t = 0; t < 6; t++) {
    const r = newRider(e, 0.1, rnd);
    for (let i = 0; i < 400; i++) { if (i % 6 === 0) think(r, [], [], () => false); move(r, 0.05, 5, rnd);
      const n = Math.hypot(r.x - px, r.z - pz); if (n > 4) continue;
      const [best, wrong] = beside(r), k = `${(r.h * 57.3 / 30).toFixed(0) * 30}`; const c = seen.get(k) ?? [0, 0, [], new Set()]; c[0]++; if (wrong) { c[1]++; c[2].push(`${r.x.toFixed(1)},${r.z.toFixed(1)}`); } c[3].add(`mid ${r.on.mid.toFixed(2)} half ${r.on.half.toFixed(2)} base ${r.on.base.toFixed(2)}`); seen.set(k, c); }
  }
  for (const [k, c] of seen) console.log('heading', k, 'poses', c[0], 'left', c[1], [...new Set(c[2])].slice(0, 6).join(' '), '|', [...c[3]].join(' ; '));
}
