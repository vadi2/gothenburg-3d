// Frihamnen: the port's sheds stand on their outlines with the heights of docs/reference/frihamnen.md, nothing blocks a street,
// and the passage behind the posts of Magasin E is open. No browser or build needed: node tests/frihamnen.mjs
import { FRIHAMNEN } from '../src/landmarks/frihamnen.js';
import { STREETS, openCity, readLayer } from './lib/sense.mjs';

let failed = 0;
const check = (name, ok, detail) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name} (${detail})`); if (!ok) failed++; };
const { buildings } = readLayer('buildings'), { segments } = readLayer('roads'), { water } = readLayer('water');
const city = openCity({ buildings, segments, water });
const inside = (e, n, r) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if ((r[i][1] > n) !== (r[j][1] > n) && e < ((r[j][0] - r[i][0]) * (n - r[i][1])) / (r[j][1] - r[i][1]) + r[i][0]) c = !c; return c; };
const area = (p) => p.reduce((a, [x, y], i) => { const [u, v] = p[(i + 1) % p.length]; return a + x * v - u * y; }, 0) / 2;
const outlines = buildings.map(({ r: [r] }) => Array.from({ length: r.length / 2 }, (_, i) => [r[2 * i] / 10, r[2 * i + 1] / 10]));
const HEIGHT = { Frihamnskyrkan: [32, 33], 'Magasin E': [19, 23], 'Magasin 113': [26, 28], 'Magasin D': [6.3, 6.8], 'Kajskjul 105': [11, 12], 'Bananpiren, pavilion': [6.4, 6.8] };
const taken = new Set();
let blocked = 0, places = 0;
for (const { name, e, n, build } of FRIHAMNEN) {
  const i = outlines.findIndex((r) => inside(e, n, r)), ring = outlines[i];
  if (!ring || taken.has(i)) { check(`${name} has an outline of its own`, false, `${e} ${n}`); continue; }
  taken.add(i);
  if (area(ring) < 0) ring.reverse();
  let top = 0, bad = 0;
  const seen = (x) => { if (!Array.isArray(x)) return; if (x.length === 3 && x.every((q) => typeof q === 'number')) { if (!x.every(Number.isFinite)) bad++; top = Math.max(top, x[2]); } else x.forEach(seen); };
  const solids = build(new Proxy({}, { get: () => (...a) => a.forEach(seen), set: () => true }), ring);
  const [lo, hi] = HEIGHT[name] ?? [0, 12];
  check(`${name} is as high as its drawing`, !bad && top >= lo && top <= hi, `${top.toFixed(1)} m`);
  for (const r of solids) r.forEach(([x, y], k) => { const [a, b] = r[(k + 1) % r.length], N = Math.ceil(Math.hypot(a - x, b - y)); for (let q = 0; q < N; q++) { places++; if (city.linesAt(x + ((a - x) * q) / N, -(y + ((b - y) * q) / N)).some(({ s }) => STREETS.has(s.c))) blocked++; } });
  if (name === 'Magasin E') {
    // Along the middle of the passage, 1.8 m inside the land side
    const [a, b] = [[-306.2, 998.4], [-387.4, 906.2]], free = Array.from({ length: 60 }, (_, k) => [a[0] + ((b[0] - a[0]) * k) / 59, a[1] + ((b[1] - a[1]) * k) / 59]).filter(([x, y]) => inside(x, y, ring) && !solids.some((r) => inside(x, y, r)));
    check('The passage under Magasin E is open', free.length === 60, `${free.length} of 60 places`);
  }
}
check('Nothing stands on a street', !blocked, `${blocked} of ${places} places`);
process.exit(failed ? 1 : 0);
