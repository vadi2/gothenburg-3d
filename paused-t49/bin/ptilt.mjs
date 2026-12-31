import { readFileSync } from 'node:fs';
const root = process.env.ROOT || process.cwd();
const { terrainField } = await import(root + '/src/core/terrain-mesh.js'), { inflate } = await import(root + '/src/core/unpack.js'), { readLayer } = await import(root + '/tests/lib/sense.mjs');
const data = root + '/public/data/', un = (n) => { const b = readFileSync(data + n); return inflate(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
const land = terrainField(JSON.parse(readFileSync(data + 'terrain.json')), await un('terrain.bin'), await un('terrain-fine.bin'));
const [W, S, E, N] = JSON.parse(readFileSync(data + 'meta.json')).extent_m;
const h = (e, n) => land.heightAt(e, -n), hist = {}, steep = {}, L = []; let all = 0;
JSON.parse(readFileSync(data + 'roads.json')).segments.forEach((s, i) => {
  if (!(s.c === 'cycleway' || (s.c === 'path' && s.w)) || s.br || s.tu) return;
  const p = s.p, H = (s.w || 30) / 20; let far = 0, bad = 0, worst = 0, at;
  for (let k = 0; k + 3 < p.length; k += 2) { const [ax, ay, bx, by] = p.slice(k, k + 4).map((v) => v / 10), l = Math.hypot(bx - ax, by - ay); if (!l) continue; const ux = (bx - ax) / l, uy = (by - ay) / l;
    for (let d = 1; d < l; d += 2) { const e = ax + ux * d, n = ay + uy * d; if (e < W || e > E || n < S || n > N) continue; all += 2;
      const t = Math.abs(h(e - uy * H, n + ux * H) - h(e + uy * H, n - ux * H)) / 2 / H, g = Math.abs(h(e + ux, n + uy) - h(e - ux, n - uy)) / 2;
      for (const q of [0.05, 0.08, 0.12, 0.2, 0.4]) { if (t > q) hist[q] = (hist[q] || 0) + 2; if (g > q) steep[q] = (steep[q] || 0) + 2; }
      if (t > 0.12) bad += 2; if (t > worst) { worst = t; at = [e | 0, -n | 0]; } } }
  if (bad > 20) L.push([bad, worst.toFixed(2), i, ...at]); });
console.log('m of path', all, '\nsideways over', hist, '\nalong over', steep); console.log(L.sort((a, b) => b[0] - a[0]).slice(0, 40).map(String).join('\n'), L.length);
