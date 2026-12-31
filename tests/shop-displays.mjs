// Rooms behind the shop windows of modelled houses: every window gets one, neighbours share it, a pane that begins below the floor or ends high above shows
// the room at its own height, and a front of its own keeps its place. And every house in the list is still modelled under that name. Without a browser.
// Usage: node tests/shop-displays.mjs
// run-all: 1 s
import { readdirSync, readFileSync } from 'node:fs';
import { onWall } from '../src/features/landmarks/on-wall.js';
import { addDisplay, displaysOf, TRADES } from '../src/features/shops/displays.js';

let failed = 0;
const check = (what, ok, more = '') => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}${ok ? '' : `: ${more}`}`); if (!ok) failed++; };

const of = 'Vasaplatsen 1', pane = (x, y, h, w = 1.5) => ({ of, x, y, z: 0, nx: 0, nz: 1, w, h });
const rooms = (modelPanes, shops = [], modelShops = shops.map((s) => ({ ...s, door: s.house?.door }))) => { const job = displaysOf({ modelPanes, modelShops, heightAt: () => 0 }, shops); let step; do step = job.next(); while (!step.done); return step.value; };

const row = rooms([pane(0, 0.5, 2), pane(2, 0.5, 2), pane(4, 0.5, 2), pane(20, 0.5, 2)]);
check('three neighbours share a room, a fourth far away has its own', row.length === 2 && row[0].windows.length === 3 && row[1].windows.length === 1, JSON.stringify(row.map((r) => r.windows.length)));
check('  as wide as they are together', Math.abs(row[0].w - 5.5) < 1e-9, row[0].w);
check('windows on two heights are two shops', rooms([pane(0, 0.3, 2), pane(2, 1.2, 2)]).length === 2);
check('a long row is cut up', rooms(Array.from({ length: 12 }, (_, i) => pane(i * 2, 0.5, 2))).every((r) => r.w <= 9));
check('no room behind a front of its own', rooms([pane(0, 0.5, 2)], [{ x: 0.5, z: 0.1, nx: 0, nz: 1, w: 4, type: 'mode', look: 'shoes' }]).length === 0);
const named = rooms([pane(0, 0.5, 2)], [{ x: 0.5, z: 0.1, nx: 0, nz: 1, w: 4, type: 'bok', look: 'books', house: { model: {} } }]);
check('a name on the wall says which trade', named[0]?.type === 'bok' && named[0].look === 'books');
const shop = (door) => ({ x: 3, z: 0.1, nx: 0, nz: 1, w: 6.5, type: 'bok', look: 'books', house: { door, model: {} } }), leaf = (x, off = 0, wide = 0.6) => ({ ...pane(x + off, 1.1, 1.1, 0.5), door: [off, wide] }), out = (p, z) => ({ ...p, z });
const entered = rooms([pane(0.8, 0.5, 2), leaf(3, -0.3, 1.2), leaf(3, 0.3, 1.2), pane(5.2, 0.5, 2)], [shop(0)]);
check('the door of a shop shows the same room as the windows beside it', entered.length === 1 && entered[0].windows.length === 4 && entered[0].y === 0, JSON.stringify(entered.map((r) => [r.y, r.windows.length])));
const beside = rooms([pane(0.8, 0.5, 2), leaf(5.2)], [shop(0)]), alone = rooms([leaf(0.3, -0.3, 1.2), leaf(0.3, 0.3, 1.2)]);
check('  the door to the flats shows the stairs', beside.length === 2 && beside.every((r) => r.windows.length === 1 && r.stairs === (r.x > 4)), JSON.stringify(beside));
check('  so does one without a name beside it, one hall behind both leaves', alone.length === 1 && alone[0].stairs && alone[0].w === 2.4 && Math.abs(alone[0].y - 0.1) < 1e-9, JSON.stringify(alone));
const deeper = rooms([out(pane(0.8, 0.5, 2), 0.4), out(leaf(3), 0.545), out(pane(5.2, 0.5, 2), 0.4)], [shop(0)]);
check('  wherever the glass of the door stands deeper or less deep', deeper.length === 1 && deeper[0].windows.length === 3, JSON.stringify(deeper.map((r) => r.windows.length)));
const wide = rooms([-1.35, -0.45, 0.45, 1.35].map((off) => leaf(3, off, 3.6)), [shop(0)]);
check('all four leaves of a wide door show the shop', wide.length === 1 && !wide[0].stairs && wide[0].windows.length === 4, JSON.stringify(wide));
const cut = rooms([pane(-0.5, 0.5, 2, 3.4), leaf(2.8, -0.4, 1.6), leaf(2.8, 0.4, 1.6), pane(6.1, 0.5, 2, 3.4)], [{ ...shop(-0.2), w: 11 }]);
check('  and a shop too wide for one room is not cut in its door', cut.map((r) => r.windows.length).join() === '3,1', JSON.stringify(cut.map((r) => r.windows.length)));
check('a door of a shop that is to let shows no stairs either', rooms([leaf(3)], [], [{ ...shop(0), door: 0 }])[0]?.stairs === false);
check('  nor does the entrance of a hotel', rooms([{ ...leaf(3), of: 'Hotel Eggers' }])[0]?.stairs === false);
check('two doors to flats beside each other have a hall each', rooms([leaf(0), leaf(1.4)]).length === 2);
check('a door alone shows a part of its room, not all of it squeezed', rooms([leaf(3)], [shop(0)])[0]?.w === 3);
check('churches keep their windows', rooms([{ ...pane(0, 0.5, 2), of: 'Hagakyrkan' }]).length === 0);

// A model tells where its glass is, also on a wall whose pavement lies higher than the house's own ground.
const drawn = [], model = { panes: [], quad: (hex, a, b, c, d) => drawn.push(a[1]) };
onWall(model, { a: [0, 0], b: [6, 0], len: 6, n: [0, 1] }, 1.2, 1).pane(1, 3, 0.4, 2.6, { shop: true });
check('a pane is where its glass is drawn', model.panes.length === 1 && Math.abs(model.panes[0].y - 1.6) < 1e-9 && drawn[0] === model.panes[0].y, JSON.stringify([model.panes, drawn[0]]));

// The picture is 2.8 m high: 1 m up in the window is 1 m up in the picture, however low or high the pane goes.
for (const [what, y, h] of [['an ordinary pane', 0.5, 1.8], ['one that begins below the ground', -1.5, 4], ['a tall one', 0.2, 4]]) {
  const quads = [], t = { frame() {}, quad: (p, color, uv) => quads.push({ p, uv }) };
  for (const room of rooms([pane(0, y, h)])) addDisplay(t, room, [0, 0, 1, 1], { late: -1, night: 0, light: '#fff' }, 0);
  const corners = quads.flatMap(({ p, uv }) => p.map(([, up], i) => [up, uv[2 * i + 1] * 2.8]));
  check(`${what} shows the room as it is`, corners.every(([up, v]) => (up <= 0 ? v === 0 : up <= 2.3 ? Math.abs(v - up) < 1e-9 : v > 2.3 && v < 2.8)), JSON.stringify(corners));
  check('  from edge to edge', Math.abs(quads.reduce((sum, { p }) => sum + p[2][1] - p[0][1], 0) - h) < 1e-9);
}

// The glass of an arch that stands flat on the wall: nothing hides its corners, so the room has to end at the curve.
{
  const quads = [], t = { frame() {}, quad: (p) => quads.push(p) };
  for (const room of rooms([{ ...pane(0, 0.5, 2.4, 1.6), spring: 1.6 }])) addDisplay(t, room, [0, 0, 1, 1], { late: -1, night: 0, light: '#fff' }, 0);
  const across = (up) => 0.8 * Math.sqrt(Math.max(0, 1 - Math.max(0, up - 2.1) ** 2 / 0.64)), corners = quads.flat();
  check('an arch keeps its curve', corners.every(([u, up]) => Math.abs(Math.abs(u) - across(up)) < 1e-6), JSON.stringify(corners));
  check('  up to its top, without a gap', Math.abs(corners.at(-1)[1] - 2.9) < 1e-9 && quads.every((q, i) => !i || Math.abs(q[0][1] - quads[i - 1][2][1]) < 1e-9));
}

const dir = new URL('../src/features/landmarks/', import.meta.url), models = readdirSync(dir).map((f) => readFileSync(new URL(f, dir), 'utf8')).join('\n');
const lost = Object.keys(TRADES).filter((n) => !['\'', '"', '`'].some((q) => models.includes(q + n + q)));
check('every house in the list is modelled', !lost.length, lost.join('; '));

process.exit(failed ? 1 : 0);
