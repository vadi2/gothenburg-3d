// Takes misplaced buildings out of the data, or moves them clear, so that every feature sees the same city:
//   - small ones that stand on a street or a railway. The map's sheds are partly guesses from aerial photographs: some are
//     lorries on a motorway or shadows of signs; others stand a little too close to a street that is drawn at its full width.
//   - the same building twice, or one hidden inside another.
//   - shelters at stops: true on the map, but in the lanes of a street that is drawn at its full width.
// Run after build_city.py, and again when streets get wider (src/core/road-width.js). Running it twice changes nothing.
// Usage: node pipeline/clear_streets.mjs [public/data] [--dry]
import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { isOpen, middle, openCity, readLayer, share, STREETS } from '../tests/lib/sense.mjs';

const folder = process.argv.slice(2).find((a) => !a.startsWith('--')) || 'public/data', dry = process.argv.includes('--dry');
const SMALL = 60;       // m²: up to here a building may be left out
const MOVABLE = 260;    // m²: up to here it may be moved
const FAR = 7;          // m a building may be moved at most; larger ones less
const TOUCH = 0.05;     // share of a building on a street that is still left alone
const HIGHWAY = new Set(['motorway', 'trunk']); // nobody builds in these lanes: an unknown shape there is left out up to MOVABLE
const GAP = 0.4;        // m between a wall and the edge of the street

const data = readLayer('buildings', folder);
const city = openCity({ buildings: data.buildings, segments: readLayer('roads', folder).segments, water: readLayer('water', folder).water });
const gone = new Set(), moved = new Map(), notes = [];
const note = (what, h, why) => notes.push([what, ...middle(h.rings[0]).map(Math.round), h.b.c ?? '-', `${Math.round(h.area)} m2`, why].join('  '));
const surface = (e) => (e.s.t === 'rail' ? !e.s.br && !(e.s.lv < 0) : STREETS.has(e.s.c));
// Larger houses are only moved for streets on the ground: they may stand under a bridge, and railways through them are tunnels.
const ground = (e) => e.s.t !== 'rail' && !e.s.br && surface(e);
const sure = (h) => h.b.c || !h.b.g; // a class or a measured height: someone has looked at it

// Twice on the map, or inside another one that is at least as high.
for (const h of city.all) {
  if (isOpen(h.b) || h.b.mh) continue;
  const points = city.pointsIn(h);
  for (const o of city.buildingsAt(...(points[points.length >> 1] ?? [0, 0]))) {
    if (o === h || gone.has(o) || isOpen(o.b) || o.b.mh || o.area < h.area - 0.5 || o.b.h < h.b.h && !(o.area < h.area * 1.05)) continue;
    if (h.b.n && !o.b.n) continue; // keep the one with a name; landmarks look for some of them
    if (points.filter(([x, z]) => city.inside(o, x, z)).length < 0.97 * points.length) continue;
    gone.add(h); note('double', h, `in ${o.b.n ?? o.b.c ?? '-'}`);
    break;
  }
}

for (const h of city.all) {
  if (gone.has(h) || isOpen(h.b) || h.b.n || h.area > MOVABLE) continue;
  const small = h.area < SMALL, runs = city.passages.get(h.b)?.runs ?? [], through = runs.some((r) => r.open0 && r.open1);
  if (runs.length && !small) continue; // a real gateway
  const inWay = small ? surface : ground, points = city.pointsIn(h), on = share(points, (x, z) => city.linesAt(x, z).some(inWay));
  if (through && h.area < 30 && !sure(h)) { gone.add(h); note('gone', h, 'a path runs through it'); continue; }
  if (on <= TOUCH) continue;
  if (on > 0.5 && h.area < 2.5 * SMALL && !sure(h)) { gone.add(h); note('gone', h, `${Math.round(on * 100)}% on a street`); continue; }
  const to = clear(h, points, inWay);
  if (to && !(small && through)) { moved.set(h, to); note('moved', h, `${Math.hypot(...to).toFixed(1)} m`); shift(h, to); }
  else if ((small || !sure(h) && share(points, (x, z) => city.linesAt(x, z).some((e) => HIGHWAY.has(e.s.c) && ground(e))) > 0.15) && on > 0.15) { gone.add(h); note('gone', h, `${Math.round(on * 100)}% on a street, no room beside it`); }
  else note('left', h, `${Math.round(on * 100)}% on a street, no room beside it`);
}

