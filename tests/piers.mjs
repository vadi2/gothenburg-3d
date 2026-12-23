// The piers of the map: they are planned, hang together with the quays, lie clear of the ferries' route, and no moored boat lies in one.
// No browser or build needed: node tests/piers.mjs
import { readFileSync } from 'node:fs';
import { pieces, planPiers } from '../src/bridges/piers.js';
import { buildShore } from '../src/bridges/shore.js';
import { pointInRing } from '../src/core/geo.js';
import { readLayer } from './lib/sense.mjs';

let failed = 0;
const check = (name, ok, detail) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name} (${detail})`); if (!ok) failed++; };
const { lines } = readLayer('furniture'), { water } = readLayer('water'), { extent_m } = readLayer('meta');
const shore = buildShore(water, extent_m, () => 1.1), piers = planPiers(lines, shore, () => null, () => 1.1);
const drawn = lines.filter((l) => l.c === 'pier').length;
check('Most piers of the map are there', piers.length > drawn * 0.8, `${piers.length} of ${drawn}`);

const area = (r) => { let a = 0; for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) a += (r[j] * r[i + 1] - r[i] * r[j + 1]) / 2; return a; };
const off = piers.filter((p) => { const sum = pieces(p.edge).reduce((s, q) => s + Math.abs(area(q.flat())), 0); return Math.abs(sum - Math.abs(area(p.edge))) > Math.max(1, Math.abs(area(p.edge)) * 0.03); });
check('The pieces of a deck fill its outline', !off.length, `${off.length} do not`);
check('Every outline turns the same way, so that its sides face outwards', piers.every((p) => area(p.edge) > 0), `${piers.length} piers`);
check('Decks lie just above the quay, piles reach into the water', piers.every((p) => p.y > 1.2 && p.y < 1.4 && p.foot < p.y - 1.5), `${Math.min(...piers.map((p) => p.y)).toFixed(2)} to ${Math.max(...piers.map((p) => p.y)).toFixed(2)} m`);

// From a quay you can ride on to it: some point of its edge has land, or another pier, within a metre.
const near = (p) => { for (let i = 0; i < p.edge.length; i += 2) { const j = (i + 2) % p.edge.length, l = Math.hypot(p.edge[j] - p.edge[i], p.edge[j + 1] - p.edge[i + 1]); for (let s = 0; s <= l; s += 0.5) { const x = p.edge[i] + ((p.edge[j] - p.edge[i]) * s) / (l || 1), z = p.edge[i + 1] + ((p.edge[j + 1] - p.edge[i + 1]) * s) / (l || 1); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1], [0, 0]]) if (!shore.inWater(x + a, z + b) || piers.some((q) => q !== p && pointInRing(x + a, z + b, q.edge))) return true; } } return false; };
const loose = piers.filter((p) => !near(p));
check('Most piers touch a quay or each other', loose.length < piers.length * 0.35, `${loose.length} stand by themselves on the map`);

const { moored, loop, ferries } = JSON.parse(readFileSync(new URL('../src/features/boats.data.json', import.meta.url))), LONG = [4.2, 7, 10, 18, 12, 15.5], kind = (t) => (t & 3) + ((t >> 3) << 2); // as kindOf in features/boats.js
let hits = 0, dry = 0;
for (let i = 0; i < moored.length; i += 4) for (let d = -0.45; d <= 0.46; d += 0.15) {
  const h = moored[i + 3] / 100, l = LONG[kind(moored[i])] * d, x = moored[i + 1] / 10 + Math.sin(h) * l, z = -moored[i + 2] / 10 - Math.cos(h) * l;
  if (piers.some((p) => pointInRing(x, z, p.edge))) hits++;
  if (!shore.inWater(x, z)) dry++;
}
check('No boat lies in a pier or on land', !hits && !dry, `${moored.length / 4} boats`);
let blocked = 0;
for (let i = 0; i < loop.p.length; i += 2) if (piers.some((p) => pointInRing(loop.p[i] / 10, -loop.p[i + 1] / 10, p.edge))) blocked++;
check('The sightseeing boats pass clear of them', !blocked, `${loop.p.length / 2} places, ${ferries.length} ferries`);
process.exit(failed ? 1 : 0);
