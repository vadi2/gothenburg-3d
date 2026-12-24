// The moat has a slope of rough stone towards the parks and a wall of boulders towards the town, all the way, and nothing is moored at the
// slope. No browser or build needed: node tests/moat-sides.mjs
import { readFileSync } from 'node:fs';
import { buildShore } from '../src/bridges/shore.js';
import { planEdges } from '../src/bridges/edges.js';
import { drawBank, planMoat } from '../src/bridges/moat.js';
import { readLayer } from './lib/sense.mjs';

let failed = 0;
const check = (name, ok, detail) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name} (${detail})`); if (!ok) failed++; };
const shore = buildShore(readLayer('water').water, [-4000, -4000, 4000, 4000], () => 1.5);
planEdges(shore, readLayer('roads').segments);
planMoat(shore, readLayer('landuse').landuse);
const long = (side) => shore.edges.reduce((l, e) => l + (e.side === side ? Math.hypot(e.bx - e.ax, e.bz - e.az) : 0), 0);
const sideAt = (x, z) => shore.edgesNear(x, z, 30).reduce((a, b) => (!a || Math.hypot(a.mx - x, a.mz - z) > Math.hypot(b.mx - x, b.mz - z) ? b : a), null)?.side;

check('Most of the park side is a slope', long('bank') > 1100, `${long('bank').toFixed(0)} m`);
check('The town side is a wall', long('wall') > 1100, `${long('wall').toFixed(0)} m`);
const parks = [[178, 495], [110, 566], [-20, 545], [-200, 716], [376, 300], [390, 162]], town = [[143, 490], [60, 526], [-35, 525], [-200, 688], [344, 290], [376, 142]];
check('Each side where the photos have it', parks.every((p) => sideAt(...p) === 'bank') && town.every((p) => sideAt(...p) === 'wall'), `${parks.map((p) => sideAt(...p))}; ${town.map((p) => sideAt(...p))}`);
const others = [[-100, 125], [-100, 88], [-700, 590], [-560, 700]];
check('Stora Hamnkanalen and the canal at Rosenlund keep their granite', others.every((p) => !sideAt(...p)), others.map((p) => sideAt(...p) ?? 'granite').join());

// The slope is drawn in one piece: where two pieces of shore meet, they have the same corners.
const corners = [], recorder = { quad: (...p) => corners.push(p), slope() {} };
drawBank(recorder, [0, 0], [6, 1], [0, -1], [0, -1], -2, () => 1, [false, false]);
const end = corners.slice(-4).flatMap((q) => [q.slice(3, 6), q.slice(6, 9)]).map(String);
corners.length = 0;
drawBank(recorder, [6, 1], [12, 0], [0, -1], [0, -1], -2, () => 1, [false, false]);
const start = corners.slice(0, 4).flatMap((q) => [q.slice(0, 3), q.slice(9, 12)]).map(String);
check('Pieces of the slope meet', start.length === 8 && start.every((p, i) => p === end[i]), `${start.filter((p, i) => p === end[i]).length} of 8 corners`);

const inland = start.map((p) => p.split(',').map(Number)).filter(([, , z]) => z < 1 - 0.5); // the shore runs through z = 1 here, the lawn (1 m up) lies at z < 1
check('The grass goes in under the lawn', inland.length > 0 && inland.every(([, y]) => y < 1 && y > 0.9), `${inland.length} corners more than half a metre in, between the lawn, 1 m up, and the bare ground 0.1 m below it`);
const { moored, loop } = JSON.parse(readFileSync('src/features/boats.data.json', 'utf8')), slopes = shore.edges.filter((e) => e.side === 'bank');
const least = Math.min(...Array.from({ length: loop.p.length / 2 }, (_, i) => slopes.reduce((d, e) => Math.min(d, Math.hypot(loop.p[2 * i] / 10 - e.mx, -loop.p[2 * i + 1] / 10 - e.mz)), Infinity)));
check('Sightseeing boats pass clear of the foot of the slope', least > 2.2 + 1.5, `${least.toFixed(1)} m from the shore`);
check('Boats are still moored on the town side', Array.from({ length: moored.length / 4 }, (_, i) => sideAt(moored[4 * i + 1] / 10, -moored[4 * i + 2] / 10)).filter((s) => s === 'wall').length > 5, 'more than five');
process.exit(failed ? 1 : 0);