// Shelters go to the pavement or the platform, and stay on their side of the street if they can. Best clear of every path and
// driveway; but one on the pavement, or at the edge of a bus lane, beats one in the lane or across the street.
const WALK = ['footway', 'path', 'pedestrian', 'steps'], SLOW = [...WALK, 'service', 'busway', 'unknown'], NEAR = 4;
for (const h of city.all) {
  if (h.b.c !== 'shelter' || h.area > SMALL) continue;
  const lane = (e) => (surface(e) || e.s.c === 'cycleway') && !e.s.br && !(e.s.lv < 0); // a shelter may stand under a bridge
  const points = city.pointsIn(h), on = share(points, (x, z) => city.linesAt(x, z).some(lane));
  if (on <= TOUCH) continue;
  let to = null;
  for (const [onto, reach] of [[[], NEAR], [WALK, NEAR], [SLOW, NEAR], [WALK, FAR]]) to ??= clear(h, points, lane, 0.15, onto, reach);
  if (to) { moved.set(h, to); note('moved', h, `${Math.hypot(...to).toFixed(1)} m`); shift(h, to); }
  else if (on > 0.2) { gone.add(h); note('gone', h, `${Math.round(on * 100)}% on a street, no room beside it`); }
  else note('left', h, `${Math.round(on * 100)}% on a street, no room beside it`);
}

/** The shortest way [x, z] to a place free of streets, paths, water and other buildings, or null. `onto`: classes of streets that don't matter. */
function clear(h, points, inWay, gap = GAP, onto = [], reach = h.area < SMALL ? FAR : 3.5) {
  const some = points.filter((_, i) => i % Math.ceil(points.length / 60) === 0);
  for (const r of h.rings[0].length > 40 ? [] : [h.rings[0]]) for (let i = 0; i < r.length; i += 2) { // corners and walls
    const k = (i + 2) % r.length, n = Math.max(1, Math.ceil(Math.hypot(r[k] - r[i], r[k + 1] - r[i + 1]) / 0.8));
    for (let t = 0; t < n; t++) some.push([r[i] + (r[k] - r[i]) * t / n, r[i + 1] + (r[k + 1] - r[i + 1]) * t / n]);
  }
  const free = (x, z) => !city.wetAt(x, z) && !city.buildingsAt(x, z).some((o) => o !== h && !gone.has(o))
    && !city.linesAt(x, z, 0).some((e) => !onto.includes(e.s.c) && !e.s.br && !(e.s.t === 'rail' && e.s.lv < 0)) && !city.linesAt(x, z, gap).some(inWay);
  for (let d = 0.5; d <= reach; d += 0.25) for (let a = 0; a < 24; a++) {
    const dx = d * Math.cos(a * Math.PI / 12), dz = d * Math.sin(a * Math.PI / 12);
    if (some.every(([x, z]) => free(x + dx, z + dz))) return [dx, dz];
  }
  return null;
}

function shift(h, [dx, dz]) {
  const x = Math.round(dx * 10), y = Math.round(-dz * 10);
  h.b.r = h.b.r.map((r) => r.map((v, i) => v + (i % 2 ? y : x)));
  for (const r of h.rings) for (let i = 0; i < r.length; i += 2) { r[i] += x / 10; r[i + 1] -= y / 10; }
  h.box = { minx: h.box.minx + x / 10, maxx: h.box.maxx + x / 10, minz: h.box.minz - y / 10, maxz: h.box.maxz - y / 10 };
  city.refile(h);
}

console.log(notes.sort().join('\n'));
console.log(`${gone.size} left out, ${moved.size} moved of ${data.buildings.length} buildings`);
if (!dry && gone.size + moved.size) {
  data.buildings = city.all.filter((h) => !gone.has(h)).map((h) => h.b);
  writeFileSync(`${folder}/buildings.json`, JSON.stringify(data));
  const meta = readLayer('meta', folder);
  meta.counts.buildings = data.buildings.length;
  writeFileSync(`${folder}/meta.json`, JSON.stringify(meta));
  execFileSync('python3', ['-I', 'pipeline/pack.py', folder], { stdio: 'inherit' });
}
