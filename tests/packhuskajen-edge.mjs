// The edge of Packhuskajen lies flush with the setts along the whole flood wall, and nowhere else. No browser: node tests/packhuskajen-edge.mjs
import { readFileSync } from 'node:fs';
import { buildShore } from '../src/bridges/shore.js';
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
process.exit(bad ? 1 : 0);
