// Sjömagasinet: drawn on its outline, low as in reality, clear of the streets, and no boat of the harbour lies inside its terrace.
// No browser or build needed: node tests/sjomagasinet.mjs
import { readFileSync } from 'node:fs';
import { sjomagasinet } from '../src/landmarks/sjomagasinet.js';
import { STREETS, openCity, readLayer } from './lib/sense.mjs';

let failed = 0;
const check = (name, ok, detail) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name} (${detail})`); if (!ok) failed++; };
const { buildings } = readLayer('buildings'), { segments } = readLayer('roads'), { water } = readLayer('water');
const city = openCity({ buildings, segments, water });
const inside = (e, n, r) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if ((r[i][1] > n) !== (r[j][1] > n) && e < ((r[j][0] - r[i][0]) * (n - r[i][1])) / (r[j][1] - r[i][1]) + r[i][0]) c = !c; return c; };
const points = (r) => Array.from({ length: r.length / 2 }, (_, i) => [r[2 * i] / 10, r[2 * i + 1] / 10]);
const map = buildings.find((b) => b.n === 'Sjömagasinet');
check('It is on the map', !!map, map?.c);
const ring = points(map.r[0]);
let top = 0, bad = 0;
const seen = (x) => { if (!Array.isArray(x)) return; if (x.length === 3 && x.every((q) => typeof q === 'number')) { if (!x.every(Number.isFinite)) bad++; top = Math.max(top, x[2]); } else x.forEach(seen); };
const solids = sjomagasinet(new Proxy({}, { get: () => (...a) => a.forEach(seen) }), ring);
check('Ridge, mast and vane have their height', !bad && top > 10.5 && top < 11.5, `${top.toFixed(1)} m`);
const off = Math.max(...ring.map(([e, n]) => Math.min(...solids[0].map(([a, b]) => Math.hypot(a - e, b - n)))));
check('The house stands on its outline', off < 0.3, `corners at most ${off.toFixed(2)} m off`);
const rim = solids.flatMap((r) => r.flatMap(([e, n], i) => { const [a, b] = r[(i + 1) % r.length]; return Array.from({ length: 20 }, (_, k) => [e + ((a - e) * k) / 20, -(n + ((b - n) * k) / 20)]); }));
const on = rim.filter(([x, z]) => city.linesAt(x, z).some(({ s }) => STREETS.has(s.c)));
check('Nothing stands on a street', !on.length, `${on.length} of ${rim.length} places`);
const { moored } = JSON.parse(readFileSync(new URL('../src/features/boats.data.json', import.meta.url))), LONG = [4.2, 7, 10, 18];
let hits = 0;
for (let i = 0; i < moored.length; i += 4) for (let d = -0.5; d <= 0.5; d += 0.1) { const h = moored[i + 3] / 100, l = LONG[moored[i] % 4] * d; if (solids.some((r) => inside(moored[i + 1] / 10 + Math.sin(h) * l, moored[i + 2] / 10 + Math.cos(h) * l, r))) hits++; }
check('No boat lies in the terrace', !hits, `${moored.length / 4} boats`);
process.exit(failed ? 1 : 0);
