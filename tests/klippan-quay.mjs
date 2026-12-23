// Klippan, the quay and the sugar works: every house finds its outline on the map, has its height, and nothing stands on a street or in the water.
// No browser or build needed: node tests/klippan-quay.mjs
import { KLIPPAN_QUAY } from '../src/landmarks/klippan-quay.js';
import { HOUSES, SUGAR_WORKS } from '../src/landmarks/sugar-works.js';
import { STREETS, openCity, readLayer } from './lib/sense.mjs';

let failed = 0;
const check = (name, ok, detail) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name} (${detail})`); if (!ok) failed++; };
const { buildings } = readLayer('buildings'), { segments } = readLayer('roads'), { water } = readLayer('water');
const city = openCity({ buildings, segments, water });
const inside = (e, n, r) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if ((r[i][1] > n) !== (r[j][1] > n) && e < ((r[j][0] - r[i][0]) * (n - r[i][1])) / (r[j][1] - r[i][1]) + r[i][0]) c = !c; return c; };
const signed = (r) => r.reduce((a, [x, y], i) => { const [p, q] = r[(i + 1) % r.length]; return a + (x * q - p * y) / 2; }, 0);
const points = (r) => { const p = Array.from({ length: r.length / 2 }, (_, i) => [r[2 * i] / 10, r[2 * i + 1] / 10]); return signed(p) < 0 ? p.reverse() : p; };
const take = ([e, n]) => { const b = buildings.find((x) => inside(e, n, points(x.r[0]))); return b && points(b.r[0]); };

const HIGH = { 'Klippan, brewery': [27, 30], 'Klippan, tower': [36, 38.5], 'Klippan, copper roof': [17, 22], 'Klippan, glass gable': [16, 17.5], 'Klippan, pale house': [10, 12],
  'Klippan, sugar works': [34, 36], 'Klippan, brick shed': [11.5, 12.5], 'Klippan, office and kiln': [16, 18.5] };
for (const m of [...KLIPPAN_QUAY, ...SUGAR_WORKS]) {
  const ring = take([m.e, m.n]), extra = (m.extra ?? []).map(take);
  check(`${m.name} is on the map`, !!ring && extra.every(Boolean), `${1 + extra.length} outlines`);
  if (!ring) continue;
  let top = 0, bad = 0;
  const seen = (x) => { if (!Array.isArray(x)) return; if (x.length === 3 && x.every((q) => typeof q === 'number')) { if (!x.every(Number.isFinite)) bad++; top = Math.max(top, x[2]); } else x.forEach(seen); };
  const pen = new Proxy({}, { get: () => (...a) => a.forEach(seen) });
  const solids = m.build(pen, ring, () => 3, extra.filter(Boolean).map((r) => ({ ring: r })));
  check(`${m.name} has its height`, !bad && top >= HIGH[m.name][0] && top <= HIGH[m.name][1], `${top.toFixed(1)} m`);
  // What stops the bike beyond the outlines of the map: the terrace and the filled gap.
  const more = solids.filter((r) => r !== ring && !extra.includes(r)).flatMap((r) => r.flatMap(([e, n], i) => { const [a, b] = r[(i + 1) % r.length]; return Array.from({ length: 10 }, (_, k) => [e + ((a - e) * k) / 10, -(n + ((b - n) * k) / 10)]); }));
  const on = more.filter(([x, z]) => city.wetAt(x, z) || city.linesAt(x, z).some(({ s }) => STREETS.has(s.c)));
  if (more.length) check(`${m.name}: what the map lacks stands on no street and not in the water`, !on.length, `${on.length} of ${more.length} places`);
}
// The sugar works is one outline on the map and seventeen houses in the game: together they fill it, and none of them stands outside it.
const works = take([SUGAR_WORKS[0].e, SUGAR_WORKS[0].n]);
let all = 0, bare = 0, outside = 0;
for (let e = -3700; e < -3520; e += 0.5) for (let n = -2090; n < -1890; n += 0.5) { const map = inside(e, n, works), built = HOUSES.some((h) => inside(e, n, h.ring)); all += map; bare += map && !built; outside += built && !map; }
check('The houses of the sugar works fill its outline', bare < all * 0.03 && outside < all * 0.03, `${Math.round(all / 4)} m², ${Math.round(bare / 4)} bare, ${Math.round(outside / 4)} outside`);
process.exit(failed ? 1 : 0);
