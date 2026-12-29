// Eriksberg's old slipway and the pier beside it (src/bridges/eriksberg-slipway.js), without a browser.
import { readFileSync } from 'node:fs';
import { SLOPE_BARS, SLOPE_HOLE, drawOldSlope, eriksbergShore, noGrass, onOldSlope, slopeAt, oldSlopeFloor } from '../src/bridges/eriksberg-slipway.js';
import { buildShore } from '../src/bridges/shore.js';
import { bar, drawStones, noBerth } from '../src/bridges/slipway.js';
import { pointInRing } from '../src/core/geo.js';
import { lowRings } from '../src/core/low-water.js';
import { terrainField } from '../src/core/terrain-mesh.js';
import { inflate } from '../src/core/unpack.js';

let bad = 0;
const ok = (name, good, note = '') => { console.log(good ? 'ok  ' : 'FAIL', name, note); if (!good) bad++; };
const data = (n) => JSON.parse(readFileSync(new URL(`../public/data/${n}.json`, import.meta.url)));
const pen = () => { const list = []; return { list, quad: (...a) => list.push({ kind: a.pop(), p: [0, 3, 6, 9].map((i) => a.slice(i, i + 3)) }), beam: (a, b) => list.push({ kind: 'beam', p: [a, b] }) }; };
const G = 0, WATER = -1.55, FOOT = -2, ground = () => G; // m, as in the game

const draw = pen();
drawOldSlope(draw, bar, ground);
ok('all numbers are numbers', draw.list.every((q) => q.p.flat().every(Number.isFinite)), `${draw.list.length} pieces`);
ok('nothing is taller than a person or lies below the bed', draw.list.every((q) => q.p.every((c) => c[1] < G + 2 && c[1] > FOOT - 1)));

const wide = draw.list.filter((q) => q.kind === 'worn' && q.p.every((c) => Math.abs(c[1] - G - 0.2) < 1e-9 && c[0] < -3333) && q.p.every((c) => c[2] >= 977 - 1e-6)).map((q) => q.p.flatMap((c) => [c[0], c[2]]));
const seen = []; for (let x = -3344; x < -3332; x += 0.13) for (let z = 970; z < 1030; z += 0.31) seen.push([oldSlopeFloor(x, z) === 0.2, wide.some((r) => pointInRing(x, z, r))]);
ok('wheels and feet stand on the wide top of the wall just where it is drawn', wide.length > 8 && seen.filter(([a]) => a).length > 500 && seen.filter(([a, b]) => a !== b).length < 12, `${seen.filter(([a]) => a).length} spots, ${seen.filter(([a, b]) => a !== b).length} differ`);

