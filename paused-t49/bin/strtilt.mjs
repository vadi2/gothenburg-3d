// tilt of the lanes themselves (half width) of car streets, for two fine files
import { readFileSync } from 'node:fs';
const root = process.env.ROOT;
const { terrainField } = await import(root + '/src/core/terrain-mesh.js'), { inflate } = await import(root + '/src/core/unpack.js'), { roadWidth } = await import(root + '/src/core/road-width.js');
const data = root + '/public/data/', un = (n) => { const b = readFileSync(n); return inflate(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
const C = new Set(['motorway','trunk','primary','secondary','tertiary','residential','unclassified','living_street','service']);
const segs = JSON.parse(readFileSync(data + 'roads.json')).segments, [W, S, E, N] = JSON.parse(readFileSync(data + 'meta.json')).extent_m;
for (const f of process.argv.slice(2)) {
  const land = terrainField(JSON.parse(readFileSync(data + 'terrain.json')), await un(data + 'terrain.bin'), await un(f)), h = (e, n) => land.heightAt(e, -n);
  let bad = 0, all = 0, along = 0;
  for (const s of segs) { if (s.t !== 'road' || !C.has(s.c) || s.br || s.tu) continue; const p = s.p, H = roadWidth(s) / 2;
    for (let k = 0; k + 3 < p.length; k += 2) { const [ax, ay, bx, by] = p.slice(k, k + 4).map((v) => v / 10), l = Math.hypot(bx - ax, by - ay); if (!l) continue; const ux = (bx - ax) / l, uy = (by - ay) / l;
      for (let d = 1; d < l; d += 2) { const e = ax + ux * d, n = ay + uy * d; if (e < W || e > E || n < S || n > N) continue; all += 2; if (Math.abs(h(e - uy * H, n + ux * H) - h(e + uy * H, n - ux * H)) / 2 / H > 0.12) bad += 2; if (Math.abs(h(e + ux * 2, n + uy * 2) - 2 * h(e, n) + h(e - ux * 2, n - uy * 2)) > 0.15) along += 2; } } }
  console.log(f.split('/').pop(), 'lanes tilt >12%:', bad, 'bumps >15 cm:', along, 'of', all);
}
