import { readFileSync, writeFileSync } from 'node:fs';
const root = process.env.ROOT, { terrainField } = await import(root + '/src/core/terrain-mesh.js'), { inflate } = await import(root + '/src/core/unpack.js');
const un = (n) => { const b = readFileSync(n); return inflate(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); }, d = root + '/public/data/';
const F = await Promise.all(['fine-main', 'fine-new'].map(async (f) => terrainField(JSON.parse(readFileSync(d + 'terrain.json')), await un(d + 'terrain.bin'), await un(root + '/../lv/' + f + '.bin'))));
const S = JSON.parse(readFileSync(d + 'roads.json')).segments, V = [];
for (const [name, seg, x, z, back, up] of [['klippan', 5010, -2640, 1154, 1, 1.7], ['east', 35809, 2765, -1860, 1, 1.7], ['south', 8973, -1588, 3427, 1, 1.7], ['far', 25684, 3422, 1245, 1, 1.7]]) {
  const p = S[seg].p, q = []; for (let i = 0; i + 3 < p.length; i += 2) { const [ax, ay, bx, by] = p.slice(i, i + 4).map((v) => v / 10), l = Math.hypot(bx - ax, by - ay); for (let t = 0; t < l; t += 1) q.push([ax + (bx - ax) * t / l, -(ay + (by - ay) * t / l)]); }
  let k = 0; q.forEach((c, i) => { if (Math.hypot(c[0] - x, c[1] - z) < Math.hypot(q[k][0] - x, q[k][1] - z)) k = i; });
  const e = q[k], a = q[Math.min(k + 18, q.length - 1)], y = Math.max(...F.map((f) => f.heightAt(...e))) + up, ya = F[1].heightAt(...a) + 0.3;
  console.log(name, F.map((f) => f.heightAt(...e).toFixed(2)), e, a); V.push({ name, x: e[0], z: e[1], abs: true, eye: [e[0], y, e[1]], at: [a[0], ya, a[1]] });
}
writeFileSync(root + '/../lv-views.json', JSON.stringify(V));
