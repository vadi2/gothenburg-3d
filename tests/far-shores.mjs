// The river's shores at Rya, Nya Varvet, Marieholm and in Sannegårdshamnen (src/bridges/far-shores.js): every piece of them has a kind, and what is drawn there hangs together.
// No browser or build needed: node tests/far-shores.mjs
import { farShore, drawFarShore, goesOn } from '../src/bridges/far-shores.js';
import { readFileSync } from 'node:fs';
import { BEACH_GRAVEL, BEACH_SAND, byBeach } from '../src/bridges/sannegarden-beach.js';
import { drawFields } from '../src/bridges/frihamnen-shore.js';
import { WEST_GROUND, PLACES } from '../src/yards/west-play.js';
import { pointInRing } from '../src/core/geo.js';
import { buildShore } from '../src/bridges/shore.js';
import { readLayer } from './lib/sense.mjs';

let failed = 0;
const check = (name, ok, detail) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name} (${detail})`); if (!ok) failed++; };
const shore = buildShore(readLayer('water').water, readLayer('meta').extent_m, () => 0), long = {};
const far = shore.beyond.filter((e) => e.p.harbour && e.mx < -3973 && e.mx > -5002 && e.mz > 1300 && e.mz < 2600), bare = far.filter((e) => !farShore(e.mx, e.mz));
for (const e of far) { const k = farShore(e.mx, e.mz); long[k] = (long[k] ?? 0) + Math.hypot(e.bx - e.ax, e.bz - e.az); }
check('every piece of the shore has its kind', far.length > 250 && !bare.length, `${far.length} pieces, ${bare.map((e) => [e.mx, e.mz].map(Math.round)).join('; ') || 'none without'}`);
check('quays, stones, rock and beaches', long.quay > 600 && long.stones > 900 && long.rock > 250 && long.sand > 100, Object.entries(long).map(([k, l]) => `${k} ${Math.round(l)} m`).join(', '));
check('the town, the river and Klippan are none of its business', [[0, 0], [-3900, 1640], [-4500, 2100], [-3000, 1500]].every(([x, z]) => farShore(x, z) === null), 'four places');

// The basin at Marieholm lies in the city itself: concrete and stones all round, no grass; the ponds in the north-west of it are not of the river.
{
  const all = shore.edges.filter((e) => e.p.low && e.mx > 1350 && e.mx < 1517 && e.mz > -2441 && e.mz < -2217), len = (kind) => all.reduce((sum, e) => sum + (farShore(e.mx, e.mz) === kind ? Math.hypot(e.bx - e.ax, e.bz - e.az) : 0), 0);
  const [quay, stones, none] = ['quay', 'stones', null].map((k) => Math.round(len(k)));
  check('quays and stones all round the basin at Marieholm', quay > 400 && stones > 60 && !none, `${quay} m quay, ${stones} m stones, ${none} m without`);
}

// Sannegårdshamnen south of the bridge: a small beach, then stones as far as the deck, and nobody moors there.
{
  const at = shore.edges.filter((e) => e.mx > -2344 && e.mx < -2318 && e.mz > 254.1 && e.mz < 430.5), len = (kind) => Math.round(at.reduce((sum, e) => sum + (farShore(e.mx, e.mz) === kind ? Math.hypot(e.bx - e.ax, e.bz - e.az) : 0), 0));
  check('a beach and stones in Sannegårdshamnen', len('shingle') > 30 && len('shingle') < 50 && len('stones') > 130 && !len(null), `${len('shingle')} m shingle, ${len('stones')} m stones, ${len(null)} m without`);
  const source = readFileSync(new URL('../src/features/boats.js', import.meta.url), 'utf8'), { moored: m } = JSON.parse(readFileSync(new URL('../src/features/boats.data.json', import.meta.url)));
  const berths = Array.from({ length: m.length / 4 }, (_, i) => [m[4 * i + 1] / 10, -m[4 * i + 2] / 10]).filter(([x, z]) => at.some((e) => Math.hypot(e.mx - x, e.mz - z) < 10));
  check('nobody moors by them', berths.length > 0 && berths.every(([x, z]) => byBeach(x, z)) && !byBeach(-2347, 240) && source.includes('!byBeach('), `${berths.length} left out`);
  const stones = []; drawFields({ quad() {} }, stones, () => 0, () => Infinity);
  const small = stones.filter(([x, , z]) => x < -2200 && pointInRing(x, z, BEACH_GRAVEL.flat())).length, others = stones.filter(([x]) => x < -2200).length - small;
  check('small stones on its gravel, larger ones further south', small > 400 && others > 300, `${small}, ${others}`);
  check('gravel and sand are laid, with a play tower on the sand', [BEACH_GRAVEL, BEACH_SAND].every((r) => WEST_GROUND.some(([, ring]) => ring === r)) && PLACES.some((p) => p.things.some(([kind, x, z]) => kind === 'tower' && pointInRing(x, z, BEACH_SAND.flat()))), 'the rings of sannegarden-beach.js');
  const side = BEACH_SAND.filter(([x, z]) => z > 262 && z < 288 && x < -2325);
  check('no old ground between gravel and sand', side.length > 2 && side.every(([x, z]) => pointInRing(x, z, BEACH_GRAVEL.flat())), `${side.length} corners`);
  const quads = [], pen = { quad: (...v) => quads.push(v), slope() {} };
  drawFarShore(pen, pen, 'shingle', [-2343.5, 254.1], [-2339.2, 259.4], [0.49, -0.87], [0.9, -0.4], () => 0, -2, ['wall', 'same'], [0.3, 0.5, 0.2]);
  const top = quads.flatMap((v) => [0, 3, 6, 9].map((i) => v.slice(i, i + 3))).filter((p) => p[1] > -0.1);
  check('its slope begins at the edge: nothing of it on the quay, no step', top.length > 0 && top.every(([x, , z]) => z > 253.5 && Math.abs((x + 2343.5) * 5.3 - (z - 254.1) * 4.3) / 6.83 < 0.6), `${top.length} corners at the top`);
}

// The real shore: where one piece goes on in the next, both draw the same corners there.
{
  const key = (x, z) => `${Math.round(x * 20)},${Math.round(z * 20)}`, starts = new Map(far.map((e) => [key(e.ax, e.az), e])), ends = new Map(far.map((e) => [key(e.bx, e.bz), e]));
  const soft = far.filter((e) => ['rock', 'sand'].includes(e.side = farShore(e.mx, e.mz)));
  const mitre = (e, o) => { const k = o ? 1 + e.nx * o.nx + e.nz * o.nz : 0; return k > 0.35 ? [(e.nx + o.nx) / k, (e.nz + o.nz) / k] : [e.nx, e.nz]; }; // as drawQuays
  const draw = (e) => { const out = new Set(); const pen = { quad: (...v) => [0, 3, 6, 9].forEach((i) => out.add(v.slice(i, i + 3).map((n) => n.toFixed(2)).join())), slope() {} }; drawFarShore(pen, pen, e.side, [e.ax, e.az], [e.bx, e.bz], mitre(e, ends.get(key(e.ax, e.az))), mitre(e, starts.get(key(e.bx, e.bz))), () => 0, -1.5, ['same', 'same'], []); return out; };
  let on = 0, cut = 0; const torn = [];
  for (const e of soft) { const o = starts.get(key(e.bx, e.bz)); if (!o || o.side !== e.side) continue; const a = draw(e), shared = [...draw(o)].filter((c) => a.has(c)).length >= 5; if (!goesOn(e, o)) cut++; else if (shared) on++; else torn.push([e.bx, e.bz].map(Math.round)); }
  check('rock and sand go on from piece to piece without a gap', on > 40 && !torn.length, `${on} joints, ${cut} closed at a sharp corner, torn: ${torn.join('; ') || 'none'}`);
}

// Two pieces of rock in a row, round a bend: the second begins where the first ends, nothing under the water's foot, and it is closed at both ends.
for (const kind of ['rock', 'sand', 'shingle']) {
  const FOOT = -1.5, at = (a, b, p, q, ends) => { const quads = []; const pen = { quad: (...v) => quads.push(v), slope() {} }; drawFarShore(pen, pen, kind, a, b, p, q, () => 0, FOOT, ends, [0.3, 0.5, 0.2]); return quads; };
  const bend = [0.1, -1], one = at([0, 0], [11, 0], [0, -1], bend, [null, 'same']), two = at([11, 0], [20, 3], bend, [0.3, -0.95], ['same', 'wall']);
  const corners = (list) => new Set(list.flatMap((v) => [0, 3, 6, 9].map((i) => v.slice(i, i + 3).map((n) => n.toFixed(3)).join()))), shared = [...corners(one)].filter((c) => corners(two).has(c)).length;
  const rows = kind === 'shingle' ? 5 : 6, ys = [...one, ...two].flatMap((v) => [v[1], v[4], v[7], v[10]]);
  check(`${kind}: the next piece begins where the last one ended`, shared === rows, `${shared} corners of ${rows}`);
  check(`${kind}: from the bottom to the land`, ys.every((y) => y >= FOOT && y < 1.25) && Math.max(...ys) > 0, `${Math.min(...ys).toFixed(2)} to ${Math.max(...ys).toFixed(2)} m`);
  check(`${kind}: a wall beside it shows its end`, two.filter((v) => v[12] === 'pier').length === 1 && !one.some((v) => v[12] === 'pier'), 'one face');
}
process.exit(failed ? 1 : 0);
