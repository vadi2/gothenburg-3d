// The cranes of the old Götaverken yard: the right ones, on their piers, with room to ride between the legs.
// No browser or build needed: node tests/shipyard-cranes.mjs
import { YARD_CRANES, yardCrane } from '../src/landmarks/shipyard-cranes.js';
import { YARD_HOUSES } from '../src/landmarks/gotaverken.js';
import { PAINTED_CONTAINERS } from '../src/landmarks/painted-containers.js';
import { gameModule } from './lib/game-module.mjs';
import { STREETS, openCity, readLayer } from './lib/sense.mjs';

const { TRACED } = await gameModule('/src/yards/traced-fences.js');

let failed = 0;
const check = (name, ok, detail) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name} (${detail})`); if (!ok) failed++; };

// 24 was taken down in May 2026, 43, 50 and 89 in the years before: docs/reference/shipyard-cranes.md.
const names = YARD_CRANES.map((c) => c.name.replace(/\D/g, '')).sort();
check('only cranes that still stand', names.join() === '10,11,42,47', names.join(', '));

const { buildings } = readLayer('buildings'), { segments } = readLayer('roads'), { water } = readLayer('water');
const city = openCity({ buildings, segments, water });
const pen = new Proxy({}, { get: () => () => {} }); // draws nothing: only the outlines that stop the bike count here
for (const c of YARD_CRANES) {
  const tips = [], feet = yardCrane(c, tips)(pen, null, () => 0).map((r) => r.map(([e, n]) => [e, -n]));
  const spots = feet.flatMap((r) => r.flatMap(([x, z], i) => { const [a, b] = r[(i + 1) % r.length]; return [0, 0.25, 0.5, 0.75].map((t) => [x + (a - x) * t, z + (b - z) * t]); }));
  check(`${c.name} stands on land`, spots.every(([x, z]) => !city.wetAt(x, z)), `${spots.length} places round its feet`);
  check(`${c.name} stands in no building`, spots.every(([x, z]) => !city.buildingsAt(x, z).length), `${feet.length} feet`);
  check(`${c.name} stands on no street`, spots.every(([x, z]) => !city.linesAt(x, z).some(({ s }) => STREETS.has(s.c))), `${feet.length} feet`);
  let gap = Infinity;
  const across = [-Math.sin(c.rail), -Math.cos(c.rail)], side = ([x, z]) => (x - c.e) * across[0] + (z + c.n) * across[1];
  for (const p of spots) gap = Math.min(gap, Math.abs(side(p)));
  check(`a bike gets through under ${c.name}`, gap > 5, `${(2 * gap).toFixed(1)} m between the legs`);
  check(`${c.name} has its red lamps`, tips.length >= 2 && tips.every((t) => t[1] > 25), `${tips.map((t) => t[1].toFixed(0)).join(' and ')} m up`);
}
// The yard's houses take their outlines from the map: after a new download every one must still be found, and none twice.
const inside = (e, n) => buildings.findIndex(({ r: [r] }) => { let c = false; for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) if ((r[i + 1] > n) !== (r[j + 1] > n) && e < ((r[j] - r[i]) * (n - r[i + 1])) / (r[j + 1] - r[i + 1]) + r[i]) c = !c; return c; });
const wanted = YARD_HOUSES.flatMap((h) => [[h.e, h.n], ...(h.extra ?? [])]), found = wanted.map(([e, n]) => inside(e * 10, n * 10));
check('every house of the yard has its outline', found.every((i) => i >= 0), `${found.filter((i) => i >= 0).length} of ${found.length}`);
check('no outline is used twice', new Set(found).size === found.length, `${new Set(found).size} different`);

// Hugo Hammars kaj: the wall of painted containers, the fence round the quay, and nothing that grows where a crane stands.
const wall = PAINTED_CONTAINERS.build(pen, null, () => 0).map((r) => r.map(([e, n]) => [e, -n]));
const within = (ring, x, z) => ring.reduce((c, [ax, az], i) => { const [bx, bz] = ring[(i + 1) % ring.length]; return (az > z) !== (bz > z) && x < ((bx - ax) * (z - az)) / (bz - az) + ax ? !c : c; }, false);
check('the painted containers stand on land, clear of the hall', wall.flatMap((r) => r.flatMap(([x, z], i) => { const [a, b] = r[(i + 1) % r.length]; return [0, 0.2, 0.4, 0.6, 0.8].map((t) => [x + (a - x) * t, z + (b - z) * t]); })).every(([x, z]) => !city.wetAt(x, z) && !city.buildingsAt(x, z).length), `${wall.length} parts`);
const BIKE = 0.45, through = Array.from({ length: 21 }, (_, i) => [-822.9, -183 + i * 0.5]);
check('a bike gets through the gateway under the red one', through.every(([x, z]) => wall.every((r) => ![-BIKE, 0, BIKE].some((d) => within(r, x + d, z)))), `${through.length} places`);
const mesh = TRACED['Hugo Hammars kaj'].steel, away = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]) / 10;
check('the line given for the fence leaves a gateway', away(mesh[0].slice(-2), mesh[1]) > 4, `${away(mesh[0].slice(-2), mesh[1]).toFixed(1)} m wide`);
const { trees } = readLayer('trees'), grown = YARD_CRANES.filter((c) => Object.values(trees).some((v) => { for (let i = 0; i < v.length; i += 2) if (Math.hypot(v[i] / 10 - c.e, v[i + 1] / 10 - c.n) < 9) return true; return false; }));
check('no tree under a crane', !grown.length, grown.map((c) => c.name).join() || 'none');
process.exit(failed ? 1 : 0);
