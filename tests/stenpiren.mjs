// The travel centre at Stenpiren: walls on the map's outline, a roof that juts out in points, nothing on a street or in the water.
// No browser or build needed: node tests/stenpiren.mjs
import { SIGNS, stenpiren } from '../src/landmarks/stenpiren.js';
import { STREETS, openCity, readLayer } from './lib/sense.mjs';

let failed = 0;
const check = (name, ok, detail) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name} (${detail})`); if (!ok) failed++; };
const { buildings } = readLayer('buildings'), { segments } = readLayer('roads'), { water } = readLayer('water');
const city = openCity({ buildings, segments, water });
const inside = (e, n, r) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if ((r[i][1] > n) !== (r[j][1] > n) && e < ((r[j][0] - r[i][0]) * (n - r[i][1])) / (r[j][1] - r[i][1]) + r[i][0]) c = !c; return c; };
const ring = buildings.map((b) => Array.from({ length: b.r[0].length / 2 }, (_, i) => [b.r[0][2 * i] / 10, b.r[0][2 * i + 1] / 10])).find((r) => inside(-560, -112, r));
check('the terminal is on the map', !!ring, ring ? `${ring.length} corners` : 'missing');

// Drawn with a pen that only remembers the points given in map coordinates.
let still = false, far = 0, top = 0;
const D = [-555.2, -133.6], pen = new Proxy({}, { get: (_, f) => (...a) => {
  if (f === 'at') { still = a[0] === 0; return; }
  if (f === 'along') { still = false; return; }
  if (f === 'offset') return a[0].map(([e, n]) => [e + (-557 - e) * 0.05, n + (-117 - n) * 0.05]);
  if (still && f === 'tri') for (const p of a.slice(0, 3)) { top = Math.max(top, p[2]); if (p[1] < D[1]) far = Math.max(far, Math.hypot(p[0] - D[0], p[1] - D[1])); }
} });
const solids = stenpiren(pen, ring, () => 0, [], pen);
check('the roof reaches 8 to 9 m out past the southern corner', far > 8 && far < 9.5, `${far.toFixed(1)} m`);
check('and is no tower', top > 8 && top < 9, `${top.toFixed(1)} m`);
const rim = (r) => r.flatMap(([e, n], i) => { const [a, b] = r[(i + 1) % r.length]; return Array.from({ length: 12 }, (_, k) => [e + ((a - e) * k) / 12, -(n + ((b - n) * k) / 12)]); });
const near = (p, r) => Math.min(...r.map((q, i) => { const w = r[(i + 1) % r.length], dx = w[0] - q[0], dy = w[1] - q[1], t = Math.max(0, Math.min(1, ((p[0] - q[0]) * dx + (p[1] - q[1]) * dy) / (dx * dx + dy * dy))); return Math.hypot(p[0] - q[0] - t * dx, p[1] - q[1] - t * dy); }));
const off = Math.max(...solids[0].map((p) => near(p, ring)));
check('its walls follow the outline', off < 0.8, `${off.toFixed(2)} m off at most`);
const loose = solids.slice(1).flatMap(rim), on = loose.filter(([x, z]) => city.linesAt(x, z).some(({ s }) => STREETS.has(s.c) || s.t === 'rail'));
check('portals, tubs and sign posts stand on no street or track', !on.length, `${on.length} of ${loose.length} places`);
check('and not in the water', loose.every(([x, z]) => !city.wetAt(x, z)), `${loose.length} places`);
const steps = SIGNS.slice(1).map(([x, z], i) => Math.hypot(x - SIGNS[i][0], z - SIGNS[i][1])), stand = solids.slice(1).map((r) => r.reduce((t, [e, n]) => [t[0] + e / 4, t[1] - n / 4], [0, 0]));
check('seven sign posts, 16 to 19 m apart, where the photos have them', SIGNS.length === 7 && steps.every((d) => d > 15.5 && d < 19.5) && SIGNS.every((p) => stand.some((q) => Math.hypot(p[0] - q[0], p[1] - q[1]) < 0.3)), steps.map((d) => d.toFixed(1)).join(', '));
process.exit(failed ? 1 : 0);
