// Västerleden in its cuttings before Gnistängstunneln: the real ground (pipeline/far_cuttings.py), the fronts (src/yards/gnistang-fronts.js) and the motorway of the map have to fit each other. No browser.
import { readFileSync } from 'node:fs';
import { read, dense, mappedLines } from '../src/core/land-beyond.js';
import { terrainField } from '../src/core/terrain-mesh.js';
import { inflate } from '../src/core/unpack.js';
import { atFront, FRONTS, inHill, measure } from '../src/yards/gnistang-fronts.js';

const data = new URL('../public/data/', import.meta.url);
const packed = (name) => { const b = readFileSync(new URL(name, data)); return inflate(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
const { heightAt } = terrainField(JSON.parse(readFileSync(new URL('terrain.json', data))), await packed('terrain.bin'), await packed('terrain-fine.bin'));
const land = read(await packed('outskirts.bin')), lanes = [...mappedLines(land)].filter(([, kind]) => kind < 2);
let failed = false;
const check = (what, ok, found) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${what} (${found})`); if (!ok) failed = true; };

for (const [i, front] of FRONTS.entries()) {
  const { wide, at } = measure(front), name = i ? 'south' : 'north', road = heightAt(...at(wide / 2, -4));
  // Both carriageways from 70 m before the front, to their edges: neither up the foot of the rock nor down a hole.
  const steps = [], tilts = [];
  for (const [, kind, mapped] of lanes) {
    const line = dense(mapped, 2).filter(([x, z]) => !inHill(x, z) && Math.hypot(x - at(wide / 2, 0)[0], z - at(wide / 2, 0)[1]) < 70), half = land.widths[kind] / 2;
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
  check(`${name}: a place in the tunnel is known as such, and the road before it is not`, inHill(...at(wide / 2, 10)) && !inHill(...at(wide / 2, -10)) && atFront(...at(wide / 2, 1)) && !atFront(...at(wide / 2, -10)), 'as it should');
}
if (failed) process.exit(1);
