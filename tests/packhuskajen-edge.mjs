// The edge of Packhuskajen lies flush with the setts along the whole flood wall, and nowhere else. No browser: node tests/packhuskajen-edge.mjs
import { readFileSync } from 'node:fs';
import { buildShore } from '../src/bridges/shore.js';
import { drawFlushEdge } from '../src/bridges/flush-edge.js';
import { local, onNewEdge, WALLS } from '../src/landmarks/flood-wall.js';

let bad = 0;
const ok = (name, good, note = '') => { console.log(good ? 'ok  ' : 'FAIL', name, note); if (!good) bad++; };
const data = (n) => JSON.parse(readFileSync(new URL(`../public/data/${n}.json`, import.meta.url)));
const edges = buildShore(data('water').water, data('meta').extent_m, () => 0).edges;
// The quays are drawn in pieces of about 8 m, each asked by its middle (drawQuays in src/features/bridges.js).
const pieces = edges.flatMap((e) => {
  const l = Math.hypot(e.bx - e.ax, e.bz - e.az), n = Math.max(1, Math.round(l / 8));
  return Array.from({ length: n }, (_, k) => { const at = (f) => [e.ax + (e.bx - e.ax) * f, e.az + (e.bz - e.az) * f]; return { a: local(...at(k / n)), b: local(...at((k + 1) / n)), new: onNewEdge(...at((k + 0.5) / n)) }; });
});
const flush = pieces.filter((p) => p.new), end = WALLS[2][2], sides = flush.flatMap((p) => [p.a, p.b]);
const long = flush.reduce((m, p) => m + Math.hypot(p.b[0] - p.a[0], p.b[1] - p.a[1]), 0), s = sides.map((p) => p[0]);
ok('it runs along the whole wall', Math.abs(long - end) < 10 && Math.min(...s) < 5 && Math.max(...s) > end - 5, `${flush.length} pieces, ${long.toFixed(0)} m of ${end}, from ${Math.min(...s).toFixed(1)} to ${Math.max(...s).toFixed(1)}`);
ok('it follows the edge and turns no corner', flush.every((p) => Math.abs(p.a[1] - p.b[1]) < 1 && Math.abs(p.a[0] - p.b[0]) > 0.5), sides.map((p) => p[1].toFixed(1)).join(' '));
// One piece with the raised kerb beyond both its ends, along x with the water to the north.
const quads = [], pen = { quad: (...a) => quads.push({ kind: a.pop(), p: [0, 3, 6, 9].map((i) => a.slice(i, i + 3)) }) };
drawFlushEdge(pen, { ai: [0, -0.12], bi: [8, -0.12], ao: [0, 0.5], bo: [8, 0.5], street: 2, kerb: 2.35, raised: [true, true] }, () => 2);
const [row, ...caps] = quads, heights = row.p.map((c) => c[1] - 2), across = (q) => { const [a, b, , d] = q.p; return (b[1] - a[1]) * (d[2] - a[2]) - (b[2] - a[2]) * (d[1] - a[1]); };
ok('the stones lie flush, lowest by the setts, and above them', heights.every((h) => h > 0 && h < 0.04) && row.p.every((c, i) => (c[2] > 0) === (heights[i] < 0.01)), heights.map((h) => h.toFixed(3)).join(' '));
ok('the raised kerb is closed at both ends, facing the flush row', caps.length === 2 && caps.every((q) => q.p.every((c) => c[0] === q.p[0][0] && c[1] <= 2.35)) && across(caps[0]) > 0 && across(caps[1]) < 0 && caps[0].p[0][0] === 0 && caps[1].p[0][0] === 8);
process.exit(bad ? 1 : 0);
