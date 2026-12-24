// Hipped roofs over every outline on the map (src/buildings/hip-roof.js): without a browser, in a few seconds.
// Usage: node tests/hip-roofs.mjs
import { readFileSync } from 'node:fs';
import { hipRoof } from '../src/buildings/hip-roof.js';
import { orient, signedArea } from '../src/buildings/shapes.js';

let bad = 0;
const check = (ok, what) => { if (!ok) bad++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}`); };

// name: outline, slopes, metres from a wall to the highest ridge
const SHAPES = {
  'a square tent': [[[0, 0, 10, 0, 10, 10, 0, 10]], 4, 5],
  'a long house': [[[0, 0, 30, 0, 30, 10, 0, 10]], 4, 5],
  'a corner house': [[[0, 0, 30, 0, 30, 10, 10, 10, 10, 40, 0, 40]], 6, 5],
  'three wings': [[[0, 0, 40, 0, 40, 10, 25, 10, 25, 30, 15, 30, 15, 10, 0, 10]], 8, 5],
  'a closed block round its yard': [[[0, 0, 40, 0, 40, 40, 0, 40], [10, 10, 10, 30, 30, 30, 30, 10]], 8, 5],
};
for (const [name, [rings, slopes, depth]] of Object.entries(SHAPES)) {
  const roof = hipRoof(rings);
  check(roof?.faces.length === slopes && Math.abs(roof.depth - depth) < 0.01, `${name}: ${roof?.faces.length} slopes, ridge ${roof?.depth.toFixed(2)} m from the wall`);
}
check(hipRoof(SHAPES['a long house'][0], 4) === null, 'a house wider than allowed gets none');

const { buildings } = JSON.parse(readFileSync('public/data/buildings.json', 'utf8'));
let asked = 0, none = 0, holes = 0, bent = 0;
for (const b of buildings) {
  const rings = b.r.map((r, i) => orient(r, i === 0)), area = rings.reduce((s, r) => s + signedArea(r), 0);
  if (area < 60 || area > 6000) continue;
  asked++;
  const roof = hipRoof(rings);
  if (!roof) { none++; continue; }
  let covered = 0;
  roof.faces.forEach((f, i) => {
    const [dx, dy] = roof.u[i];
    let a = 0, off = 0;
    for (let v = 0, n = f.length; v < n; v += 3) {
      const k = (v + 3) % n;
      a += f[v] * f[k + 1] - f[k] * f[v + 1];
      off = Math.max(off, Math.abs((f[v + 1] - f[1]) * dx - (f[v] - f[0]) * dy - (f[v + 2] - f[2]))); // every point as high as it is far from the wall
    }
    if (off > 0.15) bent++;
    covered += a / 2;
  });
  if (Math.abs(covered - area) > 0.03 * area) holes++;
}
check(asked > 10000, `${asked} houses tried`);
check(none <= 11, `${none} outlines too crooked (at most 11)`);
check(!holes, `${holes} roofs with a hole or an overlap`);
check(bent <= 10, `${bent} slopes that are not flat (at most 10)`);
process.exit(bad ? 1 : 0);
