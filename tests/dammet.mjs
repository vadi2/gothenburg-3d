// Dämmet, the weir by Ullevi: the river is drawn in two pieces and loses nothing by it, the higher water ends gently, the pools fall one by one, what stands there stands in the water, and no boat or covered river is back.
// No browser or build needed: node tests/dammet.mjs
import { readFileSync } from 'node:fs';
import { CREST, GATES, HEAD, headAt, parted } from '../src/bridges/dammet.js';
import { pointInRing } from '../src/core/geo.js';
import { DAM, FALL, PASS_END, RUBBLE, across, pools } from '../src/landmarks/dammet.js';
import { readLayer } from './lib/sense.mjs';

let failed = 0;
const check = (name, bad, all) => { console.log(`${bad.length ? 'FAIL' : 'ok  '} ${name} (${bad.length ? `${bad.length}: ${bad.slice(0, 20).join('; ')}` : all})`); if (bad.length) failed++; };
const { water } = readLayer('water'), at = ([e, n]) => `${e.toFixed(1)},${(-n).toFixed(1)}`;
const area = (r) => { let a = 0; for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) a += r[j] * r[i + 1] - r[i] * r[j + 1]; return Math.abs(a) / 200; };
const range = (n) => Array.from({ length: n }, (_, i) => i);

const split = water.filter((w) => w.r && parted(w).length > 1);
check('One river is parted at the weir', split.length === 1 ? [] : [`${split.length} are`], '1');
if (split.length === 1) {
  const [below, above] = parted(split[0]).map((r) => r[0]), whole = split[0].r[0], gap = area(whole) - area(below) - area(above), length = CREST.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - CREST[i][0], p[1] - CREST[i][1]), 0);
  check('The two pieces are the river, but for the gap under the crest', gap < 0 || gap > length * 0.4 ? [`${gap.toFixed(1)} m² are missing`] : [], `${gap.toFixed(1)} m² of ${area(whole).toFixed(0)}`);
  const corners = (r) => range(r.length / 2).map((i) => [r[i * 2] / 10, r[i * 2 + 1] / 10]);
  check('The piece below lies at the lower level, the one above, by the weir, at the higher', [...corners(below).filter(([e, n]) => headAt(e, -n) !== 0), ...corners(above).filter(([e, n]) => Math.hypot(e - 1345, n - 48) < 90 && headAt(e, -n) !== HEAD)].map(at), `${HEAD} m`);
  const inside = ([e, n]) => pointInRing(e * 10, n * 10, whole), wet = ([e, n]) => range(8).some((i) => inside([e + Math.cos(i * 0.785), n + Math.sin(i * 0.785)]));
  const places = [...range(80).flatMap((i) => [across((PASS_END * i) / 80, 0), across((PASS_END * i) / 80, 0.5)]), ...DAM.piers.map((u) => [DAM.a[0] + u * Math.cos(DAM.turn), DAM.a[1] + u * Math.sin(DAM.turn)]), ...RUBBLE];
  check('The wall, the pass, the piers and the broken water lie in the river', places.filter((p) => !wet(p)).map(at), `${places.length} places`);
  const [a, b] = [CREST[GATES], CREST[GATES + 1]], last = [DAM.a[0] + DAM.long * Math.cos(DAM.turn), DAM.a[1] + DAM.long * Math.sin(DAM.turn)];
  check('The dam reaches the quay', [...(Math.hypot(last[0] - b[0], last[1] - b[1]) > 0.1 ? [at(last)] : []), ...(inside([b[0] + (b[0] - a[0]) * 0.05, b[1] + (b[1] - a[1]) * 0.05]) ? [at(b)] : [])], `${DAM.long.toFixed(1)} m`);
}
// The way up both streams, a step of 5 m at a time.
const steep = [...range(80).map((i) => [1335 - 5 * i, 32]), ...range(80).map((i) => [1360 + 0.1 * i, 40 - 5 * i])].map((p) => [p, headAt(p[0], -p[1])]);
check('The higher water runs out gently, to nothing', [...steep.slice(1).filter(([[e, n], h], i) => Math.hypot(e - steep[i][0][0], n - steep[i][0][1]) < 6 && Math.abs(h - steep[i][1]) > 0.025).map(([p]) => at(p)), ...[steep[79], steep[159]].filter(([, h]) => h).map(([p]) => at(p))], `${steep.length} places`);
const all = pools();
check('The pools of the fish pass follow on each other and fall, from the higher water to the lower', [...all.slice(1).filter(([from, , y], i) => from !== all[i][1] || y >= all[i][2] || all[i][2] - y > 0.12).map(([from]) => `at ${from.toFixed(1)} m`), ...(all[0][2] > HEAD + 0.05 || all.at(-1)[2] < 0.05 || all.at(-1)[1] < FALL[0] ? ['their ends'] : [])], `${all.length} pools`);

const { moored } = JSON.parse(readFileSync(new URL('../src/features/boats.data.json', import.meta.url))), boats = range(moored.length / 4).map((i) => [moored[i * 4 + 1] / 10, moored[i * 4 + 2] / 10]);
check('No boat in Fattighusån above the lock, in Mölndalsån or in Gullbergsån', boats.filter(([e, n]) => (e > 480 && e < 1345 && n > 10 && n < 60) || (e > 1335 && e < 1660 && n > -940 && n < 640)).map(at), `${boats.length} boats elsewhere`);
const covered = [[1685, 1274], [1658, 1168], [1689, 1120], [1680, 812], [1730, 1040]]; // the middles of the culverts
const near = (l, [e, n]) => range(l.length / 2 - 1).some((i) => { const [x, y, p, q] = l.slice(i * 2, i * 2 + 4).map((v) => v / 10), dx = p - x, dy = q - y, t = Math.max(0, Math.min(1, ((e - x) * dx + (n - y) * dy) / (dx * dx + dy * dy))); return Math.hypot(x + dx * t - e, y + dy * t - n) < 8; });
check('No open water where Gullbergsån runs under ground', covered.filter((p) => water.some((w) => w.l?.length > 2 && near(w.l, p))).map(at), `${covered.length} places`);
process.exit(failed ? 1 : 0);
