// The sightseeing boats that go round: how high and long they are, and whether that fits their course: all of it on the water, and clear of the ferries at every moment of the timetable.
// No browser or build needed: node tests/tour-boat.mjs
import { readFileSync } from 'node:fs';
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { distSqToSegment, pointInRing } from '../src/core/geo.js';
import { TOUR, tourBoat } from '../src/ferries/tour-boat.js';
import { openCity, readLayer } from './lib/sense.mjs';

let failed = 0;
const check = (name, ok, detail) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name} (${detail})`); if (!ok) failed++; };

const quads = [];
// The boat, drawn with a kit that only collects the shapes.
const shapes = [], colours = new Map(), put = (g, hex) => { colours.set(hex, [...(colours.get(hex) ?? []), g.clone()]); const p = g.index ? g.toNonIndexed() : g; shapes.push(new THREE.BufferGeometry().setAttribute('position', p.attributes.position)); };
const flat = (points) => put(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(points.flat(), 3)));
const boat = tourBoat(THREE, { add: put, quad: (a, b, c, d) => { quads.push([a, b, c]); flat([a, b, c, a, c, d]); }, box: (w, h, d, x, y, z, hex) => put(new THREE.BoxGeometry(w, h, d).translate(x, y + h / 2, z), hex), pole: (r, a, b) => put(new THREE.CylinderGeometry(r, r, 1, 5, 1, true).translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2)), done: () => mergeGeometries(shapes) });
boat.computeBoundingBox();
const { min, max } = boat.boundingBox, triangles = boat.attributes.position.count / 3;
check('As long and wide as the moored ones', Math.abs(TOUR.long - 16.8) < 0.5 && Math.abs(TOUR.beam - 4.2) < 0.3 && Math.abs(max.z - min.z - TOUR.long) < 0.1 && Math.abs(max.x - min.x - TOUR.beam) < 0.2, `${(max.z - min.z).toFixed(1)} x ${(max.x - min.x).toFixed(1)} m`);
// Under Kungsportsbron's vault there is 1.51 to 1.6 m over the water where the middle of the boat passes, under the other bridges 1.7 m and more (measured in the
// drawn bridges on 31 December 2026). Not so under Vasabron: its edge girders hang 1.21 to 1.25 m over the water, so there the guide and the skipper go up to 0.3 m into them and the
// passengers' heads 0.1 m. The boat also heaves by 2 cm and rolls by 0.7 degrees, features/boats.js
const at = boat.attributes.position, top = Array.from({ length: at.count }, (_, i) => at.getY(i) + 0.0125 * Math.abs(at.getX(i))).reduce((a, b) => Math.max(a, b)) + 0.02;
check('Low enough for every bridge but Vasabron', top <= 1.55, `${top.toFixed(3)} m over the water`);
check('Cheap enough for nine of them', triangles < 10000, `${triangles} triangles`);

const lamp = (hex) => { const g = colours.get(hex)[0]; g.computeBoundingBox(); return (g.boundingBox.min.x + g.boundingBox.max.x) / 2; };
check('Red to port, green to starboard', lamp('#ff2a1c') > 0.5 && lamp('#17d04a') < -0.5, 'bow towards +z, so port is +x');
const heads = [...colours.values()].flat().filter((g) => g.type === 'LatheGeometry').length; // one body each
check('Thirty to sixty people aboard', heads >= 30 && heads <= 60, `${heads}`);
const normal = ([a, b, c]) => new THREE.Vector3(...b).sub(new THREE.Vector3(...a)).cross(new THREE.Vector3(...c).sub(new THREE.Vector3(...a))), level = quads.filter((q) => normal(q).normalize().y ** 2 > 0.8), outer = quads.filter((q) => q.every((p) => p[1] < 0.63 && Math.abs(p[0]) > 0.9 * TOUR.beam / 2));
check('Decks face up, the hull outwards', level.length > 5 && level.every((q) => normal(q).y > 0) && outer.length > 20 && outer.filter((q) => normal(q).x * q[0][0] > 0).length > outer.length * 0.8, `${level.length} level pieces, ${outer.length} at the sides`);

// Its course, as features/boats.js steers it: bow and stern both ride on the line.
const { loop, ferries, period, lapPeriods } = JSON.parse(readFileSync('src/features/boats.data.json', 'utf8'));
const line = (p, closed) => {
  const P = Array.from({ length: p.length / 2 }, (_, i) => [p[2 * i] / 10, p[2 * i + 1] / 10]), S = [0]; if (closed) P.push(P[0]);
  for (let i = 1; i < P.length; i++) S.push(S[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
  const length = S.at(-1);
  return { length, at(s) { s = closed ? ((s % length) + length) % length : Math.min(length, Math.max(0, s)); const i = Math.max(1, S.findIndex((d) => d >= s)), k = (s - S[i - 1]) / (S[i] - S[i - 1]); return P[i - 1].map((c, j) => c + (P[i][j] - c) * k); } };
};
const outline = (of, s, len, beam) => {
  const a = of.at(s - len * 0.35), b = of.at(s + len * 0.35), h = Math.atan2(b[1] - a[1], b[0] - a[0]);
  return [[-1, -1], [0.5, -1], [1, -0.3], [1, 0.3], [0.5, 1], [-1, 1]].map(([u, v]) => { const p = (u * len) / 2, q = (v * beam) / 2; return [(a[0] + b[0]) / 2 + p * Math.cos(h) - q * Math.sin(h), (a[1] + b[1]) / 2 + p * Math.sin(h) + q * Math.cos(h)]; });
};
const { wetAt } = openCity({ buildings: [], segments: [], water: readLayer('water').water }), course = line(loop.p, true), ashore = [];
for (let s = 0; s < course.length; s += 2) for (const [e, n] of outline(course, s, TOUR.long, TOUR.beam)) if (!wetAt(e, -n)) ashore.push(`${e.toFixed(0)},${n.toFixed(0)}`);
check('It stays on the water all the way round', !ashore.length, ashore.length ? ashore.slice(0, 6).join('; ') : `${(course.length / 1000).toFixed(1)} km`);
// Three bridges have piers or a narrow arch. The middle of the opening it takes, and which way that runs: measured as above.
const openings = { Kämpebron: [-232.6, -142.8, 13.1], Kungsportsbron: [217, -408.4, 36.8], Vasabron: [-64, -592.2, 65] }, off = {};
for (const [name, [e, n, turn]] of Object.entries(openings)) {
  const c = Math.cos((turn * Math.PI) / 180), k = Math.sin((turn * Math.PI) / 180), near = [];
  for (let s = 0; s < course.length; s += 0.5) { const [x, y] = course.at(s), u = (x - e) * c + (y - n) * k, v = (y - n) * c - (x - e) * k; if (Math.abs(u) < 11 && Math.abs(v) < 25) near.push(Math.abs(v)); }
  off[name] = near.length > 20 ? Math.max(...near) : Infinity;
}
check('It takes the middle of the openings of three bridges', Object.values(off).every((d) => d < 0.3), Object.entries(off).map(([name, d]) => `${name} ${d.toFixed(2)} m off`).join(', '));

const away = (r, q) => (r.some(([x, y]) => pointInRing(x, y, q.flat())) || q.some(([x, y]) => pointInRing(x, y, r.flat())) ? 0 : Math.sqrt(Math.min(...[[r, q], [q, r]].flatMap(([a, b]) => a.flatMap(([x, y]) => b.map((c, i) => distSqToSegment(x, y, ...c, ...b[(i + 1) % b.length])))))));
const lap = period * lapPeriods, lines = ferries.map((f) => line(f.p)); let least = [Infinity];
for (let t = 0; t < period; t++) { // nine boats, three periods to a lap: every period looks the same
  const tours = Array.from({ length: loop.boats }, (_, i) => outline(course, ((t / lap + i / loop.boats + loop.phase) % 1) * course.length, TOUR.long, TOUR.beam));
  ferries.forEach((f, i) => {
    const half = period / 2, u = (t + f.offset) % period, k = Math.min(1, Math.max(0, ((u % half) - f.dwell / 2) / (half - f.dwell))), e = 0.12, v = 1 / (1 - e);
    const d = k < e ? (v * k * k) / (2 * e) : k > 1 - e ? 1 - (v * (1 - k) ** 2) / (2 * e) : v * (k - e / 2), m = 30 * 0.35, ship = outline(lines[i], m + (lines[i].length - 2 * m) * (u >= half ? 1 - d : d), 30, 8);
    for (const tour of tours) { if (Math.hypot(tour[0][0] - ship[0][0], tour[0][1] - ship[0][1]) > 90) continue; const gap = away(tour, ship); if (gap < least[0]) least = [gap, i, t]; }
  });
}
check('It never meets a ferry', least[0] > 8, `at least ${least[0].toFixed(1)} m apart, ferry ${least[1]} after ${least[2]} s`);
process.exit(failed ? 1 : 0);
