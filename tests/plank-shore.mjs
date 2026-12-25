// The planks at the north end of Lindholmen's dock (src/bridges/plank-shore.js), without a browser: every deck is covered once, its boards run
// the right way, and the steps lie over water all along the shore.
import { readFileSync } from 'node:fs';
import { DECKS, drawPlankDecks, drawPlankEdge, planksAt } from '../src/bridges/plank-shore.js';
import { buildShore } from '../src/bridges/shore.js';

let bad = 0;
const ok = (name, good, note = '') => { console.log(good ? 'ok  ' : 'FAIL', name, note); if (!good) bad++; };
const data = (n) => JSON.parse(readFileSync(new URL(`../public/data/${n}.json`, import.meta.url)));
const area = (r) => Math.abs(r.reduce((s, [x, y], i) => { const [u, v] = r[(i + 1) % r.length]; return s + x * v - u * y; }, 0)) / 2;
const pen = () => { const list = []; return { list, quad: (...a) => list.push({ kind: a.pop(), p: [0, 3, 6, 9].map((i) => a.slice(i, i + 3)) }) }; };

const flat = () => 2, decks = pen();
drawPlankDecks(decks, flat);
const drawn = decks.list.reduce((s, q) => s + area(q.p.map(([x, , z]) => [x, z])), 0), wanted = DECKS.reduce((s, d) => s + area(d.ring), 0);
ok('the pieces fill the outlines', Math.abs(drawn - wanted) < 0.5, `${drawn.toFixed(1)} of ${wanted.toFixed(1)} m2`);
ok('all numbers are numbers', decks.list.every((q) => q.p.flat().every(Number.isFinite)));
const lean = Math.max(...decks.list.map((q) => { const [a, b] = q.p, e = b[0] - a[0], n = a[2] - b[2], l = Math.hypot(e, n); return l < 0.01 ? 0 : Math.min(...DECKS.map((d) => Math.abs(e * d.along[1] - n * d.along[0]) / l / Math.hypot(...d.along))); }));
ok('boards run along their deck', lean < 0.01, lean.toFixed(4));

const { water } = data('water'), shore = buildShore(water, data('meta').extent_m, () => 2), edges = shore.edges.filter((e) => planksAt(e.mx, e.mz) !== null);
const long = (treads) => edges.filter((e) => planksAt(e.mx, e.mz) === treads).reduce((l, e) => l + Math.hypot(e.bx - e.ax, e.bz - e.az), 0);
ok('steps along the whole north shore', Math.abs(long(2) - 82.5) < 3, `${long(2).toFixed(1)} m`);
ok('planks round the basin', Math.abs(long(0) - 69) < 3, `${long(0).toFixed(1)} m`);
const steps = pen();
for (const e of edges) drawPlankEdge(steps, [e.ax, e.az], [e.bx, e.bz], [e.nx, e.nz], [e.nx, e.nz], flat, -2, planksAt(e.mx, e.mz));
const levels = [...new Set(steps.list.filter((q) => q.p.every((c) => c[1] === q.p[0][1])).map((q) => q.p[0][1].toFixed(2)))].sort();
ok('two steps, both above the water', levels.length === 2 && +levels[0] > 2 - 1.6 + 0.3, levels.join(' '));
ok('the lowest step ends over water', edges.filter((e) => planksAt(e.mx, e.mz)).every((e) => shore.inWater(e.mx - e.nx * 2.1, e.mz - e.nz * 2.1)));
ok('nothing elsewhere', planksAt(-1540, -30) === null && planksAt(-1480, -10) === null && planksAt(-1430, 0) === null);
console.log(bad ? `${bad} failed` : 'all ok');
process.exit(bad ? 1 : 0);
