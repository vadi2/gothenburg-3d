// The round court on Sörhallsberget: level ground below its paving at its measured height, a parapet down to the rock, and a bridge that ends at the stair tower of the house.
// No browser or build needed: node tests/lookout-court.mjs
import { readFileSync } from 'node:fs';
import { LOOKOUT, onLookout } from '../src/landmarks/lookout-court.js';
import { inflate } from '../src/core/unpack.js';
import { terrainField } from '../src/core/terrain-mesh.js';
import { flatToXZArray, distSqToSegment, pointInRing } from '../src/core/geo.js';
import { openCity, readLayer } from './lib/sense.mjs';

let failed = 0;
const check = (name, ok, detail) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name} (${detail})`); if (!ok) failed++; };
const bin = (name) => { const b = readFileSync(`public/data/${name}.bin`); return inflate(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
const { heightAt } = terrainField(readLayer('terrain'), await bin('terrain'), await bin('terrain-fine')), { e, n } = LOOKOUT, base = heightAt(e, -n);

const heights = [];
for (let a = 0; a < 360; a += 10) for (const r of [2, 4, 6, 7.4]) heights.push(heightAt(e + r * Math.cos((a * Math.PI) / 180), -n - r * Math.sin((a * Math.PI) / 180)) - base);
const lo = Math.min(...heights), hi = Math.max(...heights);
check('it lies 16 m above the sea, as measured', Math.abs(base + 2 - 16) < 0.4, `${(base + 2).toFixed(2)} m`);
check('no rock comes through the paving', hi < 0.08, `${hi.toFixed(2)} m at most`);
check('nor does the paving float', lo > -0.5, `${lo.toFixed(2)} m at least`);

const points = [], note = (p) => { if (Array.isArray(p)) { if (p.length === 3 && p.every((x) => typeof x === 'number')) points.push(p); else p.forEach(note); } };
const pen = new Proxy({}, { get: (_, name) => (name === 'offset' ? (ring) => ring : (...a) => a.forEach(note)) });
const solids = LOOKOUT.build(pen, null, (x, y) => heightAt(x, -y) - base);
check('nothing is drawn at a broken place', points.length > 100 && points.every((p) => p.every(Number.isFinite)) && solids.flat(2).every(Number.isFinite), `${points.length} points, ${solids.length} solids`);

const rim = [[7.8, -0.1], [0.7, 7.1], [-5, 4.2]].filter(([u, v]) => solids.some((ring) => pointInRing(e + u, -n - v, flatToXZArray(ring.flat().map((k) => k * 10)))));
check('the bike can leave the court over its low rims', rim.length === 0, `${rim.length} of 3 places blocked`);

const walls = readLayer('plot-edges').Eriksberg.wall.map(([, ...p]) => p).filter((p) => p.every((v, i) => (i % 2 ? Math.abs(v / 10 - n) : Math.abs(v / 10 - e)) < 9));
check("yards.js leaves the survey's walls to the model", walls.length === 8 && walls.every((p) => p.every((_, i) => i % 2 || onLookout(p[i] / 10, -p[i + 1] / 10))), `${walls.length} walls`);

const city = openCity({ buildings: readLayer('buildings').buildings, segments: readLayer('roads').segments, water: [] });
const bridge = solids.at(-1), end = bridge.slice(1, 3), tower = city.buildingsAt(-2612, 531)[0];
const gap = Math.max(...end.map(([x, y]) => { const r = flatToXZArray(tower.b.r[0]); if (pointInRing(x, -y, r)) return 0; let best = Infinity; for (let i = 0; i < r.length; i += 2) { const j = (i + 2) % r.length; best = Math.min(best, distSqToSegment(x, -y, r[i], r[i + 1], r[j], r[j + 1])); } return Math.sqrt(best); }));
check('the bridge ends at the stair tower', gap < 0.4, `${gap.toFixed(2)} m from its wall`);
check('and leaves the court, not a house, at the other end', bridge.slice(0, 1).concat(bridge.slice(3)).every(([x, y]) => Math.hypot(x - e, y - n) < 8.1 && !city.buildingsAt(x, -y).length), 'two corners');
process.exit(failed ? 1 : 0);
