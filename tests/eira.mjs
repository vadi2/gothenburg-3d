// The ship "Eira" at Skeppsbron: afloat along its whole side, close to the quay, its gangways and ropes reaching dry ground, and the gravel beside it lies on land and off the path.
// No browser or build needed: node tests/eira.mjs
import { PLACE, eira, side } from '../src/landmarks/eira.js';
import { gameModule } from './lib/game-module.mjs';
import { openCity, readLayer } from './lib/sense.mjs';
import { DROP } from '../src/core/low-water.js';

const { BESIDE } = await gameModule('/src/features/pitches.js');

const layers = { buildings: readLayer('buildings').buildings, segments: readLayer('roads').segments, water: readLayer('water').water };
const city = openCity(layers);
let failed = 0;
const check = (name, ok, detail) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name} (${detail})`); if (!ok) failed++; };
const [E, N, turn] = PLACE, at = (u, v) => [E + u * Math.cos(turn) - v * Math.sin(turn), -(N + u * Math.sin(turn) + v * Math.cos(turn))];
const rim = [-1, 1].flatMap((d) => Array.from({ length: 81 }, (_, i) => { const [u, w] = side(i / 40 - 1, 9); return [u, d * w]; }));
const dry = rim.filter(([u, v]) => !city.wetAt(...at(u, v)));
check('The ship is afloat', !dry.length, `${rim.length - dry.length} of ${rim.length} places along its rail over water`);
const long = Math.hypot(...[0, 1].map((k) => at(...rim[80])[k] - at(...rim[0])[k])), wide = 2 * Math.max(...rim.map((p) => p[1]));
check('It is as large as in the photo', Math.abs(long - 38) < 0.5 && Math.abs(wide - 7) < 0.3, `${long.toFixed(1)} x ${wide.toFixed(1)} m`);
let gap = 0;
while (gap < 9 && city.wetAt(...at(0, -wide / 2 - gap))) gap += 0.05;
check('It lies at the quay', gap > 0.05 && gap < 2.5, `${gap.toFixed(2)} m from it`);
// What the ship puts on the quay, noted while it is built.
const steps = [], posts = [], planks = [], ropes = [], note = { at() {}, finish() {}, prism() {}, windows() {}, railing() {}, grid() {} };
eira({ ...note,
  box: (u0, u1, v0, v1) => { if (v1 < -4) steps.push([u0, v0], [u1, v0], [u0, v1], [u1, v1]); },
  beam: (a) => { if (a[1] < -5 && a[2] < DROP) posts.push(a); },
  quad: (a, b, c, d) => { if (a[1] < -4) planks.push([a, b, c, d]); },
  rope: (a, b) => { if (b[1] < -4) ropes.push(b); } });
const wetFeet = [...steps, ...posts].filter(([u, v]) => city.wetAt(...at(u, v)));
check('Steps and posts stand on the quay', steps.length === 8 && posts.length === 4 && !wetFeet.length, `${steps.length} corners and ${posts.length} posts, ${wetFeet.length} over water`);
check('Every rope ashore ends at a post', ropes.length === 4 && ropes.every((r) => posts.some((p) => Math.hypot(p[0] - r[0], p[1] - r[1]) < 0.1)), `${ropes.length} ropes`);
const low = Math.min(...planks.flat().map((p) => p[2])), ashore = planks.filter(([a, b]) => ![a, b].some(([u, v]) => city.wetAt(...at(u, v))));
check("The gangways lie over the quay's raised stone", planks.length === 2 && ashore.length === 2 && low > DROP + 0.35, `${ashore.length} of ${planks.length} reach the quay, ${(low - DROP).toFixed(2)} m above it at the lowest, the stone is 0.35`);
const ring = BESIDE.map(([, r]) => r).find((r) => r.some(([x, z]) => Math.hypot(x + 595.2, z - 211.8) < 0.1)) ?? [];
const edge = ring.flatMap((a, i) => { const b = ring[(i + 1) % ring.length]; return Array.from({ length: 12 }, (_, k) => a.map((c, j) => c + ((b[j] - c) * k) / 12)); });
const wet = edge.filter(([x, z]) => city.wetAt(x, z)), lanes = edge.filter(([x, z]) => city.linesAt(x, z).length);
check('The gravel lies on land and off the path', edge.length > 0 && !wet.length && !lanes.length, `${edge.length} places along its edge, ${wet.length} in the water, ${lanes.length} on a path`);
process.exit(failed ? 1 : 0);
