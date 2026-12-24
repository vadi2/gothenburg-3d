// Eriksberg's old shipyard houses: each stands on its own outline and is as high as in the photos, no window is buried where the ground
// climbs, and no way leads into a wall, porch or post. No browser or build needed: node tests/eriksberg-halls.mjs
import { readFileSync } from 'node:fs';
import { ERIKSBERG_HALLS } from '../src/landmarks/eriksberg-halls.js';
import { terrainField } from '../src/core/terrain-mesh.js';
import { inflate } from '../src/core/unpack.js';
import { readLayer } from './lib/sense.mjs';

let failed = 0;
const check = (name, ok, detail) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name} (${detail})`); if (!ok) failed++; };
const { buildings } = readLayer('buildings'), { segments } = readLayer('roads');
const data = new URL('../public/data/', import.meta.url), packed = (name) => { const b = readFileSync(new URL(name, data)); return inflate(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
const land = terrainField(JSON.parse(readFileSync(new URL('terrain.json', data))), await packed('terrain.bin'), await packed('terrain-fine.bin'));
const inside = (e, n, r) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if ((r[i][1] > n) !== (r[j][1] > n) && e < ((r[j][0] - r[i][0]) * (n - r[i][1])) / (r[j][1] - r[i][1]) + r[i][0]) c = !c; return c; };
const outlines = buildings.map(({ r: [r] }) => Array.from({ length: r.length / 2 }, (_, i) => [r[2 * i] / 10, r[2 * i + 1] / 10]));
const HIGH = { Eriksbergshallen: [17.5, 19], 'Blå hallen': [29, 32], 'Hotell Villan': [13, 14.5] }; // lantern and chimneys count; round things (ventilators, flagpoles, masts) don't
const taken = new Set(), stood = [];
for (const { name, e, n, extra = [], build } of ERIKSBERG_HALLS) {
  const found = [[e, n], ...extra].map(([x, y]) => outlines.findIndex((r) => inside(x, y, r)));
  check(`${name}: on an outline of its own`, found.every((i) => i >= 0 && !taken.has(i)), found.join());
  for (const i of found) taken.add(i);
  const base = Math.min(...outlines[found[0]].map(([x, y]) => land.heightAt(x, -y))), ground = (x, y) => land.heightAt(x, -y) - base;
  let top = 0, bad = 0, panes = 0, buried = 0, at = [0, 0, 0];
  const point = (p) => { if (!p.every(Number.isFinite)) bad++; top = Math.max(top, p[2]); };
  const quad = (a, b, c, d, k) => {
    [a, b, c, d].forEach(point);
    if (!k?.g) return;
    const u = (a[0] + c[0]) / 2, v = (a[1] + c[1]) / 2, y = Math.min(a[2], b[2], c[2], d[2]);
    panes++; if (y < ground(at[0] + u * Math.cos(at[2]) - v * Math.sin(at[2]), at[1] + u * Math.sin(at[2]) + v * Math.cos(at[2])) - 0.05) buried++;
  };
  const quiet = () => {}, s = new Proxy({ quad, at: (...a) => { at = a; }, box: (...a) => { if (!a.slice(0, 6).every(Number.isFinite)) bad++; if (a[1] - a[0] > 0.5) top = Math.max(top, a[5]); } }, { get: (t, k) => t[k] ?? quiet, set: () => true });
  const solids = build(s, outlines[found[0]], ground, found.slice(1).map((i) => ({ ring: outlines[i] })));
  stood.push(...solids);
  check(`${name}: as high as in the photos`, !bad && top >= HIGH[name][0] && top <= HIGH[name][1], `${top.toFixed(1)} m`);
  check(`${name}: no window in the ground`, !buried && panes > 60, `${buried} of ${panes}`);
}
let shut = 0, steps = 0;
for (const { t, p, n } of segments) if (t === 'road') for (let i = 2; i < p.length; i += 2) {
  const [a, b, c, d] = p.slice(i - 2, i + 2).map((x) => x / 10), N = Math.ceil(Math.hypot(c - a, d - b) / 0.3);
  if (Math.max(a, c) < -3230 || Math.min(a, c) > -3030 || Math.max(b, d) < -780 || Math.min(b, d) > -560) continue;
  for (let q = 0; q <= N; q++) { steps++; const x = a + ((c - a) * q) / N, y = b + ((d - b) * q) / N; if (stood.some((r) => inside(x, y, r))) { if (!shut++) console.log('     ', n, x.toFixed(1), y.toFixed(1)); } }
}
check('No way leads into a wall, porch or post', !shut && steps > 1000, `${shut} of ${steps} places`);
process.exit(failed ? 1 : 0);
