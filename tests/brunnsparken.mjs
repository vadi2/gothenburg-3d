// The raised beds of Brunnsparken leave the paths, the trees and the lamps their room, and the benches the map has there stand beside them, not in them.
// No browser or build needed: node tests/brunnsparken.mjs
import { createRoadIndex } from '../src/core/road-index.js';
import { roadWidth } from '../src/core/road-width.js';
import { distSqToSegment, flatToXZArray, pointInRing } from '../src/core/geo.js';
import { bedRows } from '../src/yards/bed-rows.js';
import { bedBench, BEDS, besideBed, besideStanding, onLongBench, sidesOf } from '../src/yards/brunnsparken.js';
import { readLayer } from './lib/sense.mjs';

let failed = 0;
const check = (name, ok, detail) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name} (${detail})`); if (!ok) failed++; };
const at = (list) => list.map((p) => p.map((v) => v.toFixed(1)).join(',')).join(' '), inBed = (x, z) => BEDS.some((ring) => pointInRing(x, z, ring.flat()));
const toBed = (x, z) => Math.min(...BEDS.flatMap(sidesOf).map(({ a, b }) => Math.sqrt(distSqToSegment(x, z, ...a, ...b))));
const pointsOf = (flat) => { const xz = flatToXZArray(flat), out = []; for (let i = 0; i < xz.length; i += 2) if (xz[i] > 80 && xz[i] < 195 && xz[i + 1] > 10 && xz[i + 1] < 70) out.push([xz[i], xz[i + 1]]); return out; };

const outwards = BEDS.every((ring) => sidesOf(ring).every(({ a, b, nx, nz }) => !pointInRing((a[0] + b[0]) / 2 + nx * 0.1, (a[1] + b[1]) / 2 + nz * 0.1, ring.flat())));
check('There are thirteen beds, and their sides face outwards', BEDS.length === 13 && outwards, `${BEDS.length} beds`);
check('Each has a row of shrubs', BEDS.every((ring) => besideStanding(bedRows([ring])).length), 'bed-rows.js');
const trees = Object.values(readLayer('trees').trees).flatMap(pointsOf), rows = besideStanding(bedRows(BEDS)).map(([x, z, dx, dz, len]) => [x - (dx * len) / 2, z - (dz * len) / 2, x + (dx * len) / 2, z + (dz * len) / 2]);
const inBeds = trees.filter(([x, z]) => inBed(x, z)), shrubs = inBeds.filter(([x, z]) => rows.some((r) => distSqToSegment(x, z, ...r) < 1.2 ** 2));
check('One tree stands in a bed, and no shrubs at its foot, or the game would move it', inBeds.length === 1 && !shrubs.length, at(inBeds));
const lamps = pointsOf(readLayer('furniture').points.street_lamp).filter(([x, z]) => inBed(x, z)), grownOver = lamps.filter(([x, z]) => rows.some((r) => distSqToSegment(x, z, ...r) < 0.6 ** 2));
check('Two street lamps stand in beds, and the shrubs keep off them', lamps.length === 2 && !grownOver.length, at(grownOver) || at(lamps));

const paths = createRoadIndex();
for (const s of readLayer('roads').segments) if (s.t === 'road' && !s.tu) paths.add({ xz: Float64Array.from(flatToXZArray(s.p)), width: roadWidth(s) });
const crossed = BEDS.flatMap((ring) => sidesOf(ring).flatMap(({ a, dx, dz, long }) => Array.from({ length: Math.ceil(long) }, (_, i) => [a[0] + (dx * long * i) / Math.ceil(long), a[1] + (dz * long * i) / Math.ceil(long)])))
  .filter(([x, z]) => { const near = paths.nearest(x, z, 8); return near && near.dist < near.seg.width / 2 - 0.7; });
check('No bed reaches more than 0.7 m into a path as wide as the game makes it', !crossed.length, at(crossed) || `${BEDS.length} beds`);

const benches = pointsOf(readLayer('furniture').points.bench), moved = benches.filter(([x, z]) => inBed(x, z)).map(([x, z]) => ({ from: [x, z], ...bedBench(x, z) }));
const wrong = moved.filter((b) => !(b.x && !inBed(b.x, b.z) && toBed(b.x, b.z) < 0.6 && !inBed(b.x + Math.sin(b.rot), b.z + Math.cos(b.rot)) && Math.hypot(b.x - b.from[0], b.z - b.from[1]) < 3.5));
check('A bench that the map has in a bed stands before its rim and looks away from it', moved.length > 5 && !wrong.length, at(wrong.map((b) => b.from)) || `${moved.length} benches`);
check('one far from the beds stays where it is, and the long bench is not there twice', !bedBench(155.7, 52.5) && onLongBench(163, 21.2) && !onLongBench(155.7, 52.5), 'three places');
const bins = pointsOf(readLayer('furniture').points.waste_basket), stuck = bins.map(([x, z]) => besideBed(x, z)).filter(([x, z]) => inBed(x, z) || toBed(x, z) < 0.45), far = bins.filter(([x, z]) => Math.hypot(besideBed(x, z)[0] - x, besideBed(x, z)[1] - z) > 1.5);
check('A waste bin that the map has at a rim stands clear of it', bins.length > 0 && !stuck.length && !far.length, at([...stuck, ...far]) || `${bins.length} bins`);
process.exit(failed ? 1 : 0);
