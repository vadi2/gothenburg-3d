// Kvillepiren: every wooden house stands on an outline of its own and is as high as its floors, all outlines on the pier are taken,
// and no house or table blocks a street. No browser or build needed: node tests/kvillepiren.mjs
import { KVILLEPIREN } from '../src/landmarks/kvillepiren.js';
import { STREETS, openCity, readLayer } from './lib/sense.mjs';

let failed = 0;
const check = (name, ok, detail) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name} (${detail})`); if (!ok) failed++; };
const { buildings } = readLayer('buildings'), { segments } = readLayer('roads'), { water } = readLayer('water');
const city = openCity({ buildings, segments, water });
const inside = (e, n, r) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if ((r[i][1] > n) !== (r[j][1] > n) && e < ((r[j][0] - r[i][0]) * (n - r[i][1])) / (r[j][1] - r[i][1]) + r[i][0]) c = !c; return c; };
const area = (p) => p.reduce((a, [x, y], i) => { const [u, v] = p[(i + 1) % p.length]; return a + x * v - u * y; }, 0) / 2;
const outlines = buildings.map(({ r: [r] }) => Array.from({ length: r.length / 2 }, (_, i) => [r[2 * i] / 10, r[2 * i + 1] / 10]));
for (const r of outlines) if (area(r) < 0) r.reverse();
// Highest point per block: floors x storey + deck + roof
const HEIGHT = { 'brown and red': [24, 26.5], white: [15.5, 17], 'honey and olive': [24, 26.5], 'plain wood': [8, 9.5], turquoise: [8, 9.5], orange: [21.5, 24], 'small houses': [3, 4] };
const pier = outlines.map((r, i) => [r.reduce((a, p) => a + p[0], 0) / r.length, r.reduce((a, p) => a + p[1], 0) / r.length, i]).filter(([e, n]) => e > -860 && e < -680 && n > 710 && n < 1070).map((p) => p[2]);
const taken = new Set(), stood = [];
let twice = 0, blocked = 0, places = 0, houses = 0;
for (const { name, e, n, extra, build } of KVILLEPIREN) {
  const found = [[e, n], ...extra].map(([x, y]) => outlines.findIndex((r) => inside(x, y, r)));
  for (const i of found) { if (i < 0 || taken.has(i)) twice++; taken.add(i); houses++; }
  let top = 0, bad = 0;
  const seen = (x) => { if (!Array.isArray(x)) return; if (x.length === 3 && x.every((q) => typeof q === 'number')) { if (!x.every(Number.isFinite)) bad++; top = Math.max(top, x[2]); } else x.forEach(seen); };
  const flat = { get: (_, k) => (k === 'box' ? (...a) => { top = Math.max(top, a[5]); if (!a.slice(0, 6).every(Number.isFinite)) bad++; } : k === 'prism' ? (r, y0, y1) => { top = Math.max(top, y1); } : (...a) => a.forEach(seen)), set: () => true };
  const solids = build(new Proxy({}, flat), outlines[found[0]], () => 0, found.slice(1).map((i) => ({ ring: outlines[i] })));
  const [lo, hi] = HEIGHT[name.split(', ')[1]];
  check(`${name}: as high as its floors`, !bad && top >= lo && top <= hi, `${top.toFixed(1)} m, ${solids.length} solids`);
  stood.push(...solids);
  for (const r of solids) r.forEach(([x, y], k) => { const [a, b] = r[(k + 1) % r.length], N = Math.ceil(Math.hypot(a - x, b - y)); for (let q = 0; q < N; q++) { places++; if (city.linesAt(x + ((a - x) * q) / N, -(y + ((b - y) * q) / N)).some(({ s }) => STREETS.has(s.c))) blocked++; } });
}
check('Every house has an outline of its own', !twice, `${houses} houses`);
check('No outline on the pier is left to the ordinary houses', pier.every((i) => taken.has(i)), `${pier.filter((i) => taken.has(i)).length} of ${pier.length}`);
check('Nothing stands on a street', !blocked, `${blocked} of ${places} places`);
// Small ways count too: the bike rides on them, and a house on one would need a gateway.
let shut = 0, steps = 0;
for (const { t, p } of segments) if (t === 'road') for (let i = 2; i < p.length; i += 2) {
  const [a, b, c, d] = p.slice(i - 2, i + 2).map((x) => x / 10), N = Math.ceil(Math.hypot(c - a, d - b) / 0.3);
  if (Math.max(a, c) < -870 || Math.min(a, c) > -670 || Math.max(b, d) < 700 || Math.min(b, d) > 1080) continue;
  for (let q = 0; q <= N; q++) { steps++; if (stood.some((r) => inside(a + ((c - a) * q) / N, b + ((d - b) * q) / N, r))) shut++; }
}
check('No way leads into a house, shed or table', !shut && steps > 1000, `${shut} of ${steps} places`);
process.exit(failed ? 1 : 0);