const at = new URL('../public/data/', import.meta.url), packed = (name) => { const b = readFileSync(new URL(name, at)); return inflate(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
const land = terrainField(data('terrain'), await packed('terrain.bin'), await packed('terrain-fine.bin')), real = (x, z) => land.heightAt(x, z);
const lanes = [-3332, -3329, -3319, -3309].map((x) => Array.from({ length: 53 }, (_, i) => slopeAt(real, x, 962.5 + i))), fall = Math.max(...lanes.flatMap((l) => l.slice(1).map((y, i) => (y === null ? 0 : Math.abs(l[i] - y)))));
ok('on the real ground too one rides down without a step', lanes.every((l) => l.filter((y) => y !== null).length > 50) && fall < 0.2, `${fall.toFixed(2)} m in a metre at most`);
const sill = Math.max(...Array.from({ length: 30 }, (_, i) => { const x = -3337.5 + i, z = 961.6 - ((x + 3339.2) * 2.2) / 32.2; return Math.abs(slopeAt(real, x, z + 0.1) - real(x, z - 0.1)); }));
ok('and onto it from the path', sill < 0.25, `${sill.toFixed(2)} m`);
ok('the ground is cut open there', lowRings(data('water').water, data('buildings').buildings).some(([r]) => r.length < 40 && pointInRing(-3318, 990, r)));

const down = Array.from({ length: 58 }, (_, i) => slopeAt(ground, -3319, 963 + i));
ok('the slope runs down all the way, into the water', down.every((y, i) => y !== null && (!i || y <= down[i - 1] + 1e-9)) && down[0] > G - 0.2 && down.at(-1) < WATER + 0.12, `${down[0].toFixed(2)} to ${down.at(-1).toFixed(2)} m`);
ok('a bike gets down: nowhere steeper than one in four', down.every((y, i) => !i || down[i - 1] - y < 0.25));
const foot = []; for (let x = -3332.8; x < -3303; x += 0.5) for (let z = 1012; z < 1026; z += 0.1) if (!pointInRing(x, z, SLOPE_HOLE) && pointInRing(x, z - 0.15, SLOPE_HOLE) && slopeAt(ground, x, z - 0.15) !== null) foot.push(slopeAt(ground, x, z - 0.15));
ok('at the shore it is under water everywhere: nobody is stopped on dry concrete', foot.length > 50 && foot.every((y) => y < WATER + 0.02), `${Math.max(...foot).toFixed(2)} m at most`);
ok('beside it the ground is that of the map', [[-3345, 990], [-3298, 990], [-3319, 955], [-3319, 1030]].every(([x, z]) => slopeAt(ground, x, z) === null));

const { landuse } = data('landuse'), over = [[-3319, 975], [-3319, 1005], [-3330, 990], [-3306, 1000]].filter(([x, z]) => landuse.some((a) => pointInRing(x * 10, -z * 10, a.r[0])));
ok('no lawn or yard of the map lies over the slope', over.length === 0, `${over.length}`);
const { water } = data('water'), wet = (x, z) => water.some((w) => w.r && pointInRing(x * 10, -z * 10, w.r[0]) && !w.r.slice(1).some((h) => pointInRing(x * 10, -z * 10, h)));
const grid = []; for (let x = -3345; x < -3285; x += 0.5) for (let z = 955; z < 1034; z += 0.5) grid.push([x, z]);
const open = (x, z) => pointInRing(x, z, SLOPE_HOLE) || wet(x, z);
const floors = grid.filter(([x, z]) => pointInRing(x, z, SLOPE_HOLE) && slopeAt(ground, x, z) === null && !wet(x, z));
ok('wherever the ground is cut open there is a floor or water', floors.length === 0, `${floors.length} spots without`);
const sheet = noGrass(ground), tri = Array.from({ length: sheet.length / 9 }, (_, i) => [0, 3, 6].flatMap((k) => [sheet[9 * i + k], sheet[9 * i + k + 2]]));
ok('no grass on the slope or the pier', grid.every(([x, z]) => !onOldSlope(x, z) || tri.some((t) => pointInRing(x, z, t)) || tri.some((t) => pointInRing(x + 0.05, z + 0.05, t))));

const shore = buildShore(water, data('meta').extent_m, ground), kinds = (k) => shore.edges.filter((e) => eriksbergShore(e.mx, e.mz) === k), length = (l) => l.reduce((s, e) => s + Math.hypot(e.bx - e.ax, e.bz - e.az), 0);
ok('no quay wall at the foot of the slope', length(kinds('slope')) > 24 && length(kinds('slope')) < 40, `${length(kinds('slope')).toFixed(0)} m of shore`);
ok('every other shore beside the slope is as the map has it', shore.edges.filter((e) => onOldSlope(e.mx, e.mz - 0.6) && slopeAt(ground, e.mx, e.mz - 0.6) !== null && open(e.mx, e.mz + 0.6)).every((e) => eriksbergShore(e.mx, e.mz) === 'slope'));
const field = pen(), stones = [];
for (const e of kinds('stones')) drawStones(field, stones, [e.ax, e.az], [e.bx, e.bz], [e.nx, e.nz], [e.nx, e.nz], ground, FOOT, [true, true], [0.12, 0.5, G + 0.1]);
ok('loose stones in the pocket beside the pier', length(kinds('stones')) > 20 && stones.length > 40 && stones.length < 600, `${length(kinds('stones')).toFixed(0)} m, ${stones.length} stones`);

const { moored } = JSON.parse(readFileSync(new URL('../src/features/boats.data.json', import.meta.url))), berths = Array.from({ length: moored.length / 4 }, (_, i) => [moored[4 * i + 1] / 10, -moored[4 * i + 2] / 10]);
const close = berths.filter(([x, z]) => [...kinds('stones'), ...kinds('slope')].some((e) => Math.hypot(e.mx - x, e.mz - z) < 12));
ok('no boat is moored by the stones or on the slope', close.every(([x, z]) => noBerth(x, z)), `${close.length} left out`);
ok('every bar has a length and stands on the slope or the pier', SLOPE_BARS.every(([items, r]) => r > 0 && items.every((i) => Math.hypot(...i.half) > 0.3 && (onOldSlope(i.x + 0.3, i.z) || onOldSlope(i.x - 0.3, i.z)))));
console.log(bad ? `${bad} failed` : 'all ok');
process.exit(bad ? 1 : 0);
