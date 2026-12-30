// Paths and streets of stone that lie on each other must not share a height: their stones would flicker through each other as one rides past. No browser.
import { readFileSync } from 'node:fs';
import { footpathColor, layApart, packRibbons, ribbonMesh } from '../src/core/ribbons.js';

const failed = [];
const check = (ok, what) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}`); if (!ok) failed.push(what); };
const path = (y, width, ...xz) => ({ xz: Float64Array.from(xz), width, y, colors: Array.from({ length: xz.length / 2 - 1 }, (_, i) => footpathColor(...xz.slice(2 * i, 2 * i + 4), width, 0)) });
const heights = (...items) => [...layApart(packRibbons(items))];
const mm = (a, b) => Math.round((a - b) * 1e4) / 10;

const [a, b] = heights(path(0.1, 3, 0, 0, 20, 0), path(0.1, 3, 10, -10, 10, 10));
check(a === 0.1 && mm(a, b) >= 1, `the later of two that cross goes down (${mm(a, b)} mm)`);
const star = heights(...[0, 1, 2, 3, 4].map((i) => path(0.1, 3, 0, 0, 20 * Math.cos(i), 20 * Math.sin(i))));
check(new Set(star.map((y) => mm(0.1, y))).size === 5, `five that meet in one point: five heights (${star.map((y) => mm(0.1, y))})`);
const far = heights(path(0.1, 3, 0, 0, 20, 0), path(0.1, 3, 0, 4, 20, 4));
check(far[0] === far[1], 'two side by side stay level');
const long = heights(...Array.from({ length: 40 }, (_, i) => path(0.1, 3, 20 * i, 5 * (i % 2), 20 * i + 20, 5 * ((i + 1) % 2))));
check(Math.min(...long) >= 0.0979, `a long way of forty parts does not go down like stairs (${mm(0.1, Math.min(...long))} mm at most)`);
const [low, high, other] = heights(path(0.098, 3, 0, 0, 20, 0), path(0.1, 3, 10, -10, 10, 10), path(0.1, 3, 5, -10, 15, 10));
check(high > low && other > low && high !== other, 'what lay higher stays higher');
const asphalt = { width: 6, y: 0.14, color: { r: 0.3, g: 0.3, b: 0.3 } }, same = heights({ ...asphalt, xz: Float64Array.of(0, 0, 20, 0) }, { ...asphalt, xz: Float64Array.of(10, -10, 10, 10) });
check(same[0] === same[1], 'two of one colour, like asphalt, stay level');

// As drawn: streets and paths are two meshes, made in two workers, and have to agree.
const levels = (mesh) => new Set(Array.from(mesh.position.filter((_, i) => i % 3 === 1), (y) => +y.toFixed(5)));
const crossing = ribbonMesh(packRibbons([path(0.1, 3, 0, 0, 20, 0), path(0.1, 3, 10, -10, 10, 10)]));
check(levels(crossing).size === 2, `two heights in the mesh of two that cross (${[...levels(crossing)]})`);
const roads = packRibbons([path(0.13, 3, 0, 0, 20, 0), path(0.13, 3, 10, -10, 10, 10), path(0.125, 3, 0, -5, 20, 5)]), paths = packRibbons([path(0.1275, 3, 0, 5, 20, -5), path(0.1275, 3, 5, -10, 15, 10)]);
const drawn = [...levels(ribbonMesh({ ...roads, under: paths })), ...levels(ribbonMesh({ ...paths, over: roads }))], sorted = [...drawn].sort();
check(drawn.length === 5 && sorted.every((y, i) => !i || y - sorted[i - 1] > 0.0009), `five drives in two meshes: five heights (${drawn})`);
check(drawn[2] < Math.min(drawn[3], drawn[4]) && Math.max(drawn[3], drawn[4]) < Math.min(drawn[0], drawn[1]), 'in the order that they had');

// The whole city, as if every way for walking were a path at one height. Two that share an end lie on each other there.
const ways = JSON.parse(readFileSync('public/data/roads.json', 'utf8')).segments.filter((s) => s.t === 'road' && !s.tu && !s.br && ['footway', 'path', 'pedestrian'].includes(s.c));
const laid = heights(...ways.map((s) => path(0.1, (s.w || 25) / 10, ...s.p.map((v, i) => (i % 2 ? -v : v) / 10)))), ends = new Map();
ways.forEach(({ p }, i) => { for (const at of [0, p.length - 2]) { const key = `${p[at]},${p[at + 1]}`; ends.set(key, (ends.get(key) ?? new Set()).add(i)); } });
let pairs = 0, level = 0;
for (const there of ends.values()) for (const i of there) for (const j of there) if (i < j) { pairs++; if (Math.abs(laid[i] - laid[j]) < 0.0009) level++; }
check(pairs > 5000 && level < pairs * 0.1, `${pairs} pairs of ways that meet in the city, ${level} of them level`); // those that go straight on touch only at their ends
check(Math.min(...laid) >= 0.1 - 0.0121, `none lies more than 12 mm lower (${mm(0.1, Math.min(...laid))} mm)`);
if (failed.length) { console.error(`${failed.length} failed`); process.exit(1); }
