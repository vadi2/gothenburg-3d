// run-all: 3 s
// The slopes between a street and a house in the inner city that are paved though the ground slopes (src/core/paved-slopes.js, made by pipeline/paved_slopes.py from the aerial photo): they still
// lie where the ground asks for them, none is a bank, and all around them grass stays grass. Without a browser.
import { readFileSync } from 'node:fs';
import { pavedSlope } from '../src/core/paved-slopes.js';
import { terrainField } from '../src/core/terrain-mesh.js';
import { inflate } from '../src/core/unpack.js';

let failed = 0;
const check = (name, ok, detail) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name} (${detail})`); if (!ok) failed++; };
const data = new URL('../public/data/', import.meta.url), packed = (name) => inflate(Uint8Array.from(readFileSync(new URL(name, data))).buffer);
const T = terrainField(JSON.parse(readFileSync(new URL('terrain.json', data))), await packed('terrain.bin'), await packed('terrain-fine.bin')), up = [0, 1, 0];

let listed = 0, steep = 0, green = 0, needed = 0;
for (let x = -1499.5; x < 1600; x++) for (let z = -199.5; z < 1800; z++) if (pavedSlope(x, z)) {
  T.normalAt(x, z, up, 0);
  const slope = Math.hypot(up[0], up[2]) / up[1];
  listed++;
  if (slope > 0.17) needed++;
  if (slope > 0.4) steep++; else if (T.pavedAt(x, z) < 0.8) green++;
}
check('Slopes are listed', listed > 3500, `${listed} m2`);
check('All but their rims slope', needed > 0.35 * listed, `${needed} of ${listed}: run pipeline/paved_slopes.py again if the ground has changed`);
check('Hardly any is a bank', steep < 0.05 * listed, `${steep} of ${listed}`);
check('What is no bank is paved', !green, `${green} are not`);
check('Linnégatan: no grass before the house at the gateway', T.pavedAt(-489.5, 1315.5) > 0.8, T.pavedAt(-489.5, 1315.5).toFixed(2));
const far = [[-489.5, 1315.5 - 2000], [-489.5, 1315.5 + 2000], [-489.5 + 4000, 1315.5]];
check('Nothing is listed outside the inner city', !far.some(([x, z]) => pavedSlope(x, z)), `${far.length} places`);
process.exit(failed ? 1 : 0);
