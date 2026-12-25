// The mooring booms and their ledge at Lindholmen's old dry dock (src/bridges/dock-booms.js), without a browser.
import { readFileSync } from 'node:fs';
import { atFence, BUOYS, FEET, FENCE_ITEMS, byBooms, drawBoom, drawLedge } from '../src/bridges/dock-booms.js';
import { distSqToSegment, pointInRing } from '../src/core/geo.js';

let bad = 0;
const ok = (name, good, note = '') => { console.log(good ? 'ok  ' : 'FAIL', name, note); if (!good) bad++; };
const data = (n) => JSON.parse(readFileSync(new URL(`../public/data/${n}.json`, import.meta.url)));
const pen = () => { const list = [], beams = []; return { list, beams, n: 0, nor: { set() {} }, quad(...a) { this.n++; list.push({ kind: a.pop(), p: [0, 3, 6, 9].map((i) => a.slice(i, i + 3)) }); }, across(...a) { list.at(-1).across = a; }, beam: (...a) => beams.push(a) }; };
const G = 0, WATER = -1.55, FOOT = -2; // m, as in the game
const { water } = data('water'), rings = water.filter((w) => w.r).map((w) => w.r.map((r) => r.map((v, i) => (i % 2 ? -v : v) / 10)));
const wet = (x, z) => rings.some(([outer, ...holes]) => pointInRing(x, z, outer) && !holes.some((h) => pointInRing(x, z, h)));
const toShore = (x, z) => Math.sqrt(Math.min(...rings.flat().flatMap((r) => { const d = []; for (let i = 0; i + 3 < r.length; i += 2) d.push(distSqToSegment(x, z, r[i], r[i + 1], r[i + 2], r[i + 3])); return d; })));

const ledge = pen();
drawLedge(ledge, () => G, WATER, FOOT);
const corners = ledge.list.flatMap((q) => q.p);
ok('all numbers are numbers', corners.flat().every(Number.isFinite) && FEET.flat().every(Number.isFinite), `${ledge.list.length} pieces, ${ledge.beams.length} beams`);
const boards = ledge.list.filter((q) => q.kind === 'wood' && q.p.every((c) => Math.abs(c[1] - q.p[0][1]) < 1e-6 && c[1] < G - 0.9));
ok('the ledge lies in the dock, along the quay', boards.length > 25 && boards.every((q) => { const [x, z] = [0, 2].map((k) => q.p.reduce((s, c) => s + c[k], 0) / 4); return wet(x, z) && toShore(x, z) < 1.3; }), `${boards.length} pieces`);
ok('it hangs above the water', boards.every((q) => q.p.every((c) => c[1] - 0.3 > WATER)));
ok('no pile, post or ladder reaches higher than a fence', ledge.beams.every(([p, q]) => Math.max(p[1], q[1]) < G + 1.2));
ok('the boom in the water floats', ledge.beams.filter(([p, q]) => p[1] === q[1] && p[1] < G - 1).every(([p]) => p[1] > WATER && p[1] < WATER + 0.3));
const facing = (q) => { const [a, b, c] = q.p, u = b.map((v, i) => v - a[i]), w = c.map((v, i) => v - a[i]); return u[2] * w[0] - u[0] * w[2]; };
ok('its boards face up', boards.every((q) => facing(q) > 0));
const [first, last] = [FENCE_ITEMS[0], FENCE_ITEMS.at(-1)], far = Math.hypot(last.x - first.x, last.z - first.z), OUT = [(first.z - last.z) / far, (last.x - first.x) / far]; // across the quay
ok('its boards run along the quay', boards.every((q) => Math.abs(q.across[0] * OUT[1] - q.across[1] * OUT[0]) < 1e-3));
ok('every boom stands on it, with both legs of its trestle', FEET.length === BUOYS.length && FEET.every(([x, z]) => [-0.34, 0, 0.34].every((d) => boards.some((q) => pointInRing(x + d * OUT[0], z + d * OUT[1], q.p.flatMap((c) => [c[0], c[2]]))))), `${FEET.length}`);
const posts = ledge.beams.filter(([, , , , kind]) => kind === 'white').map(([p]) => p);
ok('the fence that stops a wheel is the one drawn', posts.length > 50 && posts.every(([x, , z]) => !wet(x, z) && atFence(x, z) && FENCE_ITEMS.some((f) => distSqToSegment(x, z, f.x - f.half[0], f.z - f.half[1], f.x + f.half[0], f.z + f.half[1]) < 1e-4)), `${posts.length} posts`);
const gaps = FEET.slice(1).map(([x, z], i) => Math.hypot(x - FEET[i][0], z - FEET[i][1]));
ok('as far apart as on the aerial photo', Math.min(...gaps) > 3 && Math.max(...gaps) < 7.5, `${Math.min(...gaps).toFixed(1)} to ${Math.max(...gaps).toFixed(1)} m`);

const boom = pen();
drawBoom(boom);
const ball = boom.list.filter((q) => q.kind === 'buoy').flatMap((q) => q.p);
ok('the buoys hang below the boom, on the side it leans to', ball.length > 0 && ball.every(([x, y]) => x > 2 && y > 3 && y < 6.5));
ok('a boom is light to draw', boom.list.length + 5 * boom.beams.length < 400, `${boom.list.length + 5 * boom.beams.length} quads`);
const { moored } = JSON.parse(readFileSync(new URL('../src/features/boats.data.json', import.meta.url))), berths = Array.from({ length: moored.length / 4 }, (_, i) => [moored[4 * i + 1] / 10, -moored[4 * i + 2] / 10]);
const close = berths.filter(([x, z]) => FEET.some(([u, v]) => Math.hypot(u - x, v - z) < 6));
ok('no boat is moored under the booms', close.length > 0 && close.every(([x, z]) => byBooms(x, z)), `${close.length} left out`);
console.log(bad ? `${bad} failed` : 'all ok');
process.exit(bad ? 1 : 0);
