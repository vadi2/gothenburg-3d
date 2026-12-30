// The broad platforms of src/features/trams/wide-stops.js against the tracks and bus lanes of roads.json, without a browser: node tests/wide-stops.mjs
import { readFileSync } from 'node:fs';
import { distSqToSegment, flatToXZArray } from '../src/core/geo.js';
import { pointAt } from '../src/features/tram-platforms.js';
import { buildNetwork } from '../src/features/trams.js';
import { tramsBeyond } from '../src/features/trams/beyond.js';
import { busPlatforms, wideShelters, wideStop } from '../src/features/trams/wide-stops.js';

let failed = 0;
const check = (what, ok, more = '') => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}${ok ? '' : `: ${more}`}`); failed += !ok; };
const { segments } = JSON.parse(readFileSync(new URL('../public/data/roads.json', import.meta.url)));
const near = segments.filter((s) => !s.br && !s.tu && s.p.some((v, i) => i % 2 === 0 && Math.hypot(v / 10 + 1709, -s.p[i + 1] / 10 + 93.7) < 400)).map((s) => ({ s, p: flatToXZArray(s.p) }));
const from = (x, z, list) => Math.min(...list.map(({ p }) => { let d = Infinity; for (let i = 0; i < p.length - 2; i += 2) d = Math.min(d, distSqToSegment(x, z, p[i], p[i + 1], p[i + 2], p[i + 3])); return Math.sqrt(d); }));
const tracks = near.filter(({ s }) => s.c === 'tram'), lanes = near.filter(({ s }) => s.n === 'Ceresgatan' && s.no === 2), streets = near.filter(({ s }) => s.n === 'Lindholmsallén' && s.ow);

const platforms = busPlatforms(1);
check('two platforms beside bus lanes', platforms.length === 2, platforms.length);
for (const { w, rows } of platforms) {
  const at = (q, o) => [q.x + q.rx * o, q.z + q.rz * o], dists = rows.slice(3, -3).map((q) => from(...at(q, 0), lanes));
  check('its kerb runs along the lane', Math.min(...dists) > 1.2 && Math.max(...dists) < 2.4, `${Math.min(...dists).toFixed(2)} to ${Math.max(...dists).toFixed(2)} m`);
  const back = Math.min(...rows.map((q) => from(...at(q, w), streets)));
  check('its back edge keeps off the street behind it', back > 1.8, `${back.toFixed(2)} m`);
  const [a, b] = rows, run = [b.x - a.x, b.z - a.z];
  check('it lies to the right of the way its rows run', Math.abs(a.rx + run[1]) < 0.01 && Math.abs(a.rz - run[0]) < 0.01, `${run} ${a.rx},${a.rz}`);
}
const shelters = wideShelters();
check('ten shelters', shelters.length === 10, shelters.length);
for (const { x, z } of shelters) check(`the shelter at ${x.toFixed(0)}, ${z.toFixed(0)} is clear of tracks, lanes and streets`, from(x, z, tracks) > 2.5 && from(x, z, lanes) > 2.6 && from(x, z, streets) > 2.6, [tracks, lanes, streets].map((l) => from(x, z, l).toFixed(2)));
const read = (name) => JSON.parse(readFileSync(new URL(`../public/data/${name}.json`, import.meta.url)));
const lines = read('tram-lines'), net = buildNetwork(segments, read('meta').extent_m, tramsBeyond(read('beyond-rails').tracks, lines.tunnels), lines.platforms);
const fronts = net.edges.flatMap((e) => e.stops.map((stop) => { const q = pointAt(e, stop.s); return wideStop(q.x, q.z, q.rz, -q.rx); })).filter(Boolean);
check('a tram stops there each way', fronts.length === 2, fronts.length);
for (const { back, ahead } of fronts) check('all of a tram stands at the platform', back > 33 && ahead > 1, `${back.toFixed(1)} m behind its front, ${ahead.toFixed(1)} m ahead`);
const walls = Object.values(read('plot-edges')).flatMap((d) => d.Lindholmen?.wall ?? d.wall ?? []);
check('the survey still has the kerb of a platform, for which surveyed-edges.js leaves it out', walls.some((r) => flatToXZArray(r.slice(1)).every((v, i, at) => i % 2 || wideStop(v, at[i + 1], 1, 0))));
check('any other stop is an ordinary one', wideStop(300, -40, 1, 0) === undefined);
process.exit(failed ? 1 : 0);
