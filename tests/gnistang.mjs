// Västerleden in its cuttings before Gnistängstunneln: the real ground (pipeline/far_cuttings.py), the fronts (src/yards/gnistang-fronts.js) and the motorway of the map have to fit each other. No browser.
import { readFileSync } from 'node:fs';
import { read, dense, mappedLines } from '../src/core/land-beyond.js';
import { terrainField } from '../src/core/terrain-mesh.js';
import { inflate } from '../src/core/unpack.js';
import { FRONTS, measure } from '../src/yards/gnistang-fronts.js';

const data = new URL('../public/data/', import.meta.url);
const packed = (name) => { const b = readFileSync(new URL(name, data)); return inflate(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
const { heightAt } = terrainField(JSON.parse(readFileSync(new URL('terrain.json', data))), await packed('terrain.bin'), await packed('terrain-fine.bin'));
const land = read(await packed('outskirts.bin')), lanes = [...mappedLines(land)].filter(([, kind]) => kind < 2);
let failed = false;
const check = (what, ok, found) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${what} (${found})`); if (!ok) failed = true; };

for (const [i, front] of FRONTS.entries()) {
  const { wide, at, of } = measure(front), name = i ? 'south' : 'north', road = heightAt(...at(wide / 2, -4));
  // Both carriageways from 70 m before the front, to their edges: neither up the foot of the rock nor down a hole.
  const steps = [], tilts = [];
  for (const [, kind, mapped] of lanes) {
    const line = dense(mapped, 2).filter(([x, z]) => Math.hypot(x - at(wide / 2, 0)[0], z - at(wide / 2, 0)[1]) < 70), half = land.widths[kind] / 2;
    line.slice(1).forEach(([x, z], k) => {
      const [px, pz] = line[k], l = Math.hypot(x - px, z - pz);
      if (l < 0.5 || l > 3) return;
      const y = heightAt(x, z), side = [-half, half].map((o) => heightAt(x - (z - pz) / l * o, z + (x - px) / l * o));
      steps.push(Math.abs(y - heightAt(px, pz)) / l); tilts.push(...side.map((h) => Math.abs(h - y)));
    });
  }
  check(`${name}: the motorway runs level up to the tunnel`, steps.length > 40 && Math.max(...steps) < 0.12, `${steps.length} places, steepest ${Math.max(...steps).toFixed(2)}`);
  check(`${name}: and lies level from side to side`, Math.max(...tilts) < 0.9, `at most ${Math.max(...tilts).toFixed(2)} m`);
  const inside = front.mouths.flatMap(([a, b]) => [a, (a + b) / 2, b].flatMap((s) => [0, 3, 6].map((d) => heightAt(...at(s, d)) - road)));
  check(`${name}: no rock stands in the mouths`, Math.max(...inside) < 0.6, `up to ${Math.max(...inside).toFixed(2)} m above the road`);
  const behind = [0.2, 0.5, 0.8].map((t) => heightAt(...at(wide * t, 16)) - front.top);
  check(`${name}: the hill closes over the tunnel behind the wall`, Math.min(...behind) > -1, `${behind.map((h) => h.toFixed(1)).join(', ')} m from the top of the wall`);
  // The lanes as drawn: each carriageway goes into a mouth of its own, and passes between the posts of the cover, not through them.
  const into = [], room = [], seen = new Set();
  for (const [s, kind, mapped] of lanes) {
    const line = dense(mapped, 0.5).map((p) => of(...p)), half = land.widths[kind] / 2, end = line.find(([s, d]) => s > 0 && s < wide && Math.abs(d) < 1.5);
    if (!end) continue;
    seen.add(front.mouths.findIndex(([a, b]) => end[0] - half > a && end[0] + half < b)); into.push(`${s} at ${end[0].toFixed(1)}`);
    for (const edge of front.cover) edge.slice(1).forEach((q, k) => {
      const [s0, d0] = of(...edge[k]), [s1, d1] = of(...q);
      for (const [s, d] of line) if (d < d0 && d > d1) room.push(Math.abs(s - s0 - (s1 - s0) * (d - d0) / (d1 - d0)) - half);
    });
  }
  check(`${name}: each carriageway has its mouth`, seen.size === 2 && !seen.has(-1), into.join(', '));
  check(`${name}: no post of the cover stands on the lanes`, room.length > 100 && Math.min(...room) > 0.1, `nearest ${Math.min(...room).toFixed(2)} m beside them`);
}
if (failed) process.exit(1);
